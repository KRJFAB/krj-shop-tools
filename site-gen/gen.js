// Writes the About pages (<tool>/about.html), map.html and index.html for the KRJ shop tools site.
// Usage: node gen.js <repo dir>
const fs = require('fs'), path = require('path');
const OUT = process.argv[2];
if (!OUT) throw new Error('usage: node gen.js <repo dir>');

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

const CSS = `
  body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#1d2126;color:#eef1f4;line-height:1.45}
  main{max-width:760px;margin:0 auto;padding:28px 20px 40px}
  h1{font-size:26px;margin:0 0 4px}
  h2{font-size:18px;margin:26px 0 8px;color:#f0a43a}
  p.sub{margin:0 0 20px;color:#a7b0ba}
  a{color:#f0a43a}
  ul,ol{padding-left:22px;margin:6px 0}
  li{margin:4px 0}
  .btns{display:flex;gap:10px;flex-wrap:wrap;margin:4px 0 8px}
  .btn{display:inline-block;background:#f0a43a;color:#1d2126;font-weight:600;text-decoration:none;padding:10px 16px;border-radius:8px}
  .btn.alt{background:#2a3038;color:#eef1f4;border:1px solid #3a424c}
  table{border-collapse:collapse;width:100%;font-size:15px}
  td{border-top:1px solid #3a424c;padding:7px 8px;vertical-align:top}
  td.d{white-space:nowrap;color:#a7b0ba;width:1%}
  .card{background:#2a3038;border:1px solid #3a424c;border-radius:12px;padding:14px 16px;margin:10px 0}
  footer{margin-top:30px;color:#77818c;font-size:13px}
`;
const page = (title, body) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>${CSS}</style>
</head>
<body>
<main>
${body}
</main>
</body>
</html>
`;

// ---- tool data. Keep the change logs newest first; add a line every time a tool changes. ----
const TOOLS = [
  {
    dir: 'brake', group: 'bend', name: 'Brake Calc',
    blurb: 'Blank size, bend deductions, backgauge settings and bend order.',
    what: 'Press brake calculator for the shop brake (10 ft, 1/4" capacity). Works offline on phone, tablet or PC once opened.',
    use: [
      'Pick material, thickness and die (#1 to #4 = 1/2", 1", 1-1/2", 2" V).',
      'Type the flanges (A, B, C...) and bend angles, or use **Sketch shape** to draw it, then type the real sizes. Sizes are outside dimensions unless you switch to inside.',
      'Read off the blank size, bend deductions, backgauge numbers, flat pattern (UP/DN per bend) and the bend sequence.',
      '**Parts & shapes**: save your own parts on the device, or load a shop shape (return-lip toolbox, standard toolbox, C-channel, Z-bracket, fender).',
      'Machine sizes (clamp, beam, V depths, gauge reach) are under the gear. Change them there once they are measured.',
    ],
    uses: ['Bend Tests tab of the **Material K factors** sheet (built-in copy; K and radius averaged per material, thickness and die).'],
    feeds: ['**Toolbox Builder** uses its bend math and bend sequence.', 'The **KRJ Press Brake Guide** uses the same bend test numbers.'],
    log: [
      ['2026-12-22', 'New bend test: 12 ga (.080) aluminum checker plate on the #1 (1/2" V) die (R .065, K .35, bend deduction .144).'],
      ['2026-12-17', 'New bend test: 3/8" aluminum on the 2" die (R .300, K .45, bend deduction .614).'],
      ['2026-12-15', 'Built-in bend tests: added 3/8" steel on the 2" die (K .39, inside R .36, known shop values).'],
      ['2026-12-09', 'Part shape drawn beside the charts, smaller bend markers, D=H link on the return-lip toolbox. Built-in bend tests refreshed.'],
      ['2026-12-09', 'First version on this site: blank size, deductions, backgauge, bend sequence with hit check, sketch shape, shop shapes.'],
    ],
  },
  {
    dir: 'nester', group: 'nest', name: 'Shop Nester',
    blurb: 'Sheet nesting from DXF and structural cut lists for the saw.',
    what: 'Two tabs: true-shape nesting of DXF parts on sheet or plate, and a structural cut list that nests pieces into stock lengths for the saw.',
    use: [
      '**Sheet tab**: load DXF parts, set the sheet size, press Nest, then Optimize (30 sec up to 1 hour, or until stopped). Export the nest as DXF.',
      '**Structural tab**: enter lengths, press Nest, then Optimize (20 sec up to 15 min).',
      '**Import**: open a price book .xlsx. Sheet pieces from its Quote tab go to the sheet nest, lengths go to structural, stock lengths come from the category tabs.',
      'Scrap billing follows the quote rules: whole bar if the drop is under 24", full sheet width or length if less than 12" is left. A "to bill" number shows on both tabs.',
    ],
    uses: ['A **price book .xlsx** (Quote tab and category tabs) when you import one.', 'DXF parts from Onshape, Toolbox Builder, Sign Prep or Privacy Panel.'],
    feeds: ['Nested sheet DXF for the plasma, cut list for the saw.'],
    log: [
      ['2026-12-09', 'Longer Optimize runs, and Optimize picks up where it left off. Not tested in the shop yet.'],
      ['2026-12-09', 'First version on this site.'],
    ],
  },
  {
    dir: 'toolbox', group: 'bend', name: 'Toolbox Builder',
    blurb: 'Toolbox size in, flat patterns (DXF) and a drawing set out: wrap, end caps, door.',
    what: 'Proof of concept. Type a toolbox size and material, get the flat patterns the way KRJ builds a box: a wrap (back, top, bottom in one blank), 2 end caps and a bent-pan door, with the standard KRJ front lip.',
    use: [
      'Enter length, height, depth (outside) and pick the material.',
      'The front lip is the KRJ lip (face 1.25, 1.25 down, 1 in, 0.625 up). Normally only the box size changes.',
      'Download the DXFs (CUT, BEND_UP, BEND_DOWN, NOTES layers, or cut-only) and print the 4-sheet drawing set with the bend sequence.',
      'End caps: make 2 from one blank and flip one over before bending.',
    ],
    uses: ['Brake Calc bend math, bend tests and bend sequence (built in).'],
    feeds: ['DXFs for the plasma or the **Shop Nester**. The same box is modelled in Onshape by the KRJ Toolbox feature.'],
    log: [
      ['2026-12-22', 'New bend test: 12 ga (.080) aluminum checker plate on the #1 (1/2" V) die (R .065, K .35, bend deduction .144).'],
      ['2026-12-17', 'New bend test: 3/8" aluminum on the 2" die (R .300, K .45, bend deduction .614).'],
      ['2026-12-15', 'Bend tests now include 3/8" steel on the 2" die.'],
      ['2026-12-14', 'Added to this site.'],
      ['2026-12-11', 'First version: wrap, end caps and door DXFs, 4 drawing sheets, bend sequence. Checked against Onshape: "pretty close".'],
    ],
  },
  {
    dir: 'sign', group: 'sign', name: 'Sign Prep',
    blurb: 'Silhouette image or DXF to a one-piece plasma sign: outlines, auto bridges, DXF for Cut EZG.',
    what: 'Turns a silhouette image (PNG, JPG, SVG, pasted) or a DXF into a one-piece plasma sign: outline rings, automatic bridges so nothing falls out, then a simple DXF for Cut EZG.',
    use: [
      'Drop in an image or DXF and set the sign size.',
      '**Outline** tool: click a solid part to put a ring outside it, click a cut-out area to put a ring inside it. A whole-design ring is a checkbox.',
      'Bridges are added automatically (shortest gaps). Use Move, Add and Delete to fix them. Undo works.',
      'Watch the thin metal and small hole warnings, then download the DXF (closed polylines, or LINE mode if Cut EZG has trouble).',
      'Save the project file to come back to it later.',
    ],
    uses: ['Your image or DXF only. No shared data.'],
    feeds: ['Sign DXF for Cut EZG and the plasma. The sign DXF also goes into the internal sign quote.'],
    log: [
      ['2026-12-22', 'Now starts on the smoothest, highest quality settings: Smooth lines Strong and Detail High.'],
      ['2026-12-18', 'Smooth lines (Export): pixel stair-steps are taken out of the cut lines, sharp corners kept. Normal / Strong / Light / Off.'],
      ['2026-12-14', 'Updated to the current build. Same source as the new Sign Generator, with the generator box hidden here.'],
      ['2026-12-13', 'v2: Outline is a click tool, better second bridges, DXF import.'],
      ['2026-12-13', 'First version on this site.'],
    ],
  },
  {
    dir: 'sign-generator', group: 'sign', name: 'Sign Generator',
    blurb: 'Typed-in signs to a plasma DXF: ranch and lease signs, fire pit rings, name signs.',
    what: 'Same engine as Sign Prep, but it starts from a few typed fields instead of an image. Good for quick standard signs.',
    use: [
      'Pick a generator: Ranch / farm sign, Lease / site sign, Fire pit ring or Name sign.',
      'Fill in the text, size, font, border and picture (built-in shapes, or drop in your own image).',
      'Plate text gets stencil bridges automatically. Everything else works like Sign Prep (outline, bridges, DXF).',
      'Fire pit rings: the strip length is worked out from the inside diameter and split into pieces that fit 120"; the DXF holds all pieces.',
      'Changing a generator field rebuilds the sign and replaces hand edits, so finish the fields first.',
    ],
    uses: ['10 built-in fonts (SIL Open Font License). No shared data.'],
    feeds: ['Sign DXF for Cut EZG and the plasma.'],
    log: [
      ['2026-12-22', 'Now starts on the smoothest, highest quality settings: Smooth lines Strong and Detail High.'],
      ['2026-12-18', 'Smooth lines (Export): pixel stair-steps are taken out of the cut lines, sharp corners kept. Normal / Strong / Light / Off.'],
      ['2026-12-14', 'First version on this site. The lease sign layout is a generic placeholder, not checked against any regulation.'],
    ],
  },
  {
    dir: 'privacy', group: 'bend', name: 'Privacy Panel',
    blurb: 'Pattern privacy panels for a run between posts, with flanges and holes, to flat DXF.',
    what: 'Lays a pattern across a whole fence or screen run so it carries from panel to panel, then gives each panel\'s flat pattern (flanges, corner notches, mounting holes) as a DXF.',
    use: [
      'Set the run length, number of panels, post width, height, border, material and flanges.',
      'Pick a pattern (28 to choose from, geometric and abstract), its scale, web and rotation. Random patterns have a Variation number.',
      'Across posts: "Runs behind the posts" (default) or "Picks up at next panel".',
      'Mounting holes go in the flanges (5/16" about 12" apart by default).',
      'Download one panel or all panels (stacked 1" apart). Bend lines can go on a BEND layer (off by default).',
    ],
    uses: ['Bend deductions from the Bend Tests tab of the **Material K factors** sheet (built-in copy).'],
    feeds: ['Flat DXFs for the plasma or the **Shop Nester**.'],
    log: [
      ['2026-12-17', 'New bend test: 3/8" aluminum on the 2" die (R .300, K .45, bend deduction .614).'],
      ['2026-12-16', 'Every die in the bend tests is now a choice: 16 ga and 14 ga steel and .080 aluminum on the #1 (1/2" V) die, for short flanges under 1/2".'],
      ['2026-12-15', 'Added 3/8" steel (new bend row: R .36, bend deduction .675). Every bend test size is now in the material list.'],
      ['2026-12-15', 'v0.2: Rotate design setting and 10 more patterns (rounded squares, octagons, crosses, herringbone, basket weave, leaves, shards, ripples, sunburst, fade squares). Its patterns are also used by the Floor Drain Cover.'],
      ['2026-12-14', 'First version (v0.1) on this site. 1/8" steel has no bend test row yet; it uses the nearest gauge.'],
    ],
  },
  {
    dir: 'drain', group: 'bend', name: 'Floor Drain Cover',
    blurb: 'Decorative floor drain covers (flat or flanged) with the angle frame cut list, to flat DXF.',
    what: 'Give it the hole size and the angle iron that is welded inside the hole. It sizes the cover to sit on the angle, puts a design in it, and gives the flat pattern DXF, the angle cut list and a section view. An optional drain pan (one blank, folded) is there too.',
    use: [
      'Size it one of two ways: **Frame inside + clearance** (the opening the cover drops into; the clearance comes off each side) or **Cover outside size** (the finished cover; the frame is sized around it). Then enter the angle leg and thickness.',
      '**Angle set**: leg down (flat leg at the cover depth) or leg up (top of the angle flush with the floor; flanged covers can be fitted to it so the top is flush).',
      'Pick the cover material and **Flat plate** or **Flanges bent down**. 3/8" and 1/2" plate are flat only (no bend test yet).',
      'Pick a design: slots, round holes, square holes, solid, or any of the privacy panel patterns. The border sets itself so no opening sits over the angle seat. Lift slots are optional.',
      'Check the Cover, Cover flat and Section views, then download the cover DXF and the cut list. Measure the first bent cover before cutting a batch.',
    ],
    uses: ['Inside radius and bend deduction from the Bend Tests tab of the **Material K factors** sheet (same copy as the Brake Calc).', 'The **Privacy Panel** pattern library.'],
    feeds: ['Flat DXFs for the plasma or the **Shop Nester**.', 'Angle frame cut list for the saw.'],
    log: [
      ['2026-12-22', 'New bend test: 12 ga (.080) aluminum checker plate on the #1 (1/2" V) die (R .065, K .35, bend deduction .144).'],
      ['2026-12-17', 'New bend test: 3/8" aluminum on the 2" die (R .300, K .45, bend deduction .614).'],
      ['2026-12-16', 'Same bend numbers as before (largest die per thickness); test updated for the new #1 die rows in the shared material list.'],
      ['2026-12-15', '3/8" steel can now be flanged (new bend row: K .39, R .36, 2" die). 1/2" plate stays flat only.'],
      ['2026-12-15', 'v0.2: two ways to size it, frame inside + clearance or cover outside size. The size line shows the cover, frame inside and angle heel-to-heel sizes.'],
      ['2026-12-15', 'First version (v0.1) on this site.'],
    ],
  },
];

const list = (items, tag = 'ul') => `<${tag}>${items.map(i => `<li>${md(i)}</li>`).join('')}</${tag}>`;

for (const t of TOOLS) {
  const body = `<h1>${esc(t.name)}</h1>
