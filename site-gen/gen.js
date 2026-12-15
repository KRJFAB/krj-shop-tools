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
    dir: 'brake', name: 'Brake Calc',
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
      ['2026-12-09', 'Part shape drawn beside the charts, smaller bend markers, D=H link on the return-lip toolbox. Built-in bend tests refreshed.'],
      ['2026-12-09', 'First version on this site: blank size, deductions, backgauge, bend sequence with hit check, sketch shape, shop shapes.'],
    ],
  },
  {
    dir: 'nester', name: 'Shop Nester',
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
    dir: 'toolbox', name: 'Toolbox Builder',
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
      ['2026-12-14', 'Added to this site.'],
      ['2026-12-11', 'First version: wrap, end caps and door DXFs, 4 drawing sheets, bend sequence. Checked against Onshape: "pretty close".'],
    ],
  },
  {
    dir: 'sign', name: 'Sign Prep',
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
      ['2026-12-14', 'Updated to the current build. Same source as the new Sign Generator, with the generator box hidden here.'],
      ['2026-12-13', 'v2: Outline is a click tool, better second bridges, DXF import.'],
      ['2026-12-13', 'First version on this site.'],
    ],
  },
  {
    dir: 'sign-generator', name: 'Sign Generator',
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
      ['2026-12-14', 'First version on this site. The lease sign layout is a generic placeholder, not checked against any regulation.'],
    ],
  },
  {
    dir: 'privacy', name: 'Privacy Panel',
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
      ['2026-12-15', 'v0.2: Rotate design setting and 10 more patterns (rounded squares, octagons, crosses, herringbone, basket weave, leaves, shards, ripples, sunburst, fade squares). Its patterns are also used by the Floor Drain Cover.'],
      ['2026-12-14', 'First version (v0.1) on this site. 1/8" steel has no bend test row yet; it uses the nearest gauge.'],
    ],
  },
  {
    dir: 'drain', name: 'Floor Drain Cover',
    blurb: 'Decorative floor drain covers (flat or flanged) with the angle frame cut list, to flat DXF.',
    what: 'Give it the hole size and the angle iron that is welded inside the hole. It sizes the cover to sit on the angle, puts a design in it, and gives the flat pattern DXF, the angle cut list and a section view. An optional drain pan (one blank, folded) is there too.',
    use: [
      'Enter the hole size (heel to heel of the angle frame) and the angle leg and thickness.',
      '**Angle set**: leg down (flat leg at the cover depth) or leg up (top of the angle flush with the floor; flanged covers can be fitted to it so the top is flush).',
      'Pick the cover material and **Flat plate** or **Flanges bent down**. 3/8" and 1/2" plate are flat only (no bend test yet).',
      'Pick a design: slots, round holes, square holes, solid, or any of the privacy panel patterns. The border sets itself so no opening sits over the angle seat. Lift slots are optional.',
      'Check the Cover, Cover flat and Section views, then download the cover DXF and the cut list. Measure the first bent cover before cutting a batch.',
    ],
    uses: ['Inside radius and bend deduction from the Bend Tests tab of the **Material K factors** sheet (same copy as the Brake Calc).', 'The **Privacy Panel** pattern library.'],
    feeds: ['Flat DXFs for the plasma or the **Shop Nester**.', 'Angle frame cut list for the saw.'],
    log: [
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
const START_CSS_EXTRA = `
  .tool{background:#2a3038;border:1px solid #3a424c;border-radius:12px;margin-bottom:14px;display:flex}
  .tool:hover{border-color:#f0a43a}
  .tool a.go{flex:1;display:block;padding:18px 20px;color:inherit;text-decoration:none}
  .tool a.go b{display:block;font-size:20px;margin-bottom:4px}
  .tool a.go span{color:#a7b0ba;font-size:15px}
  .tool a.about{display:flex;align-items:center;padding:0 16px;border-left:1px solid #3a424c;color:#a7b0ba;text-decoration:none;font-size:14px}
`;
const start = `<h1>KRJ Shop Tools</h1>
<p class="sub">KRJ Custom Fabricating · <a href="map.html">How the tools connect</a></p>
${TOOLS.map(t => `<div class="tool"><a class="go" href="${t.dir}/"><b>${esc(t.name)}</b><span>${esc(t.blurb)}</span></a><a class="about" href="${t.dir}/about.html">About</a></div>`).join('\n')}
<footer>Bookmark this page or add it to the home screen. It always opens the latest version.</footer>`;
fs.writeFileSync(path.join(OUT, 'index.html'), page('KRJ Shop Tools', start).replace('</style>', START_CSS_EXTRA + '</style>').replace('max-width:760px', 'max-width:560px'));

// ---- map page ----
const MAP_CSS = `
  .flow{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin:12px 0}
  .col h3{margin:0 0 8px;font-size:14px;text-transform:uppercase;letter-spacing:.05em;color:#a7b0ba}
  .n{background:#2a3038;border:1px solid #3a424c;border-radius:10px;padding:10px 12px;margin-bottom:10px;font-size:14px}
  .n>b{display:block;font-size:15px}
  .n.data{border-left:4px solid #5aa0e6}
  .n.tool{border-left:4px solid #f0a43a}
  .n.out{border-left:4px solid #6cc28a}
  .n.priv{border-left:4px solid #8a8f96;opacity:.85}
  .n small{color:#a7b0ba}
  @media (max-width:640px){.flow{grid-template-columns:1fr}}
`;
const n = (cls, title, text, extra = '') => `<div class="n ${cls}"><b>${esc(title)}</b><small>${md(text)}${extra}</small></div>`;
const map = `<h1>How the tools connect</h1>
<p class="sub"><a href="./">All tools</a> · Data on the left feeds the tools in the middle, which make the outputs on the right.</p>
<div class="flow">
<div class="col"><h3>Shared data</h3>
${n('data', 'Material K factors (Google Sheets)', 'Bend Tests tab: measured K, radius and bend deduction per material, thickness and die. Feeds Brake Calc, Privacy Panel, Floor Drain Cover, Toolbox Builder (through Brake Calc) and the KRJ Sheet Metal material list in Onshape.')}
${n('data', 'Steel + Aluminum price books (Google Sheets)', 'Category tabs plus a Quote tab per job. The Quote tab imports into the Shop Nester. Prices also feed the internal quote tools.')}
${n('data', 'KRJ Press Brake Guide', 'Shop guide to bending, with our bend deduction table. Synced weekly from Material K factors.')}
</div>
<div class="col"><h3>Tools</h3>
${TOOLS.map(t => n('tool', t.name, t.uses.join(' '), ' <a href="' + t.dir + '/about.html">About</a>')).join('\n')}
${n('tool', 'Onshape features (FeatureScript)', 'Toolboxes (basic, chest, crossover, slanted, slip tank combo, drawer box), shelf cabinet, stairs, spiral stairs, deck stairs, ladder, KRJ Sheet Metal, cut list table. Kept in Onshape, not on this site.')}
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
<div class="card">When shared data changes (bend tests, K factors, prices, rates) or a tool changes, every tool that uses it gets updated too, and each changed tool gets a dated line in its About page change log.</div>
<footer>KRJ Custom Fabricating.</footer>`;
fs.writeFileSync(path.join(OUT, 'map.html'), page('KRJ Shop Tools: How the tools connect', map).replace('</style>', MAP_CSS + '</style>').replace('max-width:760px', 'max-width:1000px'));
console.log('wrote', TOOLS.length, 'about pages, index.html, map.html');
