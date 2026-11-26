/* Memoryscape v4 — BETWEEN GENERATIONS (Yael 26/11): "3 options for showing on the map not only whose memory is whose, but
   WHERE the memories are intergenerational — maybe a prism over the map, a button that adds another colour layer. E.g. when
   I describe my father's memory from photo 05 as my own memory, that is an intergenerational memory."

   Every memory gets the set of GENERATIONS it spans (a bitmask), from three sources:
     · whose memory it is (T2: Rashi = grandparents' generation, Iftach = parents', Yael = hers)
     · who is IN its story (EXTRA below, read from Iftach's texts: his grandfather, grandma Esther, his parents…)
     · Yael TOOK it as her own: the 10 photos she chose for her questionnaire (m01–m10) — 05 and 15 are her father's memories
   A memory that spans 2+ generations is intergenerational; 3–4 is the strongest (15: grandfather → Rashi → Iftach → Yael).

   Three ways to draw it, one per page (window.INTERGEN.mode), each with an on/off button in the legend:
     a — LAYER:   a second ink (blue) hatched over the pink where memories cross generations; denser = more generations
     b — PRISM:   those blocks split into stripes, one colour per generation present; everything else steps back
     c — THREADS: each generation's path through its places in time order; where paths share a memory, the circle gets a ring
                  per generation (a knot) */
