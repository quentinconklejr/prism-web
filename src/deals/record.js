// Every public Illinois data center agreement we have read, one entry each. The
// deal pages, the /deals table and the counts on the homepage all come from here.
//
// Rules for editing: every term carries the document and PDF page it was read
// from, or says what is missing. Nothing here comes from a news report unless the
// text says so. `cite` points at a page image with highlight boxes (see
// src/home/record-pages.json and record-pages-web.json).
import a from '../home/record-pages.json' with { type: 'json' };
import b from '../home/record-pages-web.json' with { type: 'json' };

export const PAGES = { ...a, ...b };
export const CHECKED = '2026-12-22';

const pdf = (u) => (n) => `${u}#page=${n}`;
const weblink = (host, repo, id) => (n) => `https://${host}/WebLink/DocView.aspx?id=${id}&dbid=0&repo=${repo}&page=${n}`;
const yorkville = (n) => pdf(`https://www.yorkville.il.us/DocumentCenter/View/${n}`);
const morris = 'https://morrisil.org/wp-content/uploads/';
const RECORDS = null; // obtained by public records request, no public link

export const DOCS = {
  '2026-23': { name: 'Yorkville Ordinance 2026-23', what: 'Project Cardinal development and utility agreements', at: yorkville(13590) },
  '2026-44': { name: 'Yorkville Ordinance 2026-44', what: 'Project Cardinal annexation amendment', at: yorkville(13600) },
  '2026-45': { name: 'Yorkville Ordinance 2026-45', what: 'Project Cardinal memorandum of understanding', at: yorkville(13601) },
  '2026-50': { name: 'Yorkville Ordinance 2026-50', what: 'CyrusOne first amendment', at: yorkville(13586) },
  'yorkville-2024-31': { name: 'Yorkville Ordinance 2024-31', what: 'CyrusOne utility, engineering and easement agreements', at: weblink('docs.yorkville.il.us', 'YORKVILLE', 43433) },
  'yorkville-2024-33': { name: 'Yorkville Ordinance 2024-33', what: 'CyrusOne planned unit development agreement', at: weblink('docs.yorkville.il.us', 'YORKVILLE', 42404) },
  'dk2025-050': { name: 'DeKalb Ordinance 2025-050', what: 'Project Vector annexation and development agreement', at: RECORDS },
  'dk2020-023': { name: 'DeKalb Ordinance 2020-023', what: 'Project Ventus (Meta) annexation, development and water agreements', at: RECORDS },
  'joliet-ada': { name: 'Joliet annexation and development agreement', what: 'Joliet Technology Center', at: pdf('https://www.joliet.gov/files/assets/city/v/1/government/documents/open-government-transparency/jtc-annexation-and-development-agreement.pdf') },
  'minooka-2025-24': { name: 'Minooka Ordinance 2025-24', what: 'Equinix annexation and development agreement', at: pdf('https://www.minooka.com/media/g1pdck42/ordinance-2025-24-authorizing-the-execution-of-annexation-and-development-agreement-equinix.pdf') },
  'morris-4690': { name: 'Morris Ordinance 4690', what: 'First amendment to the annexation agreement', at: pdf(`${morris}Ord-4690-2025.08.18-First-Amend-Annexation-Agrrement-Parcels-A-B-C-RT6-W-of-Brisbin-Road-FULLY-EXECUTED.pdf`) },
  'morris-4691': { name: 'Morris Ordinance 4691', what: 'First amendment to the redevelopment agreement', at: pdf(`${morris}Ord-4691-2025.08.18-First-Amendment-Redevelopment-Agreement-and-Financing-of-Property-384-Acres-Fully-Executed-Recorded.pdf`) },
  'morris-4692': { name: 'Morris Ordinance 4692', what: 'Utility infrastructure and service agreement', at: pdf(`${morris}Ord-4692-2025.08.18-Utility-infrastructure-and-Service-Agreement-ILLCO-TRACT-Fully-Executed.pdf`) },
  'rollingmeadows-packet': { name: 'Rolling Meadows council packet, Nov 24, 2026', what: 'Economic development agreement, Resolution 26-R-111', at: pdf('https://www.cityrm.org/AgendaCenter/ViewFile/Agenda/_11242026-1441') },
  'mountprospect-35-25': { name: 'Mount Prospect Resolution 35-25', what: 'Public improvements agreement with Tur Ventures LLC', at: weblink('docs.mountprospect.org', 'VOMP', 2570254) },
  'mountprospect-6811': { name: 'Mount Prospect Ordinance 6811', what: 'Planned unit development changes', at: weblink('docs.mountprospect.org', 'VOMP', 2552688) },
  'mountprospect-34-22': { name: 'Mount Prospect Resolution 34-22', what: 'Class 6b support', at: weblink('docs.mountprospect.org', 'VOMP', 2058740) },
  'elkgrove-47-23': { name: 'Elk Grove Village Resolution 47-23', what: 'Stream Data Centers pre-annexation agreement', at: weblink('doccentral.elkgrove.org', 'EGV', 1625640) },
  'elkgrove-53-21': { name: 'Elk Grove Village Resolution 53-21', what: 'Prime Data Centers redevelopment agreement', at: weblink('doccentral.elkgrove.org', 'EGV', 1259163) },
  'elkgrove-31-23': { name: 'Elk Grove Village Resolution 31-23', what: '720 Rohlwing Road annexation agreement', at: weblink('doccentral.elkgrove.org', 'EGV', 1617925) },
  'elkgrove-05-26': { name: 'Elk Grove Village Resolution 05-26', what: '720 Rohlwing Road amendment', at: weblink('doccentral.elkgrove.org', 'EGV', 1739852) },
  'itasca-ch3': { name: 'Itasca Resolution 1680-26', what: 'NTT CH3 development agreement', at: pdf('https://www.itasca.com/AgendaCenter/ViewFile/Item/11672?fileID=13996') },
  'itasca-ch4': { name: 'Itasca Resolution 1734-26', what: 'NTT CH4 development agreement', at: pdf('https://www.itasca.com/AgendaCenter/ViewFile/Item/12254?fileID=15066') },
  'sugargrove-annex': { name: 'Sugar Grove Ordinance 2024-0910ADM02', what: 'Annexation agreement, signed copy', at: pdf('https://www.egovlink.com/public_documents300/sugargrove/published_documents/Dept_CD/Ordinance%2020240910ADM02%20Annexation%20Agreement%20-%20Signed.pdf') },
  'sugargrove-rda': { name: 'Sugar Grove Ordinance 2024-0910GROVERDA', what: 'Redevelopment agreement', at: pdf('https://irp.cdn-website.com/5e94d932/files/uploaded/ORD_NO_20240910GROVERDA_-_REDEVELOPMENT_AGREEMENT.pdf') },
  'aurora-r24-222': { name: 'Aurora Resolution R24-222', what: 'Development agreement with C1 Chicago Aurora III LLC', at: pdf('https://legistar1.granicus.com/aurora-il/attachments/3633798d-4c95-4df5-b40a-379383af3b75.pdf') },
  'hoffman-packet': { name: 'Hoffman Estates board packet, Feb 17, 2025', what: 'Incentive agreement with Compass Datacenters ORD I, LLC', at: () => 'https://hoffmanestatesil.portal.civicclerk.com/event/1250/files/agenda/658' },
  'wooddale-r24-11': { name: 'Wood Dale Resolution R-24-11', what: 'Annexation agreement with C1 Chicago 2 LLC', at: pdf('https://www.wooddale.com/home/showpublisheddocument/13692/638730576090300000') },
  'wooddale-r24-53': { name: 'Wood Dale Resolution R-24-53', what: 'First amendment', at: pdf('https://www.wooddale.com/home/showpublisheddocument/13710/638730591978070000') },
};