<p class="sub">About this tool · <a href="../">All tools</a> · <a href="../map.html">How the tools connect</a></p>
<div class="btns"><a class="btn" href="./">Open ${esc(t.name)}</a></div>
<p>${md(t.what)}</p>
<h2>How to use it</h2>
${list(t.use, 'ol')}
<h2>What feeds it</h2>
${list(t.uses)}
<h2>What it feeds</h2>
${list(t.feeds)}
<h2>Change log</h2>
<table>${t.log.map(([d, s]) => `<tr><td class="d">${d}</td><td>${md(s)}</td></tr>`).join('')}</table>
<footer>KRJ Custom Fabricating. This page always shows the latest version.</footer>`;
  fs.writeFileSync(path.join(OUT, t.dir, 'about.html'), page(t.name + ': About', body));
}

// ---- start page ----
const GROUPS = [
  ['bend', 'Brake + sheet metal'],
  ['sign', 'Signs'],
  ['nest', 'Nesting + cut lists'],
];
const lastDate = t => t.log.map(l => l[0]).sort().pop();
const SITE_DATE = TOOLS.map(lastDate).sort().pop();
const START_CSS_EXTRA = `
  .tool{background:#2a3038;border:1px solid #3a424c;border-radius:12px;margin-bottom:12px;display:flex}
  .tool:hover{border-color:#f0a43a}
  .tool a.go{flex:1;display:block;padding:16px 18px;color:inherit;text-decoration:none}
  .tool a.go b{display:block;font-size:19px;margin-bottom:3px}
  .tool a.go span{color:#a7b0ba;font-size:15px}
  .tool a.go em{display:block;color:#77818c;font-size:13px;font-style:normal;margin-top:4px}
  .tool a.about{display:flex;align-items:center;padding:0 16px;border-left:1px solid #3a424c;color:#a7b0ba;text-decoration:none;font-size:14px}
  .webcard{display:flex;gap:16px;align-items:center;background:#16324f;border:1px solid #2f5f92;border-radius:12px;padding:14px 16px;margin:0 0 8px;color:inherit;text-decoration:none}
  .webcard:hover{border-color:#5fe0ff}
  .webcard svg{flex:none}
  .webcard b{display:block;font-size:18px}
  .webcard span{color:#a7c3e6;font-size:14px}
  h2.g{font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:#a7b0ba;margin:26px 0 10px}
`;
const WEB_ICON = `<svg width="54" height="54" viewBox="-30 -30 60 60" aria-hidden="true"><g fill="none" stroke="#2f5f92"><circle r="10"/><circle r="22"/></g><g stroke="#5fe0ff" stroke-width="1.5"><line x1="0" y1="-10" x2="19" y2="-11"/><line x1="0" y1="-10" x2="-19" y2="-11"/><line x1="0" y1="10" x2="0" y2="22"/><line x1="-19" y1="-11" x2="-19" y2="11"/></g><g fill="#f0a43a"><circle cx="0" cy="-10" r="3.5"/><circle cx="0" cy="10" r="3.5"/></g><g fill="#7fe0ff"><circle cx="19" cy="-11" r="3"/><circle cx="-19" cy="-11" r="3"/><circle cx="0" cy="22" r="3"/><circle cx="-19" cy="11" r="3"/><circle cx="19" cy="11" r="3"/></g></svg>`;
const start = `<h1>KRJ Shop Tools</h1>
<p class="sub">KRJ Custom Fabricating · ${TOOLS.length} tools · last updated ${SITE_DATE}</p>
<a class="webcard" href="map.html">${WEB_ICON}<div><b>Tool web</b><span>How the tools on this site connect: what feeds each one and what it makes. Tap any dot.</span></div></a>
${GROUPS.map(([g, label]) => `<h2 class="g">${esc(label)}</h2>
${TOOLS.filter(t => t.group === g).map(t => `<div class="tool"><a class="go" href="${t.dir}/"><b>${esc(t.name)}</b><span>${esc(t.blurb)}</span><em>Updated ${lastDate(t)}</em></a><a class="about" href="${t.dir}/about.html">About</a></div>`).join('\n')}`).join('\n')}
<footer>Bookmark this page or add it to the home screen. Every tool works offline once opened and always opens the latest version.<br>Everything on this page is stored in the KRJFAB/krj-shop-tools repo on GitHub. Internal quote tools are kept private and are not listed here.</footer>`;
fs.writeFileSync(path.join(OUT, 'index.html'), page('KRJ Shop Tools', start).replace('</style>', START_CSS_EXTRA + '</style>').replace('max-width:760px', 'max-width:600px'));

// ---- tool web (map.html): spider web of ONLY what is on this site ----
// Nodes: [id, name, kind, ring, angle (deg clockwise from top), what, link]. Ring 0 = data, 1 = tools on this site, 2 = where the output goes.
// Tool nodes come from TOOLS (id = dir). Never add internal/private tools here: this repo is public.
const ANG = { brake: 0, toolbox: 52, privacy: 103, drain: 154, nester: 206, sign: 257, 'sign-generator': 308 };
const WEB_N = [
  ['kfactors', 'Material K factors', 'data', 0, 60, 'Google Sheet. The Bend Tests tab holds every measured K factor and inside radius by material, thickness and die. The tools carry a built-in copy that is checked against the sheet every week.', ''],
  ['books', 'Price books', 'data', 0, 200, 'Steel and Aluminum price books (Google Sheets). A job\'s Quote tab can be opened in the Shop Nester (.xlsx).', ''],
  ['art', 'Your images + DXFs', 'data', 0, 315, 'Logos, pictures and DXFs you bring in: signs, or Onshape flat patterns to nest.', ''],
  ...TOOLS.map(t => [t.dir, t.name, 'tool', 1, ANG[t.dir], t.what, t.dir + '/']),
  ['plasma', 'Plasma (Cut EZG)', 'out', 2, 285, 'DXFs for the plasma table. Nest them in the Shop Nester first if you want.', ''],
  ['saw', 'Saw', 'out', 2, 175, 'Cut lists for structural stock and angle frames.', ''],
  ['press', 'Press brake', 'out', 2, 40, 'Blank sizes, backgauge numbers and bend order, plus the Toolbox Builder drawing set.', ''],
];
for (const t of TOOLS) if (ANG[t.dir] === undefined) throw new Error('give ' + t.dir + ' an angle in ANG');
const WEB_E = [
  ['kfactors', 'brake', 'Bend tests: K + inside radius (built-in copy)'],
  ['kfactors', 'privacy', 'Bend deductions (built-in copy)'],
  ['kfactors', 'drain', 'Inside radius + bend deduction (same copy as Brake Calc)'],
  ['brake', 'toolbox', 'Bend math, bend tests and bend sequence'],
  ['privacy', 'drain', 'All the panel patterns for cover designs'],
  ['sign', 'sign-generator', 'Same engine (outlines, bridges, DXF)'],
  ['books', 'nester', 'Quote tab pieces + stock lengths (.xlsx import)'],
  ['art', 'sign', 'Image or DXF to turn into a sign'],
  ['art', 'nester', 'DXF parts to nest'],
  ['art', 'sign-generator', 'Your own picture (optional)'],
  ['toolbox', 'nester', 'Flat DXFs to nest'],
  ['privacy', 'nester', 'Panel DXFs to nest'],
  ['drain', 'nester', 'Cover DXFs to nest'],
  ['sign', 'plasma', 'Sign DXF'],
  ['sign-generator', 'plasma', 'Sign DXF'],
  ['privacy', 'plasma', 'Panel DXFs'],
  ['drain', 'plasma', 'Cover + pan DXFs'],
  ['toolbox', 'plasma', 'Wrap, end cap + door DXFs'],
  ['nester', 'plasma', 'Nested sheet DXF'],
  ['nester', 'saw', 'Structural cut list'],
  ['drain', 'saw', 'Angle frame cut list'],
  ['brake', 'press', 'Blank size, backgauge, bend order'],
  ['toolbox', 'press', 'Drawing set with bend sequence'],
];
const ids = new Set(WEB_N.map(x => x[0]));
for (const [f, t] of WEB_E) if (!ids.has(f) || !ids.has(t)) throw new Error('bad web edge ' + f + ' -> ' + t);

const MAP_CSS = `
  main{max-width:1180px}
  .wrap{display:grid;grid-template-columns:minmax(0,1fr) 340px;border:1px solid #3a424c;border-radius:12px;overflow:hidden;margin:8px 0 6px}
  @media (max-width:860px){.wrap{grid-template-columns:minmax(0,1fr)}}
  .stage{background:linear-gradient(#182b40 1px,transparent 1px) 0 0/36px 36px,linear-gradient(90deg,#182b40 1px,transparent 1px) 0 0/36px 36px,#10243a}
  #web{display:block;width:100%;height:auto;max-height:86vh;touch-action:manipulation}
  .ring{fill:none;stroke:#2f5f92;stroke-dasharray:4 6}
  .rl{fill:#8fb0d8;font:600 13px system-ui,sans-serif;letter-spacing:.06em}
  .e{fill:none;stroke:#cfe2ff;stroke-width:1.4;opacity:.35}
  .e.in{stroke:#ffb347;opacity:1;stroke-width:3}
  .e.out{stroke:#5fe0ff;opacity:1;stroke-width:3}
  .e.fade{opacity:.06}
  .nd{cursor:pointer}
  .nd circle{stroke:#10243a;stroke-width:3}
  .nd text{fill:#eef5ff;font:600 22px system-ui,sans-serif;paint-order:stroke;stroke:#10243a;stroke-width:5px;stroke-linejoin:round}
  .nd.fade{opacity:.2}
  @media (max-width:600px){.nd text{font-size:30px;stroke-width:7px}}
  .nd.sel circle{stroke:#fff;stroke-width:4}
  .nd.in circle{stroke:#ffb347;stroke-width:4}
  .nd.out circle{stroke:#5fe0ff;stroke-width:4}
  .nd:focus{outline:none}
  .nd:focus-visible circle{stroke:#fff;stroke-width:5}
  aside{background:#2a3038;padding:16px 18px 22px;border-left:1px solid #3a424c}
  @media (max-width:860px){aside{border-left:0;border-top:1px solid #3a424c}}
  aside h2{color:#eef1f4;font-size:22px;margin:2px 0 8px}
  aside h3{font-size:15px;margin:18px 0 6px;display:flex;align-items:center;gap:8px}
  aside h3 i{width:22px;height:4px;border-radius:2px;display:inline-block}
  aside ul{list-style:none;margin:0;padding:0}
  aside li{padding:6px 0;border-bottom:1px solid #3a424c}
  aside li b{cursor:pointer;text-decoration:underline;text-decoration-color:#5a6470;text-underline-offset:3px}
  aside li span{display:block;color:#a7b0ba;font-size:14px}
  aside p{margin:6px 0}
  .muted{color:#a7b0ba;font-size:14px}
  .legend{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:14px;color:#a7b0ba;margin:8px 0 0}
  .legend span{display:flex;align-items:center;gap:6px}
  .legend i{width:12px;height:12px;border-radius:50%;display:inline-block}
  .legend i.l{width:22px;height:4px;border-radius:2px}
  .flow{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin:12px 0}
  .col h3{margin:0 0 8px;font-size:14px;text-transform:uppercase;letter-spacing:.05em;color:#a7b0ba}
  .n{background:#2a3038;border:1px solid #3a424c;border-radius:10px;padding:10px 12px;margin-bottom:10px;font-size:14px}
  .n>b{display:block;font-size:15px}
  .n.data{border-left:4px solid #c9b2ff}
  .n.tool{border-left:4px solid #f0a43a}
  .n.out{border-left:4px solid #6cc28a}
  .n.priv{border-left:4px solid #8a8f96;opacity:.85}
  .n small{color:#a7b0ba}
  @media (max-width:640px){.flow{grid-template-columns:1fr}}
`;
const n = (cls, title, text, extra = '') => `<div class="n ${cls}"><b>${esc(title)}</b><small>${md(text)}${extra}</small></div>`;
const KIND = { data: ['#c9b2ff', 'Data you keep'], tool: ['#f0a43a', 'Tools on this site'], out: ['#6cc28a', 'Where it goes in the shop'] };
const WEB_JS = `
const N=${JSON.stringify(WEB_N)},E=${JSON.stringify(WEB_E)},K=${JSON.stringify(KIND)};
const C=500,R=[150,330,470],by={};
N.forEach(([id,name,k,ring,a,what,link])=>{const t=(a-90)*Math.PI/180;by[id]={id,name,k,ring,what,link,t,x:C+R[ring]*Math.cos(t),y:C+R[ring]*Math.sin(t)}});
const svg=document.getElementById('web'),info=document.getElementById('info');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let sel=null;
function curve(f,t){const a=by[f],b=by[t],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;let cx=mx+(C-mx)*.3,cy=my+(C-my)*.3;
 if(a.ring===b.ring){cx=mx+(C-mx)*.18;cy=my+(C-my)*.18}
 const dx=b.x-cx,dy=b.y-cy,d=Math.hypot(dx,dy)||1,r=b.ring===0?17:14;
 return 'M'+a.x.toFixed(1)+','+a.y.toFixed(1)+' Q'+cx.toFixed(1)+','+cy.toFixed(1)+' '+(b.x-dx/d*r).toFixed(1)+','+(b.y-dy/d*r).toFixed(1)}
function label(n){const c=Math.cos(n.t),s=Math.sin(n.t),off=n.ring===0?24:20;let x=n.x+c*off,y=n.y+s*off+6;
 const an=c>.3?'start':c<-.3?'end':'middle';if(an==='middle')y+=s>0?12:-8;
 return '<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" text-anchor="'+an+'">'+esc(n.name)+'</text>'}
let h='<defs>'+['b','in','out'].map(k=>'<marker id="m-'+k+'" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,1 L10,5 L0,9z" fill="'+(k==='in'?'#ffb347':k==='out'?'#5fe0ff':'#cfe2ff')+'"/></marker>').join('')+'</defs>';
h+=R.map(r=>'<circle class="ring" cx="'+C+'" cy="'+C+'" r="'+r+'"/>').join('');
h+='<text class="rl" x="'+C+'" y="'+(C+5)+'" text-anchor="middle">DATA</text>';
h+=E.map(([f,t],i)=>'<path class="e" data-i="'+i+'" d="'+curve(f,t)+'" marker-end="url(#m-b)"/>').join('');
h+=Object.values(by).map(n=>'<g class="nd" data-id="'+n.id+'" tabindex="0" role="button" aria-label="'+esc(n.name)+'"><circle cx="'+n.x.toFixed(1)+'" cy="'+n.y.toFixed(1)+'" r="'+(n.ring===0?15:12)+'" fill="'+K[n.k][0]+'"/>'+label(n)+'</g>').join('');
svg.innerHTML=h;
function li(id,txt){return '<li><b data-go="'+id+'">'+esc(by[id].name)+'</b><span>'+esc(txt)+'</span></li>'}
function update(){
 svg.querySelectorAll('.e').forEach(p=>{const [f,t]=E[+p.dataset.i];const c=!sel?'':t===sel?'in':f===sel?'out':'fade';p.setAttribute('class','e '+c);p.setAttribute('marker-end','url(#m-'+(c==='in'||c==='out'?c:'b')+')')});
 const ins=new Set(E.filter(e=>e[1]===sel).map(e=>e[0])),outs=new Set(E.filter(e=>e[0]===sel).map(e=>e[1]));
 svg.querySelectorAll('.nd').forEach(g=>{const id=g.dataset.id;g.setAttribute('class','nd'+(!sel?'':id===sel?' sel':ins.has(id)?' in':outs.has(id)?' out':' fade'))});
 if(!sel){info.innerHTML='<h2>Tap a dot</h2><p class="muted">Everything here is stored in the public KRJFAB/krj-shop-tools repo on GitHub, plus the data it reads. Internal quote tools are private and not shown.</p><h3>Tools on this site</h3><ul>'+N.filter(x=>x[2]==='tool').map(x=>'<li><b data-go="'+x[0]+'">'+esc(x[1])+'</b></li>').join('')+'</ul>';return}
 const n=by[sel],fi=E.filter(e=>e[1]===sel),fo=E.filter(e=>e[0]===sel);
 info.innerHTML='<h2>'+esc(n.name)+'</h2>'+(n.link?'<div class="btns"><a class="btn" href="'+n.link+'">Open</a><a class="btn alt" href="'+n.link+'about.html">About</a></div>':'')+'<p>'+esc(n.what)+'</p>'
  +'<h3><i style="background:#ffb347"></i>Gets from</h3>'+(fi.length?'<ul>'+fi.map(e=>li(e[0],e[2])).join('')+'</ul>':'<p class="muted">Nothing on this site.</p>')
  +'<h3><i style="background:#5fe0ff"></i>Feeds</h3>'+(fo.length?'<ul>'+fo.map(e=>li(e[1],e[2])).join('')+'</ul>':'<p class="muted">Nothing on this site.</p>')}
function choose(id){sel=sel===id?null:id;update()}
svg.addEventListener('click',ev=>{const g=ev.target.closest('.nd');choose(g?g.dataset.id:null)});
svg.addEventListener('keydown',ev=>{const g=ev.target.closest('.nd');if(g&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();choose(g.dataset.id)}});
info.addEventListener('click',ev=>{const b=ev.target.closest('[data-go]');if(b){sel=b.dataset.go;update()}});
update();
`;
const map = `<h1>Tool web</h1>
<p class="sub"><a href="./">All tools</a> · How the tools on this site connect. Tap a dot: <b style="color:#ffb347">orange</b> = what it gets from, <b style="color:#5fe0ff">blue</b> = what it feeds.</p>
<div class="wrap">
<div class="stage"><svg id="web" viewBox="-240 0 1450 1040" role="img" aria-label="Spider web of the KRJ shop tools on this site and how they connect"></svg></div>
<aside id="info"></aside>
</div>
<div class="legend">${Object.values(KIND).map(([c, l]) => `<span><i style="background:${c}"></i>${esc(l)}</span>`).join('')}<span><i class="l" style="background:#ffb347"></i>Gets from</span><span><i class="l" style="background:#5fe0ff"></i>Feeds</span></div>
<h2>In words</h2>
<div class="flow">
<div class="col"><h3>Shared data</h3>
${n('data', 'Material K factors (Google Sheets)', 'Bend Tests tab: measured K, radius and bend deduction per material, thickness and die. Feeds Brake Calc, Privacy Panel, Floor Drain Cover, Toolbox Builder (through Brake Calc) and the KRJ Sheet Metal material list in Onshape.')}
${n('data', 'Steel + Aluminum price books (Google Sheets)', 'Category tabs plus a Quote tab per job. The Quote tab imports into the Shop Nester. Prices also feed the internal quote tools.')}
${n('data', 'KRJ Press Brake Guide', 'Shop guide to bending, with our bend deduction table. Synced weekly from Material K factors.')}
</div>
<div class="col"><h3>Tools</h3>
${TOOLS.map(t => n('tool', t.name, t.uses.join(' '), ' <a href="' + t.dir + '/about.html">About</a>')).join('\n')}
${n('tool', 'Onshape features (FeatureScript)', 'Toolboxes (basic, chest, crossover, slanted, slip tank combo, drawer box), shelf cabinet, stairs, spiral stairs, deck stairs, ladder, cone transition, square firepit, bench, cover pattern, KRJ Sheet Metal, cut list tables. Kept in Onshape, not on this site.')}
${n('priv', 'Internal quote tools', 'Kept private, not on this site.')}
</div>
<div class="col"><h3>Outputs</h3>
${n('out', 'Plasma DXFs (Cut EZG)', 'From Sign Prep, Sign Generator, Privacy Panel, Floor Drain Cover, Toolbox Builder and Onshape flat patterns. Nest them in the Shop Nester first if you want.')}
${n('out', 'Saw cut lists', 'From the Shop Nester structural tab, the Floor Drain Cover angle list and the Onshape cut list tables.')}
${n('out', 'Brake setups', 'Blank size, backgauge numbers and bend order from the Brake Calc and the Toolbox Builder drawings.')}
${n('out', 'Onshape models + drawings', 'Built from the Onshape features, with the same KRJ bend numbers.')}
</div>
</div>
<h2>Keeping everything in step</h2>
<div class="card">When shared data changes (bend tests, K factors, prices, rates) or a tool changes, every tool that uses it gets updated too, and each changed tool gets a dated line in its About page change log. The built-in copies of the K factors are checked against the live sheet every week.</div>
<footer>KRJ Custom Fabricating. Generated ${SITE_DATE} from site-gen/gen.js.</footer>
<script>${WEB_JS}</script>`;
fs.writeFileSync(path.join(OUT, 'map.html'), page('KRJ Shop Tools: Tool web', map).replace('</style>', MAP_CSS + '</style>'));
console.log('wrote', TOOLS.length, 'about pages, index.html, map.html');
