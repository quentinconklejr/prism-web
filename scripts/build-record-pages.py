"""Turn cited pages of the source PDFs into web images plus highlight boxes.

Usage: python3 scripts/build-record-pages.py <folder with the PDFs>
Needs pdftoppm, tesseract and cwebp or ImageMagick. Writes public/record/*.webp
and src/home/record-pages.json. The highlight for each citation is found by
matching the quote against the words OCR reads on that page, so a quote that is
not on the page stops the build.
"""
import csv, io, json, re, subprocess, sys, tempfile, os

CITES = [
  # key, pdf, page, width, quote
  ('cardinal-total', '2026-23', 5, 1700, 'the Developer agrees to pay the City the sum of $51,000,000'),
  ('cardinal-pay1', '2026-23', 6, 1700, '$15,000,000 upon its closing on the purchase of the Property'),
  ('cardinal-pay2', '2026-23', 6, 1700, '$11,000,000 paid prior to the first to occur of issuance of the first vertical'),
  ('cardinal-pay3', '2026-23', 6, 1700, '$12,000,000 paid prior to the first to occur of issuance of the first vertical'),
  ('cardinal-pay4', '2026-23', 6, 1700, '$13,000,000 paid prior to the first to occur of issuance of the first vertical'),
  ('cardinal-surety', '2026-23', 6, 1700, 'with a Bond or a Letter of Credit at Developer'),
  ('cardinal-rules', '2026-23', 7, 1240, 'City hereby agrees not to impose new'),
  ('cardinal-power', '2026-23', 28, 1240, 'equivalent to the Municipal Electricity Tax that would have been collected'),
  ('cardinal-water', '2026-45', 6, 1240, 'penalty equal to two times the then-existing volumetric water rate'),
  ('cardinal-deadline', '2026-44', 4, 1240, 'before December 31, 2027, then this Agreement shall be null and void'),
  ('cyrus-pay', '2026-50', 17, 1240, '$15,000,000.00, payable on the issuance of the first building permit'),
  ('cyrus-tax', '2026-50', 18, 1240, 'determined it to be in the best interest of the City to forego any reimbursement'),
  ('cyrus-water', '2026-50', 12, 1240, 'exceeds 1.7 times the average daily use of 40,000 gallons per day'),
  ('cyrus-deadline', '2026-50', 15, 1240, 'by November 30, 2027, less the BNSF Railroad crossing improvements'),
  ('vector-tax', 'dk2025-050', 13, 1240, 'fifty percent (50%) of electricity used or consumed by the Project'),
  ('vector-rules', 'dk2025-050', 14, 1240, 'necessary and narrowly tailored to address a demonstrable and immediate threat to the public health and safety'),
  ('vector-build', 'dk2025-050', 15, 1240, 'Nothing in this Agreement shall be construed to require the Company to proceed with developing the Project'),
  ('meta-pay', 'dk2020-023', 17, 1240, 'any calendar year is less than $125,000, then the Company shall pay to the City, within 90 days'),
  ('meta-rules', 'dk2020-023', 17, 1240, 'to be necessary to the public health and safety of the residents of the City'),
  ('meta-build', 'dk2020-023', 18, 1240, 'Nothing in this Agreement shall be construed to require the Company to proceed with developing the Project'),
  ('meta-water', 'dk2020-023', 109, 1240, 'The Water capacity reservation for each Tier of the Project is 200,000 gallons per day'),
]
COVERS = [('2026-23', 1), ('2026-50', 1), ('dk2025-050', 1)]

norm = lambda s: re.sub(r'[^a-z0-9$%]', '', s.lower())
src, tmp, cache, out = sys.argv[1:], tempfile.mkdtemp(), {}, {}

def find(name):
    for d in src:
        p = os.path.join(d, name + '.pdf')
        if os.path.exists(p): return p
    sys.exit('missing ' + name)

def page(name, n):
    if (name, n) in cache: return cache[name, n]
    base = f'{tmp}/{name}-{n}'
    subprocess.run(['pdftoppm', '-r', '300', '-f', str(n), '-l', str(n), '-gray', '-singlefile', '-png', find(name), base], check=True)
    words = None
    for psm in ('6', '4', '3'):
        tsv = subprocess.run(['tesseract', base + '.png', '-', '--psm', psm, 'tsv'], capture_output=True, text=True).stdout
        rows = [r for r in csv.DictReader(io.StringIO(tsv), delimiter='\t', quoting=csv.QUOTE_NONE)]
        W, H = int(rows[0]['width']), int(rows[0]['height'])
        ws = [(norm(r['text']), *(int(r[k]) for k in ('left', 'top', 'width', 'height')), (r['block_num'], r['par_num'], r['line_num'])) for r in rows if r['text'] and norm(r['text'])]
        words = (words or []) + [(W, H, ws)]
    cache[name, n] = (base + '.png', words)
    return cache[name, n]

def boxes(words, quote):
    q = norm(quote)
    for W, H, ws in words:
        text = ''.join(w[0] for w in ws); i = text.find(q)
        if i < 0: continue
        pos, hit = 0, []
        for w in ws:
            if pos + len(w[0]) > i and pos < i + len(q): hit.append(w)
            pos += len(w[0])
        lines = []
        for w in hit:
            if lines and lines[-1][0] == w[5]: lines[-1][1].append(w)
            else: lines.append((w[5], [w]))
        res = []
        for _, L in lines:
            x0, x1 = min(w[1] for w in L), max(w[1] + w[3] for w in L)
            y0, y1 = min(w[2] for w in L), max(w[2] + w[4] for w in L)
            px, py = 10, 9
            res.append([round((x0 - px) / W, 4), round((y0 - py) / H, 4), round((x1 - x0 + 2 * px) / W, 4), round((y1 - y0 + 2 * py) / H, 4)])
        return res
    return None

sizes, bad = {}, []
for key, name, n, width, quote in CITES:
    png, words = page(name, n)
    b = boxes(words, quote)
    if not b: bad.append((key, quote)); continue
    f = f'{name}-p{n}'
    sizes[f] = max(width, sizes.get(f, 0))
    out[key] = {'img': f'/record/{f}.webp', 'page': n, 'boxes': b}
if bad: print('NOT ON PAGE:', *bad, sep='\n  ')
for name, n in COVERS: page(name, n); sizes[f'{name}-p{n}'] = 900
for f, width in sizes.items():
    name, n = f.rsplit('-p', 1)
    subprocess.run(['convert', cache[name, int(n)][0], '-resize', f'{width}x', '-level', '4%,96%', '-quality', '72', f'public/record/{f}.webp'], check=True)
json.dump(out, open('src/home/record-pages.json', 'w'), indent=1)
print(len(out), 'citations,', len(sizes), 'pages')
sys.exit(1 if bad else 0)
