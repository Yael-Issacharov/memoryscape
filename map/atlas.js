/* Memoryscape v4 — ATLAS style (Yael 24/11: "try another style — the exact style as this reference": an atlas spread,
   "Oil Crisis and Restructuring 1973–1992", Copenhagen–Malmö, We the Makers). What the reference is made of:
     sea      pale grey with a fine halftone dot, thin blue-grey coastline      lakes  solid lavender
     land     very light grey                                                    green  muted sage (parks, woods)
     roads    main roads yellow, rail dashed; minor streets nearly gone
     data     ONE flat saturated pink-red, crisp edges, no shading — the yellow roads run over it
     places   white numbered circles with a thin black ring, keyed in a numbered list under a big grotesque title,
              the years as a grey second line
   ROUND 2 (Yael 24/11: "different shades for the different memories + more refined, it's too coarse"): the pink becomes a
   family of shades (Rashi deep red → Iftach pink-red → Yael magenta, paler with fewer memories); every road at half its
   width (?w=), coast .6, circles 12 px, minor streets as fine pale lines inside the patches. Round 1 = atlas-v1.html.
   The pink areas are the memory blocks of blocks.js (unit 'atlas'): every block the memories reach, filled flat. One colour
   for all three people, as in the reference. */
(function(){
  // T = how much memory a block needs to turn pink (the reference has patches with land between, not one sheet)
  const C = {T:+(new URLSearchParams(location.search).get('t')) || .75, land:'#ececec', sea:'#e2e2e9', dot:'#a3a4b8', lake:'#c7c9e7', coast:'#7a80a6', sage:'#b7c5a2',
             road:'#f0cf3c', motor:'#e6bf24', rail:'#b29a3c', minor:'#f6f6f6', pink:'#ff2f5c'};
  window.ATLAS = C;
  // the map's own signs — the shared legend (blocks.js) shows them under its palette switches
  const srow = (sw, label) => `<div style="display:flex;align-items:center;gap:6px;font-size:12px">${sw.replace(/width:18px/, 'width:14px')}${label}</div>`;
  window.ATLAS_SIGNS = `<div style="display:flex;flex-wrap:wrap;gap:4px 14px">   <!-- Yael 26/11: one row (legend 30% smaller) -->
    ${srow(`<i style="display:block;width:18px;height:0;border-top:2px solid ${C.road}"></i>`, 'Main roads')}
    ${srow(`<i style="display:block;width:18px;height:0;border-top:2px dashed ${C.road};outline:1px solid ${C.rail};outline-offset:-1px"></i>`, 'Rail')}
    ${srow(`<i style="display:block;width:18px;height:10px;background:${C.sage}"></i>`, 'Parks')}
    ${srow(`<i style="display:block;width:18px;height:10px;background:radial-gradient(circle, ${C.dot} .9px, transparent 1.2px) 0 0/4px 4px, ${C.sea};outline:1px solid ${C.coast}"></i>`, 'Sea')}</div>`;
  window.STAINS_SEA = C.sea;
  // round 2 (Yael 24/11: "more refined, it's too coarse"): every kept line at a fraction of the style's width — scale the
  // OUTPUT stops of zoom curves (a zoom curve must stay the top-level expression, so it can't be wrapped in a "*")
  const thin = (v, k) => typeof v === 'number' ? v*k
    : Array.isArray(v) && (v[0] === 'interpolate' || v[0] === 'interpolate-hcl' || v[0] === 'interpolate-lab') ? v.map((x, i) => i >= 4 && i % 2 === 0 && typeof x === 'number' ? x*k : x)
    : Array.isArray(v) && v[0] === 'step' ? v.map((x, i) => (i === 2 || (i > 2 && i % 2 === 0)) && typeof x === 'number' ? x*k : x)
    : v && typeof v === 'object' && v.stops ? {...v, stops:v.stops.map(([z, w]) => [z, w*k])} : v;
  const W_K = +(new URLSearchParams(location.search).get('w')) || .5;
  window.STAINS_RESTYLE = st => {
    const out = [];
    for(const l of st.layers){ const id = l.id || '', p = l.paint = l.paint || {};
      if(l.type === 'background'){ p['background-color'] = C.land; out.push(l); continue; }
      if(id === 'water'){ p['fill-color'] = C.lake; p['fill-opacity'] = 1; delete p['fill-outline-color']; out.push(l);
        out.push({id:'water_sea', type:'fill', source:l.source, 'source-layer':l['source-layer'],
          filter:['match', ['get', 'class'], ['ocean', 'sea'], true, false], paint:{'fill-color':C.sea}});
        out.push({id:'water_edge', type:'line', source:l.source, 'source-layer':l['source-layer'], paint:{'line-color':C.coast, 'line-width':.6}});
        continue; }
      if(id === 'waterway'){ p['line-color'] = C.lake; out.push(l); continue; }
      if(id === 'park' || id === 'landcover_wood'){ p['fill-color'] = C.sage; p['fill-opacity'] = 1; delete p['fill-outline-color']; out.push(l); continue; }
      if(/^(highway_motorway_inner|highway_motorway_bridge_inner|tunnel_motorway_inner)$/.test(id)){ p['line-color'] = C.motor; if(p['line-width'] != null) p['line-width'] = thin(p['line-width'], W_K); out.push(l); continue; }
      if(id === 'highway_major_inner'){ p['line-color'] = C.road; if(p['line-width'] != null) p['line-width'] = thin(p['line-width'], W_K); out.push(l); continue; }
      if(id === 'railway'){ p['line-color'] = C.rail; if(p['line-width'] != null) p['line-width'] = thin(p['line-width'], W_K); out.push(l); continue; }
      if(id === 'railway_dashline'){ p['line-color'] = C.road; if(p['line-width'] != null) p['line-width'] = thin(p['line-width'], W_K); out.push(l); continue; }
      if(id === 'highway_minor'){ p['line-color'] = C.minor; if(p['line-width'] != null) p['line-width'] = thin(p['line-width'], W_K); out.push(l); continue; }
      if(l.type === 'fill') p['fill-opacity'] = 0; else if(l.type === 'line') p['line-opacity'] = 0;
      out.push(l);
    }
    st.layers = out;
  };
  // the halftone sea: a tiny two-dot tile as the sea's fill-pattern
  const dots = () => { const n = 12, cv = document.createElement('canvas'); cv.width = cv.height = n; const x = cv.getContext('2d');
    x.fillStyle = C.sea; x.fillRect(0, 0, n, n); x.fillStyle = C.dot;
    for(const [a, b] of [[3,3],[9,9]]){ x.beginPath(); x.arc(a, b, 1.5, 0, 6.2832); x.fill(); }
    return {width:n, height:n, data:new Uint8Array(x.getImageData(0, 0, n, n).data.buffer)}; };
  const seaPattern = () => { const gl = window.STAINS_GL; if(!gl) return setTimeout(seaPattern, 100);
    const go = () => { try{ if(!gl.hasImage('atlas-dots')) gl.addImage('atlas-dots', dots()); gl.setPaintProperty('water_sea', 'fill-pattern', 'atlas-dots'); }catch(e){} };
    // the one-time 'load' event may already have fired — go as soon as the STYLE is in, and retry until the pattern sticks
    const tryGo = () => { if(gl.isStyleLoaded()){ go(); if(gl.getPaintProperty('water_sea', 'fill-pattern')) return; } setTimeout(tryGo, 150); }; tryGo(); };

  document.head.insertAdjacentHTML('beforeend', `<style>
    .v4-title h1{font-size:26px;line-height:1.3;letter-spacing:-.025em;font-weight:500}
    .v4-title h1 .yr{color:#8c8c8c;display:inline-block;margin-top:4.5px}   /* Yael 26/11: title → years gap +50% (≈9 → 13.5 px) */
    .v4-title h1 .nb{white-space:nowrap}   /* line height 1.08 → 1.3 (Yael 26/11) */
    /* Yael 26/11: the Map · About links move INTO the title card, above the title, 25% smaller (15 → 11.25 px; gap 22 → 16.5) */
    .v4-title .v4-nav{position:static!important;width:auto!important;height:auto!important;padding:0!important;margin:0 0 14px;background:none!important;
      box-shadow:none!important;display:flex;gap:16.5px;font-size:12.375px!important;letter-spacing:-.01em;text-transform:uppercase!important}   /* Yael 26/11: all caps, +10% (11.25 → 12.375) */
    body:not(.nav-in-title) .v4-nav{visibility:hidden}   /* no flash at the old top-right spot before it moves */   /* Yael 26/11: the title breaks before "of" or not at all — never a lone word */
  </style>`);

  // the atlas shades (same numbers as SETS.atlas in blocks.js): who across, how much up
  const hx = h => [1,3,5].map(i => parseInt(h.slice(i, i + 2), 16)), mx = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v)*t));
  const WHO = ['#b8122e','#ff2f5c','#d81b7e'].map(hx), PALE = hx('#ffd9e1'), DEP = [.38, .6, .8, 1];
  const shade = (p, k) => `rgb(${mx(PALE, p <= 1 ? mx(WHO[0], WHO[1], p) : mx(WHO[1], WHO[2], p - 1), DEP[k])})`;
  addEventListener('load', () => {
    seaPattern();
    // title + years, as in the reference (the numbered circles + key: numbered.js)
    const yrs = Object.keys(MEM).map(k => +(typeof YEAR !== 'undefined' && YEAR[k])).filter(Boolean);
    const t = document.querySelector('.v4-title');
    { const nav = document.querySelector('.v4-nav'); if(t && nav) t.prepend(nav); document.body.classList.add('nav-in-title'); }
    if(t){ t.querySelector('h1').innerHTML = `Intergenerational map <span class="nb">of Tel-Aviv</span><br><span class="yr">${Math.min(...yrs)}–${Math.max(...yrs)}</span>`;
}
  });
})();