export const STATUS = {
  both: 'Signed by both sides',
  city: 'Signed by the city',
  approved: 'Approved by the town',
  pending: 'Final vote not confirmed',
};

export const FIVE = [
  ['money', 'Money to the town'],
  ['tax', 'Taxes'],
  ['water', 'Water'],
  ['rules', 'Later rules'],
  ['clock', 'Clock'],
];

const none = (t) => ({ v: 'No term found', t });

// pays: direct payments to the town named in the agreement, in dollars.
// lock: does the agreement limit which later rules can reach the site?
export const DEALS = [
  {
    slug: 'joliet-technology-center', name: 'Joliet Technology Center', who: 'PowerHouse Data Centers and Hillwood', town: 'Joliet', county: 'Will', date: 'Mar 2026', iso: '2026-03', size: 'About 795 acres',
    status: 'approved', statusText: 'The council approved it in March 2026. The copy the city posts isn’t signed.', pays: 100000000, lock: 'yes', show: 'joliet-money',
    lead: 'Joliet’s agreement calls for $100 million in payments to the city, and the whole amount waits on a closing notice that can come as late as April 2027, or later if the developer pays to extend.',
    five: {
      money: { v: '$100,000,000', t: '$20 million within 30 days of the closing notice, then $80 million split across the building phases.', d: 'joliet-ada', p: 16, cite: 'joliet-money' },
      tax: { v: 'City electricity tax applies in full', t: 'The agreement has no rebate or discount on it.', d: 'joliet-ada', p: 17 },
      water: { v: '150,000 gallons a day', t: 'Average use, with a 300,000-gallon peak. Extra water costs three times the rate, and drinking water can’t be used for evaporative cooling.', d: 'joliet-ada', p: 8 },
      rules: { v: 'The agreement wins', t: 'The agreement and its zoning ordinance control over city codes passed later.', d: 'joliet-ada', p: 5 },
      clock: { v: 'April 1, 2027', t: 'The closing notice is due by then. Two six-month extensions cost $10 million each, credited to the first payment.', d: 'joliet-ada', p: 3 },
    },
    more: [
      { label: 'Repayment to the city', v: '$514,054.60', t: 'Recapture for earlier public work.', d: 'joliet-ada', p: 17 },
      { label: 'Labor', v: 'Project labor agreement', t: 'Required for construction.', d: 'joliet-ada', p: 18 },
      { label: 'Term', v: '20 years', t: 'From the date of the agreement.', d: 'joliet-ada', p: 16 },
    ],
    notes: ['As of Dec 11, 2026, Shaw Local reported that Joliet had received none of the money.'],
    gaps: ['A signed copy of the agreement.'],
  },
  {
    slug: 'project-cardinal-yorkville', key: 'cardinal', name: 'Project Cardinal', who: 'Pioneer Development', town: 'Yorkville', county: 'Kendall', date: 'Mar 2026', iso: '2026-03-15',
    status: 'city', statusText: 'The city has signed. The developer signs when it takes title to the land.', pays: 51000000, lock: 'yes', show: 'cardinal-total',
    lead: 'Pioneer Development agreed to pay Yorkville $51 million in four payments. Nothing is owed until it closes on the land.',
    five: {
      money: { v: '$51,000,000', t: 'Four payments, starting when the developer closes on the land.', d: '2026-23', p: 5, cite: 'cardinal-total' },
      tax: { v: 'Paid on fuel cells too', t: 'Power made on site pays the city what the electricity tax would have been.', d: '2026-23', p: 28, cite: 'cardinal-power' },
      water: { v: '42,000 gallons a day', t: 'Average use. Going over costs two times the water rate.', d: '2026-45', p: 6, cite: 'cardinal-water' },
      rules: { v: 'No data center rules', t: 'The city agrees not to impose new fees or requirements that single out data centers.', d: '2026-23', p: 7, cite: 'cardinal-rules' },
      clock: { v: 'December 31, 2027', t: 'Without a closing notice by then, the annexation agreement is void unless the council extends it.', d: '2026-44', p: 4, cite: 'cardinal-deadline' },
    },
    more: [
      { label: 'First payment', v: '$15,000,000', t: 'At the land closing.', d: '2026-23', p: 6, cite: 'cardinal-pay1' },
      { label: 'Second payment', v: '$11,000,000', t: 'Before the first phase 1 building permit, or a year after closing.', d: '2026-23', p: 6, cite: 'cardinal-pay2' },
      { label: 'Third payment', v: '$12,000,000', t: 'Before the first phase 2 building permit, or two years after closing.', d: '2026-23', p: 6, cite: 'cardinal-pay3' },
      { label: 'Fourth payment', v: '$13,000,000', t: 'Before the first phase 3 building permit, or three years after closing.', d: '2026-23', p: 6, cite: 'cardinal-pay4' },
      { label: 'Security', v: 'Bond or letter of credit', t: 'If a payment is five business days late, the city can draw on it.', d: '2026-23', p: 6, cite: 'cardinal-surety' },
    ],
    gaps: ['The developer’s signature.'],
  },
  {
    slug: 'digital-realty-rolling-meadows', name: 'Digital Realty, 3800 Golf Road', who: 'Digital Golf Road LLC', town: 'Rolling Meadows', county: 'Cook', date: 'Nov 2026', iso: '2026-11-24', size: '39.9 acres, about 975,000 square feet, 156 megawatts',
    status: 'approved', statusText: 'The council approved the form on Nov 24, 2026, 4 to 2. The signed copy isn’t posted.', pays: 48300000, paysNote: 'before inflation adjustments', lock: 'no', show: 'rolling-money2',
    lead: 'Digital Realty agreed to pay Rolling Meadows at least $48.3 million over about ten years, and the city kept its power to pass later health, safety and noise rules.',
    five: {
      money: { v: '$48.3 million base', t: 'Six payments of $1.75 million plus yearly service payments that run from $2.85 million to $5.25 million. The staff report projects $52.66 million with inflation.', d: 'rollingmeadows-packet', p: 380, cite: 'rolling-money2' },
      tax: { v: 'City electricity tax applies', t: 'Power that escapes the tax brings an equal payment to the city.', d: 'rollingmeadows-packet', p: 378 },
      water: { v: 'Closed loop only', t: 'No cooling towers and no evaporative cooling.', d: 'rollingmeadows-packet', p: 370 },
      rules: { v: 'Later rules still apply', t: 'The city keeps the power to pass health, safety and noise rules.', d: 'rollingmeadows-packet', p: 369 },
      clock: { v: 'June 1, 2031', t: 'Finish date. Construction has to start by February 1, 2029.', d: 'rollingmeadows-packet', p: 372 },
    },
    more: [
      { label: 'Development payments', v: '$1,750,000, six times', t: 'Each one grows with inflation.', d: 'rollingmeadows-packet', p: 379 },
      { label: 'Property value floor', v: '$466,855,908', t: 'The minimum market value the agreement sets for property taxes.', d: 'rollingmeadows-packet', p: 376 },
      { label: 'County tax break', v: 'City supports Class 6b', t: 'Cook County’s reduced assessment for industrial property. The support is in the council resolution.', d: 'rollingmeadows-packet', p: 360 },
      { label: 'Generators', v: 'Tests, outages and grid orders only', t: 'Tests run on weekdays between 7 and 5.', d: 'rollingmeadows-packet', p: 373 },
      { label: 'Jobs', v: '110 by the end of 2031', t: 'A commitment in the agreement.', d: 'rollingmeadows-packet', p: 372 },
    ],
    gaps: ['The signed copy.'],
  },
  {
    slug: 'cyrusone-aurora', name: 'CyrusOne, 2725 Bilter Road', who: 'C1 Chicago Aurora III LLC', town: 'Aurora', county: 'DuPage', date: 'Jun 2024', iso: '2024-06-25', size: 'About 32 acres, two buildings and a substation',
    status: 'approved', statusText: 'The council approved it on Jun 25, 2024. The posted copy isn’t signed.', pays: 16000000, lock: 'none', show: 'aurora-money',
    lead: 'CyrusOne agreed to pay Aurora $16 million when it closed on this site. Most of it repays the city for road and utility work the city did around the Eola Road interchange years earlier.',
    five: {
      money: { v: '$16,000,000', t: '$15,527,500 for public improvements already in place, plus a flat $472,500 public works fee (page 3). Both were due at the land closing.', d: 'aurora-r24-222', p: 4, cite: 'aurora-money' },
      tax: none('The agreement is silent on the city electricity tax.'),
      water: none('The agreement sets no gallon limit.'),
      rules: none('The agreement doesn’t limit later city rules. Aurora adopted data center rules in March 2026.'),
      clock: { v: 'September 1, 2024', t: 'CyrusOne had to close on the land by then for the payments to be owed.', d: 'aurora-r24-222', p: 3 },
    },
    more: [
      { label: 'How the city got the number', v: '$15,527,500', t: 'The value in 2024 dollars of $8 million for right of way, $550,000 for utilities and $787,500 for soft costs.', d: 'aurora-r24-222', p: 2 },
      { label: 'Fire fee', v: '$50 per 1,000 square feet', t: 'Paid with each building permit.', d: 'aurora-r24-222', p: 3 },
      { label: 'Waived', v: 'School and park land fees, school impact fees', t: 'The city gave these up.', d: 'aurora-r24-222', p: 3 },
    ],
    gaps: ['A signed copy.', 'Proof of the closing date and the payment.'],
  },
  {
    slug: 'cyrusone-yorkville', key: 'cyrus', name: 'CyrusOne CHI-11', who: 'C1 Yorkville, LLC', town: 'Yorkville', county: 'Kendall', date: 'Jul 2024, amended Jul 2026', iso: '2026-07', size: '228.93 acres, nine buildings in the 2024 plan',
    status: 'both', statusText: 'Both sides signed the 2024 agreements and the 2026 amendment.', pays: 15000000, lock: 'yes', show: 'cyrus-freeze',
    lead: 'CyrusOne’s Yorkville deal changed in 2026. The city’s tax rebate was cancelled, a $15 million payment was added, and the water allocation fell from 500,000 gallons a day to 40,000. The 2024 promise to shield the site from stricter zoning stayed.',
    five: {
      money: { v: '$15,000,000', t: 'One payment, due at the first building permit. Added in 2026.', d: '2026-50', p: 17, cite: 'cyrus-pay' },
      tax: { v: 'Rebate cancelled', t: 'The 2024 deal gave back 50% to 60% of the city electricity tax until the water and sewer work was repaid. The 2026 amendment deleted that.', d: '2026-50', p: 18, cite: 'cyrus-tax' },
      water: { v: '40,000 gallons a day', t: 'Average use, down from 500,000 in the 2024 agreement, after the switch to closed loop cooling. Going over costs two times the water rate.', d: '2026-50', p: 12, cite: 'cyrus-water' },
      rules: { v: 'Zoning is frozen', t: 'No stricter zoning change applies to the site during the agreement. Building codes and permit fees aren’t frozen.', d: 'yorkville-2024-33', p: 9, cite: 'cyrus-freeze' },
      clock: { v: 'November 30, 2027', t: 'The city’s deadline for the Faxon and Beecher road work. The rail crossing has one more year.', d: '2026-50', p: 15, cite: 'cyrus-deadline' },
    },
    more: [
      { label: 'Data center rules', v: 'Waived in advance', t: 'Later standards for “energy industrial uses,” the city’s category for data centers, don’t apply here. The city passed detailed ones in June 2025. CyrusOne agreed to follow some of them in the 2026 amendment.', d: 'yorkville-2024-33', p: 5 },
      { label: 'Equal treatment', v: 'No data center fees', t: 'The city can’t add fees or rules that single out this site or data centers in general.', d: 'yorkville-2024-33', p: 10 },
      { label: 'Noise', v: 'Study before every permit', t: 'A sound engineer hired by the city reviews it. The city noise ordinance applies.', d: 'yorkville-2024-33', p: 6 },
      { label: '2024 water allocation', v: '250,000, then 500,000 gallons a day', t: 'Replaced in 2026.', d: 'yorkville-2024-31', p: 26 },
      { label: '2024 water and sewer estimate', v: '$10,241,550', t: 'Paid by the developer up front.', d: 'yorkville-2024-31', p: 24 },
      { label: 'Term', v: 'Up to 20 years', t: 'From the first building permit, or until the site is built out.', d: 'yorkville-2024-33', p: 10 },
    ],
    gaps: [],
  },
  {
    slug: 'equinix-minooka', name: 'Equinix CH8', who: 'Equinix', town: 'Minooka', county: 'Kendall', date: 'Sep 2025', iso: '2025-09-23', size: 'About 374 acres',
    status: 'both', statusText: 'Signed by both sides and recorded on Oct 29, 2025.', pays: 11782090, paysNote: 'our sum of five payments', lock: 'yes', show: 'minooka-tax',
    lead: 'Equinix agreed to pay Minooka about $11.8 million by January 1, 2028 at the latest. More than half of it replaces fees that a housing plan for the same land would have paid. In return the village pays back 35% of its electricity tax each year for 20 years.',
    five: {
      money: { v: '$11,782,090', t: 'Our sum. $4 million repays sewer and water work (page 15), $1.355 million goes to a path (page 17), and $6,427,090 replaces the connection, community, fire and library fees of a housing plan approved earlier for the land.', d: 'minooka-2025-24', p: 20 },
      tax: { v: '35% paid back, 20 years', t: 'The village returns 35% of its electricity tax from the site each year.', d: 'minooka-2025-24', p: 19, cite: 'minooka-tax' },
      water: { v: 'No gallon limit found', t: 'Equinix builds a water main loop, starting by January 1, 2027 and finishing by January 1, 2029.', d: 'minooka-2025-24', p: 15 },
      rules: { v: 'Frozen for 10 years', t: 'Village rules stay as they were at signing, apart from changes in state and federal law and in building codes.', d: 'minooka-2025-24', p: 18 },
      clock: { v: 'January 1, 2028', t: 'The payments to the village are due by then, or sooner once the final plat is approved.', d: 'minooka-2025-24', p: 20 },
    },
    more: [
      { label: 'To Kendall County', v: '$2,000,000', t: 'For two traffic signals, turn lanes and lighting on Ridge Road.', d: 'minooka-2025-24', p: 16 },
      { label: 'Recapture', v: '$830,095.55', t: 'Our sum of three amounts owed for earlier utility work.', d: 'minooka-2025-24', p: 20 },
      { label: 'Power made on site', v: 'Emergency and backup only', t: 'Temporary generators are allowed during construction if ComEd power isn’t ready.', d: 'minooka-2025-24', p: 13 },
      { label: 'Term', v: '20 years', t: 'From the date it was signed.', d: 'minooka-2025-24', p: 26 },
      { label: 'Site plan', v: '300.63 acres', t: 'The part shown on the plan.', d: 'minooka-2025-24', p: 79 },
    ],
    gaps: [],
  },
  {
    slug: 'tract-morris', name: 'Tract Morris', who: 'ILLCO Grundy County LLC', town: 'Morris', county: 'Grundy', date: 'Dec 2025', iso: '2025-12-19', size: 'About 344 acres, up to about 2.6 million square feet',
    status: 'both', statusText: 'Signed by both sides in December 2025. Two of the three agreements were recorded on Dec 29, 2025.', pays: null, paysText: 'Up to $10,000,000', lock: 'yes', show: 'morris-water',
    lead: 'Morris agreed to hold about a million gallons of water a day for Tract’s site. Tract pays up to $10 million toward the water work, and the city waived its connection fees.',
    five: {
      money: { v: 'Up to $10,000,000', t: 'A third of the first water expansion, capped at $10 million. $4 million is due within 60 days of the city’s notice.', d: 'morris-4692', p: 10, cite: 'morris-money' },
      tax: none('We found no electricity tax term in the three agreements.'),
      water: { v: '1,020,000 gallons a day', t: 'Peak use, plus 494,000 gallons of sewer, ready by December 31, 2027. A second phase could double it.', d: 'morris-4692', p: 8, cite: 'morris-water' },
      rules: { v: 'Zoning frozen 15 years', t: 'No zoning change that blocks or impairs a data center applies to the site.', d: 'morris-4691', p: 12 },
      clock: { v: 'Six years', t: 'If no building permit is applied for in that time, the city can cut the water allocation. The second phase lapses at 13 years.', d: 'morris-4692', p: 9 },
    },
    more: [
      { label: 'Connection fees', v: 'Waived', t: 'Water and sewer.', d: 'morris-4692', p: 10 },
      { label: 'Road escrow', v: '$784,032.66', t: 'Paid by the neighboring landowner, on top of a $2 million grant.', d: 'morris-4691', p: 8 },
      { label: 'Economic development council', v: '$5,000 per building a year', t: 'Up to $30,000 a year.', d: 'morris-4691', p: 11 },
    ],
    gaps: [],
  },
  {
    slug: 'compass-hoffman-estates', name: 'Compass, former Sears campus', who: 'Compass Datacenters ORD I, LLC', town: 'Hoffman Estates', county: 'Cook', date: 'Feb 2025', iso: '2025-02-17', size: '193 acres, five buildings, about 1.4 million square feet',
    status: 'approved', statusText: 'Compass signed on Feb 11, 2025 and the board approved it 6 to 0 on Feb 17. The village signature lines are blank in the posted packet.', pays: 4000000, lock: 'none', show: 'hoffman-money',
    lead: 'Compass agreed to pay Hoffman Estates $800,000 for each of five buildings, $4 million in all. The village agreed to consider backing its Cook County tax break, and a building’s payment comes back if it doesn’t get one.',
    five: {
      money: { v: '$4,000,000', t: '$800,000 per building, due at the final certificate of occupancy.', d: 'hoffman-packet', p: 120, cite: 'hoffman-money' },
      tax: { v: 'Village will consider Class 6b', t: 'It agreed to consider an ordinance backing the county tax break. The staff summary says one ordinance would cover all five buildings (page 115).', d: 'hoffman-packet', p: 119 },
      water: none('The agreement doesn’t mention water use.'),
      rules: none('The agreement doesn’t limit later village rules. Site plans still need village approval.'),
      clock: { v: 'Ends with the tax break', t: 'The agreement runs as long as the Class 6b status does.', d: 'hoffman-packet', p: 123 },
    },
    more: [
      { label: 'Refund', v: 'Within 90 days', t: 'If a building doesn’t get Class 6b, the village returns that building’s $800,000.', d: 'hoffman-packet', p: 122 },
      { label: 'Review', v: 'Faster', t: 'The village agrees to speed up applications.', d: 'hoffman-packet', p: 120 },
      { label: 'New owners', v: 'Bound by it', t: 'The agreement runs with the land.', d: 'hoffman-packet', p: 121 },
    ],
    gaps: ['The village’s signature.', 'The final development agreement for Microsoft’s site on Lakewood Boulevard, approved in committee in May 2022. The village’s old links to it no longer work.'],
  },
  {
    slug: 'cloudhq-mount-prospect', name: 'CloudHQ Mount Prospect', who: 'Tur Ventures LLC', town: 'Mount Prospect', county: 'Cook', date: 'Nov 2025', iso: '2025-11-18', size: 'About 50 acres, two buildings, 2,172,000 square feet',
    status: 'both', statusText: 'Signed by both sides on Nov 18, 2025.', pays: 3000000, lock: 'none', show: 'mount-money',
    lead: 'CloudHQ agreed to pay Mount Prospect $3 million for a path, a crossing and a splash pad. Money the village hasn’t used after five years goes back.',
    five: {
      money: { v: '$3,000,000', t: '$1 million for road work and $1.2 million for parks once the first building has financing and a permit, then $800,000 two years later (page 4).', d: 'mountprospect-35-25', p: 3, cite: 'mount-money' },
      tax: { v: 'Class 6b renewal recommended', t: 'In 2022 the board recommended that a future board renew the county tax break for 12 more years. The developer said it would then drop its request for tax increment money.', d: 'mountprospect-34-22', p: 4 },
      water: none('These documents set no gallon limit.'),
      rules: none('These documents don’t limit later village rules.'),
      clock: { v: 'Five years', t: 'After that the village returns whatever it hasn’t spent.', d: 'mountprospect-35-25', p: 5 },
    },
    more: [
      { label: 'Noise', v: 'Day and night readings', t: 'Within 90 days of temporary occupancy.', d: 'mountprospect-6811', p: 9 },
    ],
    gaps: [],
  },
  {
    slug: 'stream-elk-grove-village', name: 'Stream Elk Grove', who: 'Stream Data Centers', town: 'Elk Grove Village', county: 'Cook', date: 'Sep 2023', iso: '2023-09-12', size: 'About 35 acres',
    status: 'both', statusText: 'Signed by both sides.', pays: 1000000, lock: 'yes', show: 'stream-money',
    lead: 'Stream agreed to pay Elk Grove Village $1 million over four years. The agreement controls over village rules for 20 years.',
    five: {
      money: { v: '$1,000,000', t: 'Four yearly payments of $250,000, starting with the building permit.', d: 'elkgrove-47-23', p: 13, cite: 'stream-money' },
      tax: { v: 'Village supports Class 6b', t: 'Cook County’s reduced assessment.', d: 'elkgrove-47-23', p: 11 },
      water: { v: 'No gallon limit', t: 'The village promises enough water and sewer capacity for the project.', d: 'elkgrove-47-23', p: 14 },
      rules: { v: 'The agreement wins', t: 'It controls when village rules conflict with it.', d: 'elkgrove-47-23', p: 16 },
      clock: { v: '20 years', t: 'The term of the agreement.', d: 'elkgrove-47-23', p: 17 },
    },
    more: [
      { label: 'Security', v: '110% letter of credit', t: 'For public improvements.', d: 'elkgrove-47-23', p: 14 },
    ],
    gaps: [],
  },
  {
    slug: '720-rohlwing-elk-grove-village', name: '720 Rohlwing Road', who: 'IL-720 Rohlwing Road, LLC and Nexstar', town: 'Elk Grove Village', county: 'Cook', date: 'Jul 2023, amended Jan 2026', iso: '2026-01-27', size: 'About 102 acres, with the southern 35 for data centers',
    status: 'both', statusText: 'The village board approved it in July 2023. Both sides signed the amendment in January 2026.', pays: 30715, lock: 'none',
    lead: 'This annexation set aside about 35 acres for data centers for a one-time fee of about $30,000, with no impact fees.',
    five: {
      money: { v: '$30,715.17', t: 'An annexation fee of $300 an acre. That’s the figure on the page; the words beside it say $29,700. No impact fees, though normal permit and tap-on charges apply.', d: 'elkgrove-31-23', p: 9 },
      tax: none('We found no electricity tax term.'),
      water: none('We found no gallon limit.'),
      rules: none('We haven’t found a term that limits later village rules.'),
      clock: { v: 'September 30, 2027', t: 'Construction has to start by then, under the 2026 amendment.', d: 'elkgrove-05-26', p: 2 },
    },
    more: [
      { label: 'Term', v: '20 years', t: 'From 2023.', d: 'elkgrove-31-23', p: 12 },
    ],
    gaps: [],
  },
  {
    slug: 'prime-elk-grove-village', name: 'Prime Elk Grove', who: 'Prime Data Centers', town: 'Elk Grove Village', county: 'Cook', date: 'Sep 2021', iso: '2021-09-14', size: 'About 24.19 acres, at least 750,000 square feet',
    status: 'approved', statusText: 'The village board approved it on Sep 14, 2021. The text attached to the resolution is a Sep 9 draft.', pays: null, paysText: 'Land sale', lock: 'none', show: 'prime-money',
    lead: 'Elk Grove Village put together the land and agreed to sell it to Prime for about $30 million, with a deadline to break ground and a tax break Prime can lose.',
    five: {
      money: { v: '$30,064,324 for the land', t: 'The estimated price of six parcels the village assembled, with a $750,000 deposit (page 5).', d: 'elkgrove-53-21', p: 8, cite: 'prime-money' },
      tax: { v: 'Class 6b, can be lost', t: 'The village adopts a resolution for the county tax break. It can refuse on a default, and can take back relief if building never starts or the use changes (page 17).', d: 'elkgrove-53-21', p: 14 },
      water: none('We found no gallon limit.'),
      rules: none('We haven’t found a term that limits later village rules.'),
      clock: { v: 'May 15, 2023', t: 'The groundbreaking deadline.', d: 'elkgrove-53-21', p: 8 },
    },
    more: [
      { label: 'Investment', v: 'About $1 billion', t: 'What the developer said it would spend.', d: 'elkgrove-53-21', p: 4 },
    ],
    gaps: ['The final signed text.'],
  },
  {
    slug: 'the-grove-sugar-grove', name: 'The Grove', who: 'Sugar Grove LLC, a Crown Community Development company', town: 'Sugar Grove', county: 'Kane', date: 'Sep 2024', iso: '2024-09-10', size: 'About 760 acres of mixed uses, with data centers allowed in one area',
    status: 'both', statusText: 'The village posts a signed copy of the annexation agreement.', pays: null, paysText: 'Village pays the developer', lock: 'yes', show: 'sugargrove-money',
    lead: 'In Sugar Grove the money runs the other way. Tax increment repays the developer up to $109.2 million plus interest, and stricter zoning passed later doesn’t reach the site.',
    five: {
      money: { v: 'Up to $109,213,421 to the developer', t: 'Principal, with interest on top. It’s paid from the added property tax on the site.', d: 'sugargrove-rda', p: 21, cite: 'sugargrove-money' },
      tax: { v: '80% of the increment', t: 'Set aside for the developer each year, after the village’s costs.', d: 'sugargrove-rda', p: 20 },
      water: { v: 'Owner builds a tank', t: 'A 750,000-gallon water tank.', d: 'sugargrove-annex', p: 26 },
      rules: { v: 'Zoning is frozen', t: 'No stricter village zoning or development rule applies during the agreement. Life safety changes and new state or federal laws still do.', d: 'sugargrove-annex', p: 16 },
      clock: { v: 'December 31, 2048', t: 'The latest the agreement can end. It ends sooner if the developer is paid in full.', d: 'sugargrove-rda', p: 28 },
    },
    more: [
      { label: 'Open space', v: '30%', t: 'Of the whole site.', d: 'sugargrove-annex', p: 17 },
      { label: 'Height', v: 'Village board decides', t: 'A taller data center counts as a major change.', d: 'sugargrove-annex', p: 18 },
    ],
    gaps: [],
  },
  {
    slug: 'cyrusone-wood-dale', name: 'CyrusOne Wood Dale', who: 'C1 Chicago 2 LLC', town: 'Wood Dale', county: 'DuPage', date: 'Mar 2024, amended Oct 2024', iso: '2024-10-03', size: '42.47 acres, three data centers',
    status: 'approved', statusText: 'The council approved the agreement on Mar 21, 2024 and the amendment on Oct 3, 2024.', pays: null, paysText: 'City gave money to the developer', lock: 'no', show: 'wooddale-rules',
    lead: 'Wood Dale helped CyrusOne buy land and kept its rulebook open. City codes passed later apply here, and the strictest one controls.',
    five: {
      money: { v: 'City funds went to the developer', t: 'The city gave the owner money to buy property. A special tax on the site repays the city if the project isn’t built.', d: 'wooddale-r24-11', p: 7 },
      tax: { v: 'In a separate agreement', t: 'The incentive terms are in a Nov 30, 2023 development agreement that we don’t have.', d: 'wooddale-r24-11', p: 11 },
      water: { v: 'No gallon limit', t: 'The city says its water and sewer systems are sufficient for the project.', d: 'wooddale-r24-11', p: 12 },
      rules: { v: 'Later rules apply', t: 'City codes apply as they change, and the most restrictive one controls.', d: 'wooddale-r24-11', p: 12, cite: 'wooddale-rules' },
      clock: { v: 'December 31, 2033', t: 'The last day to finish all three buildings, unless the city agrees to more time.', d: 'wooddale-r24-11', p: 10 },
    },
    more: [
      { label: 'Donations', v: 'None owed', t: 'No school, park, fire or other contributions.', d: 'wooddale-r24-11', p: 12 },
      { label: 'Zoning', v: 'No rezoning without consent', t: 'The city won’t rezone the site during the agreement unless the owner agrees.', d: 'wooddale-r24-11', p: 11 },
      { label: 'Term', v: '15 years', t: 'The use stays permitted after it ends (page 11).', d: 'wooddale-r24-11', p: 14 },
    ],
    gaps: ['The Nov 30, 2023 development agreement, which holds the incentive.'],
  },
  {
    slug: 'project-vector-dekalb', key: 'vector', name: 'Project Vector', who: 'JJK 343, LLC', town: 'DeKalb', county: 'DeKalb', date: 'Dec 2025', iso: '2025-12',
    status: 'both', statusText: 'Signed by both sides.', pays: 0, paysText: 'None found', lock: 'yes', show: 'vector-tax',
    lead: 'DeKalb agreed to waive half of its electricity tax for 20 years. We found no direct payment to the city in the agreement.',
    five: {
      money: { v: 'None found', t: 'No dollar payment to the city on pages 4 to 23, the body of the agreement.', d: 'dk2025-050', p: 4 },
      tax: { v: 'Half waived, 20 years', t: 'No yearly minimum is stated.', d: 'dk2025-050', p: 13, cite: 'vector-tax' },
      water: { v: 'Not on file', t: 'The agreement points to a separate water and sewer agreement that we don’t have.' },
      rules: { v: 'Three-part test', t: 'A later pause applies only if it answers an immediate threat to health and safety, covers the whole city and leaves vested rights alone.', d: 'dk2025-050', p: 14, cite: 'vector-rules' },
      clock: { v: 'No duty to build', t: 'The company can build or not build during the 20-year term.', d: 'dk2025-050', p: 15, cite: 'vector-build' },
    },
    more: [],
    gaps: ['The water and sewer agreement.'],
  },
  {
    slug: 'meta-dekalb', key: 'meta', name: 'Meta DeKalb', who: 'Ventus Tech Services LLC', town: 'DeKalb', county: 'DeKalb', date: 'Apr 2020', iso: '2020-04',
    status: 'both', statusText: 'Signed by both sides.', pays: null, paysText: '$125,000 a year minimum', lock: 'yes', show: 'meta-pay',
    lead: 'Meta pays DeKalb a reduced electricity tax with a floor of $125,000 a year, and the city set a test that any later pause has to pass.',
    five: {
      money: { v: '$125,000 a year', t: 'The minimum electricity tax. The company covers any shortfall.', d: 'dk2020-023', p: 17, cite: 'meta-pay' },
      tax: { v: '$0.00045 per kWh', t: 'A reduced rate for 20 years, with the yearly minimum above.', d: 'dk2020-023', p: 17, cite: 'meta-pay' },
      water: { v: '200,000 gallons a day', t: 'Reserved for each tier. The water agreement was amended in Oct 2020 and we don’t have that amendment.', d: 'dk2020-023', p: 109, cite: 'meta-water' },
      rules: { v: 'Two-part test', t: 'A later pause applies only if it’s needed for public health and safety and covers the whole city.', d: 'dk2020-023', p: 17, cite: 'meta-rules' },
      clock: { v: 'No duty to build', t: 'The company can build or not build during the 20-year term.', d: 'dk2020-023', p: 18, cite: 'meta-build' },
    },
    more: [],
    gaps: ['The October 2020 water amendment.'],
  },
  {
    slug: 'ntt-ch3-itasca', name: 'NTT CH3', who: 'NTT Global Data Centers CH, LLC', town: 'Itasca', county: 'DuPage', date: 'Dec 2025', iso: '2025-12-30', size: '6.6 acres, 270,000 square feet',
    status: 'both', statusText: 'Signed by both sides, effective Dec 30, 2025.', pays: 0, paysText: 'None found', lock: 'yes', show: 'itasca-rules',
    lead: 'Itasca’s agreement for NTT’s third building has no payment to the village. It holds the site to the zoning in place on the day it was signed.',
    five: {
      money: { v: 'None found', t: 'The agreement names no payment to the village beyond standard fees.', d: 'itasca-ch3', p: 7 },
      tax: { v: 'Village electricity tax applies', t: 'Under the existing village code.', d: 'itasca-ch3', p: 7 },
      water: none('The agreement sets no gallon limit.'),
      rules: { v: 'Zoning as of signing', t: 'The agreement also wins when it conflicts with village codes.', d: 'itasca-ch3', p: 4, cite: 'itasca-rules' },
      clock: { v: 'Two years to start', t: 'After that, the codes in force at the time apply. Each permit has three years to finish.', d: 'itasca-ch3', p: 5 },
    },
    more: [
      { label: 'Security', v: '110%', t: 'Of the estimated cost of the public improvements.', d: 'itasca-ch3', p: 6 },
    ],
    gaps: [],
  },
  {
    slug: 'ntt-ch4-itasca', name: 'NTT CH4', who: 'NTT Global Data Centers CH 4, LLC', town: 'Itasca', county: 'DuPage', date: 'Aug 2026', iso: '2026-08-28', size: '12.2 acres',
    status: 'pending', statusText: 'NTT signed on Aug 28, 2026. The board took it up on Sep 15 with a final reading set for Oct 6. We haven’t found the minutes of that vote.', pays: 0, paysText: 'None found', lock: 'yes',
    lead: 'NTT’s fourth Itasca building has nearly the same terms as the third, with one more year to start construction before newer codes apply.',
    five: {
      money: { v: 'None found', t: 'The developer pays the fees in the village code as of signing.', d: 'itasca-ch4', p: 11 },
      tax: { v: 'Village electricity tax applies', t: 'Under the existing village code.', d: 'itasca-ch4', p: 11 },
      water: none('The agreement sets no gallon limit.'),
      rules: { v: 'Zoning as of signing', t: 'The agreement also wins when it conflicts with village codes.', d: 'itasca-ch4', p: 8 },
      clock: { v: 'Three years to start', t: 'After that, the codes in force at the time apply.', d: 'itasca-ch4', p: 8 },
    },
    more: [
      { label: 'Security', v: '110%', t: 'Of the estimated cost of the site improvements.', d: 'itasca-ch4', p: 10 },
      { label: 'Permits', v: 'Three years to finish each', t: 'Counted from when each permit is issued.', d: 'itasca-ch4', p: 9 },
    ],
    gaps: ['Minutes of the Oct 6, 2026 vote.'],
  },
];

