"""Draw the 1200 x 630 share image for each deal page into public/img/deals/.

Run it after changing src/deals/record.js:  python3 scripts/build-share-images.py
Needs node, Playwright for Python and Chrome (set CHROME_PATH if it isn't found).
"""
import base64, html, json, os, subprocess
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
js = "import('./src/deals/record.js').then(m=>console.log(JSON.stringify(m.DEALS.filter(d=>d.show).map(d=>({slug:d.slug,name:d.name,town:d.town,date:d.date,big:[...Object.values(d.five),...d.more].find(t=>t.cite===d.show).v,page:m.PAGES[d.show]})))))"
deals = json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
font = b64(f'{ROOT}/node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-wdth-normal.woff2')
out = f'{ROOT}/public/img/deals'
os.makedirs(out, exist_ok=True)

def card(d):
    boxes = d['page']['boxes']
    mid = (min(b[1] for b in boxes) + max(b[1] + b[3] for b in boxes)) / 2
    w, h = 620, 620 * 1605 / 1240
    top = min(40, max(630 - h - 0, 315 - mid * h))
    hl = ''.join(f'<i style="left:{x*100}%;top:{y*100}%;width:{bw*100}%;height:{bh*100}%"></i>' for x, y, bw, bh in boxes)
    big = html.escape(d['big']); size = 78 if len(big) <= 14 else 60 if len(big) <= 24 else 48
    return f'''<style>
@font-face{{font-family:M;src:url(data:font/woff2;base64,{font});font-weight:200 900;font-stretch:75% 125%}}
*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;overflow:hidden;background:#5a1022;color:#fff;font-family:M;position:relative}}
.t{{position:absolute;left:60px;top:56px;width:500px;height:518px;display:flex;flex-direction:column}}
.town{{font-size:26px;font-weight:560;color:#e9c9d0}}.big{{font-size:{size}px;line-height:1;font-weight:580;font-stretch:104%;letter-spacing:-.035em;margin-top:26px;text-wrap:balance}}
.name{{font-size:32px;line-height:1.2;font-weight:560;margin-top:24px;text-wrap:balance}}.w{{margin-top:auto;font-size:24px;font-weight:640;font-stretch:112%;display:flex;gap:12px;align-items:center}}
.p{{position:absolute;right:-24px;top:{top}px;width:{w}px;height:{h}px;box-shadow:0 30px 70px -20px rgb(0 0 0/.6);rotate:1.4deg}}.p img{{width:100%;height:100%;display:block}}
.p i{{position:absolute;background:#ffe64a;mix-blend-mode:multiply}}</style>
<div class="t"><p class="town">{html.escape(d['town'])}, Illinois. {html.escape(d['date'])}</p><p class="big">{big}</p><p class="name">{html.escape(d['name'])}</p>
<p class="w"><svg width="34" height="24" viewBox="0 0 38 26" fill="none"><g stroke="#fff" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><polygon points="2,2 2,24 20,13"/><path d="M20 13L37 4M20 13L37 10M20 13L37 16M20 13L37 22"/></g></svg>PRISM Siting</p></div>
<div class="p"><img src="data:image/webp;base64,{b64(ROOT + '/public' + d['page']['img'])}">{hl}</div>'''

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH'), args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 1200, 'height': 630})
    for d in deals:
        pg.set_content(card(d)); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(120)
        pg.screenshot(path=f"{out}/{d['slug']}.jpg", type='jpeg', quality=80)
    b.close()
print(len(deals), 'share images')