(function(){
  const IG = window.INTERGEN = Object.assign({mode:'a', on:true}, window.INTERGEN || {});
  if(new URLSearchParams(location.search).get('gen') === '1') IG.on = true;   // ?gen=1 opens with the layer on (renders, sharing)
  const G = [   // bit, name, prism colour, thread dash
    {bit:1, name:'Great-grandparents', col:[233,185,73],  dash:'1 5'},
    {bit:2, name:'Rashi',              col:[232,116,59],  dash:'1 3'},
    {bit:4, name:'Iftach',             col:[217,70,106],  dash:'7 4'},
    {bit:8, name:'Yael',               col:[110,38,140],  dash:''},
  ];
  const BY_FAM = {gp:2, dash:4, diag:8};
  // who is in the story (Iftach's own words): m20 his father feared he'd be thrown out · m14 his parents at Dan Caesarea ·
  // m04 his grandfather's Caucasus stories, which Rashi grew up on too · m18 his father chose the trade · m01 Yael with her
  // grandmother · m12 grandma Esther · m13 his parents' wedding (1950, before he was born)
  const EXTRA = {m20:2, m14:2, m04:1|2, m18:2, m01:2, m12:1, m13:2};
  const YAEL_TOOK = new Set(['m01','m02','m03','m04','m05','m06','m07','m08','m09','m10']);
  const bits = g => (g & 1) + (g >> 1 & 1) + (g >> 2 & 1) + (g >> 3 & 1);
  IG.gen = mid => { let g = EXTRA[mid] || 0; for(const f of (T2[mid] || [])) g |= BY_FAM[f] || 0; if(YAEL_TOOK.has(mid)) g |= 8; return g; };
  IG.count = bits; IG.multi = g => bits(g) >= 2;

  const INK = [28,62,190];                                  // option a: the second ink
  const LAND = [236,236,236];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, a[2] + (b[2] - a[2])*t, a[3]];
  if(IG.mode === 'a') IG.px = (col, g, x, y, s) => {
    const k = bits(g); if(k < 2) return col;
    const sp = (k === 2 ? 7 : k === 3 ? 4.5 : 3.6)*s, lw = Math.max(1, .9*s);
    const on = ((x + y) % sp) < lw || (k === 4 && ((x - y + 1e4) % sp) < lw);
    return on ? [...INK, 0] : col; };
  if(IG.mode === 'b') IG.px = (col, g, x, y, s) => {
    const k = bits(g); if(k < 2) return mix(col, LAND, .62);          // single-generation paint steps back
    const present = G.filter(o => g & o.bit), w = 3.2*s, i = Math.floor(((x + y) % (w*k + 1e-6))/w) % k;
    return [...present[i].col, 0]; };
  if(IG.mode === 'c') IG.px = (col, g) => col;                         // c leaves the paint as it is

  // circles: a memory that spans generations gets a ring per generation beyond the first (a: blue, b: the generations'
  // colours round the circle, c: black — the knots where the threads meet)
  document.head.insertAdjacentHTML('beforeend', `<style>
    .ig-ring{position:absolute;left:50%;top:50%;border-radius:50%;pointer-events:none;transform:translate(-50%,-50%);display:none}
    body.ig-on .ig-ring{display:block}
    .mem{position:relative;z-index:1}
    .ig-legend{display:flex;flex-direction:column;gap:6px;padding-top:8px;border-top:1px solid #e6e6e6}
    .ig-legend button{all:unset;cursor:pointer;display:flex;gap:8px;align-items:center;color:#111}
    .ig-legend button i{width:26px;height:14px;border-radius:7px;background:#cfcfcf;position:relative;transition:background .2s}
    .ig-legend button i::after{content:'';position:absolute;top:2px;left:2px;width:10px;height:10px;border-radius:50%;background:#fff;transition:left .2s}
    .ig-legend button.on i{background:#111} .ig-legend button.on i::after{left:14px}
    .ig-row{display:flex;gap:10px;flex-wrap:wrap;color:#6a6a6a;font-size:12px} .ig-row span{display:flex;gap:5px;align-items:center}
  </style>`);
  const rgb = c => `rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;
  const ringBg = g => { const k = bits(g);
    if(IG.mode === 'b'){ const p = G.filter(o => g & o.bit), st = 360/p.length;
      return `conic-gradient(${p.map((o, i) => `${rgb(o.col)} ${i*st}deg ${(i + 1)*st}deg`).join(',')})`; }
    const ink = IG.mode === 'a' ? rgb(INK) : '#111', r = [];
    for(let i = 1; i < k; i++){ const a = 8 + 2.4*(i - 1); r.push(`transparent ${a}px`, `${ink} ${a}px`, `${ink} ${a + .9}px`, `transparent ${a + .9}px`); }
    return `radial-gradient(circle, transparent 6px, ${r.join(',')})`; };

  let threads = null;
  function drawThreads(){
    if(threads){ threads.remove(); threads = null; }
    if(IG.mode !== 'c' || !IG.on) return;
    const pane = map.getPane('igPane') || map.createPane('igPane'); pane.style.zIndex = 470; pane.style.pointerEvents = 'none';
    threads = L.layerGroup().addTo(map);
    for(const o of G){
      const ms = Object.keys(MEM).filter(mid => !(window.ADDR_MEM && ADDR_MEM.has(mid)) && MEM[mid].place && PLACES[MEM[mid].place] && PLACES[MEM[mid].place].ll && (IG.gen(mid) & o.bit))
        .sort((a, b) => (YEAR[a] || 0) - (YEAR[b] || 0));
      const pts = []; for(const mid of ms){ const ll = PLACES[MEM[mid].place].ll; const p = pts[pts.length - 1]; if(!p || p[0] !== ll[0] || p[1] !== ll[1]) pts.push(ll); }
      if(pts.length < 2) continue;
      // a soft arc between consecutive places (bent to the side, a little more for each generation) so the paths read as threads
      const line = [];
      for(let i = 0; i < pts.length - 1; i++){ const [a, b] = [pts[i], pts[i + 1]], dx = b[1] - a[1], dy = b[0] - a[0], bend = .16 + .05*Math.log2(o.bit);
        const c = [(a[0] + b[0])/2 + dx*bend, (a[1] + b[1])/2 - dy*bend];
        for(let t = 0; t <= 1; t += 1/24) line.push([(1-t)*(1-t)*a[0] + 2*(1-t)*t*c[0] + t*t*b[0], (1-t)*(1-t)*a[1] + 2*(1-t)*t*c[1] + t*t*b[1]]); }
      L.polyline(line, {pane:'igPane', color:'#1b1b2e', weight:o.bit === 8 ? 1.3 : 1.1, opacity:.85, dashArray:o.dash || null, lineCap:'round', interactive:false}).addTo(threads);
    }
  }
  IG.apply = () => {
    document.body.classList.toggle('ig-on', IG.on);
    for(const mk of (typeof markers !== 'undefined' ? markers : [])){ const el = mk.getElement() && mk.getElement().querySelector('.mem'); if(!el) continue;
      const g = IG.gen(mk.memId), yes = IG.multi(g) && !(window.ADDR_MEM && ADDR_MEM.has(mk.memId)); el.classList.toggle('ig', yes);
      // the ring is its own element BEHIND the circle (a ::before on the circle painted over it)
      let r = el.parentElement.querySelector(':scope > .ig-ring');
      if(yes && !r){ r = document.createElement('i'); r.className = 'ig-ring'; el.parentElement.style.position = el.parentElement.style.position || 'absolute'; el.parentElement.insertBefore(r, el); }
      if(r){ const d = 12 + 2*(3 + (bits(g) - 1)*2.4); r.style.width = r.style.height = d + 'px'; r.style.background = ringBg(g); r.style.display = yes ? '' : 'none'; } }
    drawThreads();
  };
  IG.legend = () => {
    const key = IG.mode === 'a'
      ? [2,3,4].map(k => `<span><i style="display:block;width:16px;height:10px;background:repeating-linear-gradient(-45deg, ${rgb(INK)} 0 1px, #ffd9e1 1px ${k === 2 ? 7 : k === 3 ? 4.5 : 3.6}px)"></i>${k}</span>`).join('') + '<span>generations</span>'
      : IG.mode === 'b'
      ? G.map(o => `<span><i style="display:block;width:10px;height:10px;background:${rgb(o.col)}"></i>${o.name}</span>`).join('')
      : G.map(o => `<span><svg width="22" height="6"><line x1="1" y1="3" x2="21" y2="3" stroke="#1b1b2e" stroke-width="1.3" stroke-dasharray="${o.dash}" stroke-linecap="round"/></svg>${o.name}</span>`).join('');
    const opts = [['a','Layer'],['b','Prism'],['c','Threads']].map(([m, l]) => `<a href="intergen-${m}.html" style="color:${m === IG.mode ? '#111' : '#9a9a9a'};text-decoration:none">${l}</a>`).join(' · ');
    return `<div class="ig-legend"><button data-ig class="${IG.on ? 'on' : ''}"><i></i>Intergenerational memories</button>
      ${IG.on ? `<div class="ig-row">${key}</div>` : ''}${IG.choose === false ? '' : `<div class="ig-row">${opts}</div>`}</div>`;
  };
  addEventListener('load', () => setTimeout(IG.apply, 50));   // Yael 26/11 chose A (Layer): on the atlas it is a button, off until pressed (choose:false hides the A·B·C switch)
})();