export const HELD = { key: 'steel', name: 'Project Steel', who: 'Prologis', town: 'Yorkville', terms: 10 };

/* ---------- Counts, always computed ---------- */

const termsOf = (d) => [...FIVE.map(([k]) => d.five[k]), ...d.more].filter((t) => t.d);
export const COUNTS = {
  deals: DEALS.length,
  towns: new Set(DEALS.map((d) => d.town)).size,
  terms: DEALS.reduce((n, d) => n + termsOf(d).length, 0),
  documents: new Set(DEALS.flatMap((d) => termsOf(d).map((t) => t.d))).size,
  paying: DEALS.filter((d) => d.pays > 0).length,
  payingTowns: new Set(DEALS.filter((d) => d.pays > 0).map((d) => d.town)).size,
  paid: DEALS.reduce((n, d) => n + (d.pays > 0 ? d.pays : 0), 0),
  locked: DEALS.filter((d) => d.lock === 'yes').length,
  open: DEALS.filter((d) => d.lock === 'no').length,
};

export const usd = (n) => `$${n.toLocaleString('en-US')}`;
export const dealBySlug = (s) => DEALS.find((d) => d.slug === s);
export const dealByKey = (k) => DEALS.find((d) => d.key === k);
export const source = (t) => (t.d ? { ...DOCS[t.d], page: t.p, href: DOCS[t.d].at ? DOCS[t.d].at(t.p) : null } : null);
