/* Memoryscape v4 — MAP-FOLLOWING STAINS (Yael 24/11, refs: a bivariate square legend · Amsterdam building straightness ·
   Boston "most-drawn neighbourhoods" · NE climate grids · Santiago fiscal appraisal · Yosemite geology):
     "instead of 3 separate palettes, 1 joint palette like this; the nature of the stains consistent with the map — following
      the lines of the map". Five ways the paint follows the map (window.BLOCKS.unit, one page each):
       ROUND 2: every unit takes its colour per city block, so every colour edge is a map line (round 1 frozen: blocks-v1.js)
       buildings  — every building footprint, coloured by its block (Amsterdam)
       blocks     — every city block between streets is one flat colour (Santiago)
       districts  — bigger areas cut only by main roads, rail and water, translucent (Boston)
       grid       — stepped square cells on the land, main roads drawn through in white (NE climate maps)
       geology    — colour classes change inside blocks, every street threads through, fine outlines (Yosemite)
     Three joint palettes (Yael's answer: try 1, 2 and one that crosses the 3 as individuals), switchable in the legend:
       who   — across: whose memory, Rashi → Iftach → Yael on one generational scale; up: how much (pale → deep)
       iy    — the reference square itself: Iftach (teal) × Yael (pink), both = blue; Rashi as a fine hatch
       three — each person a colour and every combination its own colour, deeper with more memories
   ROUND 3 (Yael 24/11: "either blocks or grid — refine both: too low res, the white lines between the parts too dominant
   (in the refs they are barely visible), a dark grey sea, this framing as default, squares black only, try these palettes"):
   thin street gaps tinted from the paint (lighter, not white) · grid = ~28 m cells with per-cell shade variation (Manhattan) ·
   sea #6b6e72 · black squares · opening view = Yael's screenshot proportions · colour sets teal / manhattan / heat ×
   modes who / iy / three. Round 2 frozen as blocks-v2.js.
   Values: each memory (HEAT.w × fade, so the timeline works) is a soft field (σ ≈ 600 m) for its person(s); a unit takes the
   mean field over its own pixels. Geometry comes from the synced MapLibre map in stains.js (STAINS_GL). */
(function(){
  const CFG = window.BLOCKS || {unit:'blocks'}, q = new URLSearchParams(location.search);
  const UNIT = CFG.unit;
  const AREA = q.get('area') || CFG.area || 'hood';             // round 4: real neighbourhoods ('field' = the old blur)
  let PAL = CFG.unit === 'atlas' ? 'iy' : (q.get('pal') || 'who');   // Yael 26/11: on the atlas Iftach × Yael is the ONLY option (round 8 frozen: blocks-v8.js)   // Yael 24/11 chose: atlas · Iftach × Yael · Atlas colours
  const hex = h => [1,3,5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v)*t);
  const TH = .08;
  const lvl = t => t < TH ? -1 : (1 - Math.exp(-t*1.1)) < .3 ? 0 : (1 - Math.exp(-t*1.1)) < .55 ? 1 : (1 - Math.exp(-t*1.1)) < .78 ? 2 : 3;
  const DEPTH = [.38, .6, .8, 1];
  // colour sets (Yael 24/11): teal = round 2 · manhattan = the two building maps (floors red → year magenta/purple) ·
  // heat = the blurred field (coral · periwinkle · violet)
  const SETS = {
    teal:      {label:'Teal',      grey:'#e4e4e4', hatch:'#2f5c50', who:['#3fa79a','#5a7cc2','#c75bbf'],
                iy:['#dcdcdc','#5ab4ac','#c86fc9','#4b5f9f'], three:{1:'#3fa79a',2:'#5a7cc2',4:'#c75bbf',3:'#4f93b4',5:'#9a86b4',6:'#8a5cc8',7:'#3c3f86'}},
    manhattan: {label:'Manhattan', grey:'#fbe6df', hatch:'#7a0f1f', who:['#d7301f','#dd3497','#7a0177'],
                iy:['#f7e3dd','#ef6548','#dd3497','#7a0177'], three:{1:'#d7301f',2:'#f06aa6',4:'#8a0f8f',3:'#c2185b',5:'#9e1a4f',6:'#ae017e',7:'#49006a'}},
    heat:      {label:'Heat',      grey:'#ece9f6', hatch:'#3b2a7a', who:['#f26b4a','#7b7fe0','#8b3fe6'],
                iy:['#ece8f6','#f26b4a','#7b7fe0','#7c3fdb'], three:{1:'#f26b4a',2:'#7b7fe0',4:'#8b3fe6',3:'#d06a8f',5:'#c04fa8',6:'#6a4fe0',7:'#4b2a9e'}},
    // atlas round 2 (Yael 24/11: "different shades for the different memories"): the reference's pink-red as a family —
    // Rashi deep red, Iftach the reference's pink-red, Yael magenta; paler pink where there are fewer memories
    atlas:     {label:'Atlas',     grey:'#ffd9e1', hatch:'#7a0f1f', who:['#b8122e','#ff2f5c','#d81b7e'],
                // Yael 24/11: the square "behaves"; then the coral/plum try "doesn't look good" → pinks again, Iftach pink-red and
                // Yael magenta at the SAME lightness; then (Yael 24/11) both run light → dark and BOTH at peak = the most saturated (#a8005f)
                iy:['#fbe4e9','#d9466a','#b8458f','#a8005f'], three:{1:'#b8122e',2:'#ff2f5c',4:'#d81b7e',3:'#e0203f',5:'#a8124f',6:'#ee2a72',7:'#7d0b3a'}},
    // Yael 24/11 (the US drought map: "this stain style but on these colours"): one sequence pale cream-yellow → orange →
    // red → magenta → purple; faded areas read yellow-orange, the strongest points purple
    drought:   {label:'Drought',   grey:'#fde6ad', hatch:'#5a1078', who:['#f26a1f','#e0262e','#9b1fc2'],
                iy:['#fde6ad','#f26a1f','#c2187a','#7f17b8'], three:{1:'#f26a1f',2:'#e0262e',4:'#9b1fc2',3:'#ea4524',5:'#c2187a',6:'#b01e8a',7:'#7a0fa8'}},
  };
  let SET = CFG.unit === 'atlas' ? 'atlas' : (SETS[q.get('col')] ? q.get('col') : 'manhattan');   // Yael 26/11: keep only the Atlas colours — the colour-set row is gone (round 7 frozen: blocks-v7.js)   // drought = an option only (Yael: "this version's colours")
  let GREY, WHO, IY, T3, HATCH;
  const useSet = () => { const S = SETS[SET]; GREY = hex(S.grey); HATCH = hex(S.hatch); WHO = S.who.map(hex);
    IY = {c00:hex(S.iy[0]), c10:hex(S.iy[1]), c01:hex(S.iy[2]), c11:hex(S.iy[3])}; T3 = {}; for(const k in S.three) T3[k] = hex(S.three[k]); };
  useSet();
  const NAMES = {1:'Rashi', 2:'Iftach', 4:'Yael', 3:'Rashi + Iftach', 5:'Rashi + Yael', 6:'Iftach + Yael', 7:'all three'};
  // w = [Rashi, Iftach, Yael] → [r,g,b,hatch] or null
  const PALS = {
    who(w){ const t = w[0] + w[1] + w[2], k = lvl(t); if(k < 0) return null;
      const pos = Math.round((w[1] + 2*w[2])/t*2)/2, hue = pos <= 1 ? mix(WHO[0], WHO[1], pos) : mix(WHO[1], WHO[2], pos - 1);
      return [...mix(GREY, hue, DEPTH[k]), 0]; },
    iy(w){ const x = Math.max(0, lvl(w[1]) + 1), y = Math.max(0, lvl(w[2]) + 1), r = lvl(w[0]) >= 0;
      if(!x && !y && !r) return null;
      const a = mix(IY.c00, IY.c10, x/4), b = mix(IY.c01, IY.c11, x/4);
      return [...mix(a, b, y/4), r ? 1 : 0]; },
    three(w){ const bits = (w[0] > TH*.8 ? 1 : 0) | (w[1] > TH*.8 ? 2 : 0) | (w[2] > TH*.8 ? 4 : 0); if(!bits) return null;
      const k = Math.max(0, lvl(w[0] + w[1] + w[2])); return [...mix(GREY, T3[bits], DEPTH[k]), 0]; },
  };

  // ── the field: per person, on a coarse grid (C css px) ──
  const FAM = {gp:0, dash:1, diag:2}, C = 4;
  function field(m, size){
    const gw = Math.ceil(size.x/C) + 1, gh = Math.ceil(size.y/C) + 1, F = [0,1,2].map(() => new Float32Array(gw*gh));
    const mpp = 40075016.686/Math.pow(2, m.getZoom() + 8)*Math.cos(m.getCenter().lat*Math.PI/180);
    const sig = 600/mpp, i2 = 1/(2*sig*sig), R = 3*sig;
    for(const mid in MEM){
      const mm = MEM[mid]; if(!mm.place || !PLACES[mm.place]) continue;
      const w = (HEAT.w[mid] || 0)*fade(mid); if(w < .004) continue;
      const p = m.latLngToContainerPoint(PLACES[mm.place].ll);
      const x0 = Math.max(0, Math.floor((p.x - R)/C)), x1 = Math.min(gw - 1, Math.ceil((p.x + R)/C));
      const y0 = Math.max(0, Math.floor((p.y - R)/C)), y1 = Math.min(gh - 1, Math.ceil((p.y + R)/C));
      for(const fam of (T2[mid] || [])){ const f = F[FAM[fam] ?? 1];
        for(let gy = y0; gy <= y1; gy++) for(let gx = x0; gx <= x1; gx++){ const dx = gx*C - p.x, dy = gy*C - p.y; f[gy*gw + gx] += w*Math.exp(-(dx*dx + dy*dy)*i2); } }
    }
    return {F, gw, at(x, y){ const gx = Math.round(x/C), gy = Math.round(y/C); if(gx < 0 || gy < 0 || gx >= gw || gy >= gh) return [0,0,0];   // off-grid → no paint (was NaN → black)
      const i = gy*gw + gx; return [F[0][i], F[1][i], F[2][i]]; }};
  }

  // ── map geometry from the synced MapLibre map, in Leaflet container px ──
  const ROADS = {
    all:   /^(highway_(minor|major_inner|major_casing|motorway_inner|motorway_casing|motorway_bridge_inner|path)|tunnel_motorway_inner|railway$)/,
    major: /^(highway_(major_inner|motorway_inner|motorway_bridge_inner)|tunnel_motorway_inner|railway$)/,
    none:  /^$/,
  };
  const width = l => /motorway/.test(l) ? 1.8 : /major/.test(l) ? 1.2 : /railway/.test(l) ? 1 : /path/.test(l) ? .5 : .7;   // round 3: thinner (gaps were too dominant)
  function feats(gl, re){ try{ return gl.queryRenderedFeatures().filter(f => re.test(f.layer.id)); }catch(e){ return []; } }
  function trace(ctx, g, geom, s){
    const P = c => { const p = g.project(c), F = g.getContainer().offsetWidth/map.getSize().x; return [p.x/F*s, p.y/F*s]; };
    const line = cs => cs.forEach((c, i) => { const [x, y] = P(c); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    const t = geom.type, c = geom.coordinates;
    if(t === 'LineString') line(c); else if(t === 'MultiLineString') c.forEach(line);
    else if(t === 'Polygon') c.forEach(r => { line(r); ctx.closePath(); }); else if(t === 'MultiPolygon') c.forEach(p => p.forEach(r => { line(r); ctx.closePath(); }));
  }
  // barrier mask: 1 where the map draws a road / water at this scale
  function barrier(gl, W, H, s, which){
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d', {willReadFrequently:true});
    x.fillStyle = x.strokeStyle = '#000'; x.lineCap = x.lineJoin = 'round';
    for(const f of feats(gl, /^(water|water_sea|waterway)$/)){ x.beginPath(); trace(x, gl, f.geometry, s); f.layer.id === 'water' ? x.fill('evenodd') : (x.lineWidth = 1.5*s, x.stroke()); }
    for(const f of feats(gl, ROADS[which])){ x.beginPath(); x.lineWidth = Math.max(1, width(f.layer.id)*s*(which === 'major' ? 1.5 : 1)); trace(x, gl, f.geometry, s); x.stroke(); }
    const d = x.getImageData(0, 0, W, H).data, b = new Uint8Array(W*H); for(let i = 0; i < W*H; i++) b[i] = d[i*4 + 3] > 90 ? 1 : 0;
    // water on its own mask (b = 2) — the faint street gaps must never paint over the sea or a river
    const cw = document.createElement('canvas'); cw.width = W; cw.height = H; const y = cw.getContext('2d', {willReadFrequently:true}); y.fillStyle = y.strokeStyle = '#000';
    for(const f of feats(gl, /^(water|water_sea|waterway)$/)){ y.beginPath(); trace(y, gl, f.geometry, s); f.layer.id === 'water' ? y.fill('evenodd') : (y.lineWidth = 1.5*s, y.stroke()); }
    const dw = y.getImageData(0, 0, W, H).data; for(let i = 0; i < W*H; i++) if(dw[i*4 + 3] > 90) b[i] = 2;
    return b;
  }
  function components(b, W, H){
    const lab = new Int32Array(W*H).fill(-1), st = new Int32Array(W*H); let n = 0;
    for(let i = 0; i < W*H; i++){ if(b[i] || lab[i] >= 0) continue;
      let sp = 0; st[sp++] = i; lab[i] = n;
      while(sp){ const j = st[--sp], x = j % W;
        if(x > 0 && !b[j-1] && lab[j-1] < 0){ lab[j-1] = n; st[sp++] = j-1; }
        if(x < W-1 && !b[j+1] && lab[j+1] < 0){ lab[j+1] = n; st[sp++] = j+1; }
        if(j >= W && !b[j-W] && lab[j-W] < 0){ lab[j-W] = n; st[sp++] = j-W; }
        if(j < W*(H-1) && !b[j+W] && lab[j+W] < 0){ lab[j+W] = n; st[sp++] = j+W; } }
      n++; }
    return {lab, n};
  }

  // ── paint ──
  let cv, raf = 0;
  function paint(){
    raf = 0; const gl = window.STAINS_GL; if(!gl || !cv) return;
    const m = map, size = m.getSize(), s = Math.min(2, devicePixelRatio || 1), W = Math.round(size.x*s), H = Math.round(size.y*s);
    L.DomUtil.setPosition(cv, m.containerPointToLayerPoint([0,0]));
    if(cv.width !== W || cv.height !== H){ cv.width = W; cv.height = H; cv.style.width = size.x + 'px'; cv.style.height = size.y + 'px'; }
    const c = cv.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.clearRect(0, 0, W, H);
    const fl = field(m, size), pal = PALS[PAL];
    const img = c.createImageData(W, H), od = img.data;
    const put = (i, col, x, y, a = 255) => { let r = col[0], g = col[1], bb = col[2];
      if(col[3] && ((x + y) % Math.round(6*s)) < Math.max(1, Math.round(s))){ r = HATCH[0]; g = HATCH[1]; bb = HATCH[2]; }
      od[i*4] = r; od[i*4+1] = g; od[i*4+2] = bb; od[i*4+3] = a; };

    // ROUND 2 (Yael 24/11: "only blocks + districts are cut by the actual map lines — make the others with borders from the
    // map too, not random blobs"): EVERY unit first decides colour per city BLOCK (the regions between the map's roads,
    // rail and water; districts = main roads only), so every edge of colour is a map line; then each unit draws its own
    // texture inside that.
    const which = UNIT === 'districts' ? 'major' : 'all';
    const b = barrier(gl, W, H, s, which);
    const {lab, n} = components(b, W, H), sum = new Float32Array(n*3), cnt = new Uint32Array(n);
    const step = Math.max(1, Math.round(s));
    for(let y = 0; y < H; y += step) for(let x = 0; x < W; x += step){ const i = y*W + x, l = lab[i]; if(l < 0) continue;
      const v = fl.at(x/s, y/s); sum[l*3] += v[0]; sum[l*3+1] += v[1]; sum[l*3+2] += v[2]; cnt[l]++; }
    const big = W*H*.2/(step*step), RC = new Array(n), MIX = new Uint8Array(n);
    for(let l = 0; l < n; l++){ if(!cnt[l] || cnt[l] > big){ RC[l] = null; continue; }
      const w = [sum[l*3]/cnt[l], sum[l*3+1]/cnt[l], sum[l*3+2]/cnt[l]]; RC[l] = pal(w);
      MIX[l] = (w[0] > TH ? 1 : 0) + (w[1] > TH ? 1 : 0) + (w[2] > TH ? 1 : 0) > 1 ? 1 : 0; }
    const labAt = (x, y) => { x = Math.round(x); y = Math.round(y); if(x < 0 || y < 0 || x >= W || y >= H) return -1;
      for(const [dx, dy] of [[0,0],[2,0],[-2,0],[0,2],[0,-2]]){ const xx = x + dx, yy = y + dy; if(xx >= 0 && yy >= 0 && xx < W && yy < H && lab[yy*W + xx] >= 0) return lab[yy*W + xx]; }
      return -1; };
    const colAt = (l, x, y) => { const b0 = GB[l]; if(!b0 || !DG) return RC[l];
      const C4 = 4*s, d = DG[Math.round(y/C4)*DGW + Math.round(x/C4)], t = Math.min(1, Math.max(0, d/GR[l])), f = GP[l] - (GP[l] - GF[l])*t*t*(3 - 2*t);
      return [GREY[0] + (b0[0] - GREY[0])*f, GREY[1] + (b0[1] - GREY[1])*f, GREY[2] + (b0[2] - GREY[2])*f, b0[3]]; };

    // ROUND 4 (Yael 24/11: "the way the areas are marked is random" → chose "neighbourhood + its own block darker"):
    // instead of a distance blur, each memory marks REAL areas — its municipal neighbourhood (hoods.js; outside Tel Aviv its
    // town) in a PALE shade, deeper with more memories there, and the exact block its place stands on in the FULL shade.
    // A block belongs to a neighbourhood when ≥ half of it lies inside. ?area=field brings back the blur.
    const IG = window.INTERGEN || null, GM = new Uint8Array(n);       // Yael 26/11: generations per block (intergen-a|b|c pages)
    const DEP = new Float32Array(n).fill(.5);                        // depth 0–1 per block (the dots' size)
    const GB = new Array(n), GF = new Float32Array(n), GP = new Float32Array(n), GR = new Float32Array(n), OWNB = new Uint8Array(n); let DG = null, DGW = 0;   // round 4e: per-pixel gradient inside neighbourhoods
    if(AREA === 'hood'){
      const HAS_HOODS = typeof HOODS !== 'undefined' && typeof HOOD_OF !== 'undefined';
      // round 4c (Yael 24/11: "the city is the city … town = the entire city, also Tel Aviv" → 3 steps):
      //   tier 1 = the WHOLE CITY the memory is in (Tel Aviv–Yafo = all 71 neighbourhoods together; Ramat Gan, Givatayim… =
      //            their town outline) — palest;
      //   tier 2 = its Tel Aviv NEIGHBOURHOOD — the round-4 shade;
      //   tier 3 = its own BLOCK — full shade (below).
      const units = {}, own = [];
      const TLV = HAS_HOODS ? Object.values(HOODS) : [];
      for(const mid in MEM){ const mm = MEM[mid]; if(!mm.place || !PLACES[mm.place]) continue;
        const w = (HEAT.w[mid] || 0)*fade(mid); if(w < .004) continue;
        const ww = [0,0,0]; for(const f of (T2[mid] || [])) ww[FAM[f] ?? 1] += w;
        const gm = IG ? IG.gen(mid) : 0;
        const add = (key, feats, tier) => { const U = units[key] || (units[key] = {feats, tier, w:[0,0,0], k:0, g:0}); U.k++; U.g |= gm; for(let j = 0; j < 3; j++) U.w[j] += ww[j]; };
        const hood = HAS_HOODS && HOOD_OF[mm.place];
        if(hood && HOODS[hood]){ add('h:' + hood, [HOODS[hood]], 2); add('city:tlv', TLV, 1); }
        else { const a = PLACES[mm.place].area; if(AREA_OF[a]) add('city:' + a, [AREA_OF[a]], 1); }
        const pt = m.latLngToContainerPoint(PLACES[mm.place].ll); own.push({x:pt.x*s, y:pt.y*s, w:ww, g:gm});
      }
      const st = Math.max(1, Math.round(s)), tot = new Uint32Array(n);
      const cxs = new Float32Array(n), cys = new Float32Array(n);
      for(let y = 0; y < H; y += st) for(let x = 0; x < W; x += st){ const l = lab[y*W + x]; if(l >= 0){ tot[l]++; cxs[l] += x; cys[l] += y; } }
      const GMH = new Uint8Array(n), V = [null, new Float32Array(n*3), new Float32Array(n*3)], K = [null, new Float32Array(n), new Float32Array(n)], TIER = new Uint8Array(n), INTLV = new Uint8Array(n);
      const hc = document.createElement('canvas'); hc.width = W; hc.height = H; const hx = hc.getContext('2d', {willReadFrequently:true});
      for(const key in units){ const U = units[key];
        hx.setTransform(1,0,0,1,0,0); hx.clearRect(0, 0, W, H); hx.setTransform(s,0,0,s,0,0); hx.beginPath();
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for(const feat of U.feats) for(const ring of areaRings(m, feat)){ ring.forEach((p, k) => { k ? hx.lineTo(p.x, p.y) : hx.moveTo(p.x, p.y); x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }); hx.closePath(); }
        hx.fillStyle = '#000'; hx.fill('nonzero'); hx.setTransform(1,0,0,1,0,0);
        const bx0 = Math.max(0, Math.floor(x0*s)), by0 = Math.max(0, Math.floor(y0*s)), bx1 = Math.min(W, Math.ceil(x1*s)), by1 = Math.min(H, Math.ceil(y1*s));
        if(bx1 <= bx0 || by1 <= by0) continue;
        const d = hx.getImageData(bx0, by0, bx1 - bx0, by1 - by0).data, bw = bx1 - bx0, hit = new Map();
        for(let y = by0; y < by1; y += st) for(let x = bx0; x < bx1; x += st){ if(d[((y - by0)*bw + (x - bx0))*4 + 3] < 128) continue;
          const l = lab[y*W + x]; if(l >= 0) hit.set(l, (hit.get(l) || 0) + 1); }
        for(const [l, h] of hit) if(h >= tot[l]*.5){ if(key === 'city:tlv') INTLV[l] = 1; else GMH[l] |= U.g; TIER[l] = Math.max(TIER[l], U.tier); K[U.tier][l] += U.k; for(let j = 0; j < 3; j++) V[U.tier][l*3+j] += U.w[j]; }
      }
      const full = w => { const t = w[0] + w[1] + w[2]; return t > 0 ? pal(w.map(v => v/t*5)) : null; };   // the person mix at full depth
      const mppS = 40075016.686/Math.pow(2, m.getZoom() + 8)*Math.cos(m.getCenter().lat*Math.PI/180)/s;  // metres per device px
      const nearest = (x, y) => { let b = 1e12; for(const o of own){ const dx = o.x - x, dy = o.y - y, d = dx*dx + dy*dy; if(d < b) b = d; } return Math.sqrt(b)*mppS; };
      { const C4 = 4*s; DGW = Math.ceil(W/C4) + 1; const gh = Math.ceil(H/C4) + 1; DG = new Float32Array(DGW*gh);
        for(let gy = 0; gy < gh; gy++) for(let gx = 0; gx < DGW; gx++) DG[gy*DGW + gx] = nearest(gx*C4, gy*C4); }
      for(let l = 0; l < n; l++){ RC[l] = null; MIX[l] = 0; const T = TIER[l];
        if(!T || tot[l] > W*H*.2/(st*st)) continue;
        const w = [V[T][l*3], V[T][l*3+1], V[T][l*3+2]], col = full(w); if(!col) continue;
        // round 4d (Yael 24/11: "it still needs a more gradual transition, not a small dot on a big area"): each block's depth
        // falls off with its distance from the nearest memory — full at the memory's block, the neighbourhood fading to
        // .40 at ~900 m (a little deeper with more memories in it), the city .10 → .55 within ~800 m of a memory. Still flat per block.
        const dm = nearest(cxs[l]/tot[l], cys[l]/tot[l]), sm = t => t <= 0 ? 0 : t >= 1 ? 1 : t*t*(3 - 2*t);
        // round 4e (Yael 24/11: "the gradient is odd — not continuous with the neighbourhood, broken into pieces; keep the
        // neighbourhood's shape AND make it gradual"): inside a neighbourhood the shade is no longer per block but a smooth
        // PER-PIXEL fall-off from the nearest memory (colAt below), clipped by the neighbourhood's own blocks → the outline
        // stays, the inside flows. Edge never below .45; a Tel Aviv city halo never above .32, so the shape always reads.
        const fmin = Math.min(.6, .45 + .05*(K[2][l] - 1));
        // round 4f (Yael 24/11: the per-pixel soft fade "doesn't look good" → flat per block again, but in RINGS): each block
        // takes one of three distance bands from the nearest memory (<300 m, <650 m, beyond) → a clean stepped fade, no
        // random jumps between neighbouring blocks. (The per-pixel colAt path stays in the code, unused: GB is not set.)
        // round 4g (Yael 24/11: "the way the degradation was 2 versions before was better") → back to round 4d's per-block
        // smooth fall-off (the version she picked); the ring bands (4f) and the per-pixel fade (4e) are retired
        const f = T === 2 ? 1 - (1 - Math.min(.55, .4 + .05*(K[2][l] - 1)))*sm(dm/900) : .1 + .45*(1 - sm(dm/800));
        RC[l] = [...mix(GREY, col, f), col[3]]; DEP[l] = f;
        // generations: the whole neighbourhood; outside Tel Aviv only the town's blocks within 800 m of a memory that spans generations
        if(IG) GM[l] = T === 2 ? GMH[l] : INTLV[l] ? 0 : (() => { let bd = 1e12; for(const o of own){ if(!IG.multi(o.g)) continue; const dx = o.x - cxs[l]/tot[l], dy = o.y - cys[l]/tot[l]; bd = Math.min(bd, dx*dx + dy*dy); } return Math.sqrt(bd)*mppS < 800 ? GMH[l] : 0; })();
        if(false) GB[l] = col;
        if(T === 2){ GP[l] = 1; GF[l] = fmin; GR[l] = 900; }
        else if(INTLV[l]){ GP[l] = .32; GF[l] = .1; GR[l] = 700; }
        else { GP[l] = .55; GF[l] = .1; GR[l] = 800; }
        MIX[l] = (w[0] > 0 ? 1 : 0) + (w[1] > 0 ? 1 : 0) + (w[2] > 0 ? 1 : 0) > 1 ? 1 : 0; }
      const OW = new Map();
      for(const o of own){ const l = labAt(o.x, o.y); if(l < 0) continue; GM[l] |= o.g; const a = OW.get(l) || [0,0,0]; for(let j = 0; j < 3; j++) a[j] += o.w[j]; OW.set(l, a); }
      for(const [l, w] of OW){ const col = full(w); if(col){ RC[l] = col; DEP[l] = 1; OWNB[l] = 1; } }
    }

    if(UNIT === 'buildings'){
      // every building takes its BLOCK's colour (Amsterdam's footprints, but the colour changes only across streets)
      const polys = [];
      for(const f of feats(gl, /^building$/)){ const g0 = f.geometry;
        if(g0.type === 'Polygon') polys.push(g0.coordinates); else if(g0.type === 'MultiPolygon') g0.coordinates.forEach(p => polys.push(p)); }
      const FF = gl.getContainer().offsetWidth/size.x;
      for(const poly of polys){
        const r = poly[0]; let sx = 0, sy = 0; for(const pt of r){ const p = gl.project(pt); sx += p.x/FF; sy += p.y/FF; }
        const l = labAt(sx/r.length*s, sy/r.length*s); if(l < 0 || !RC[l]) continue; const col = RC[l];
        c.beginPath(); trace(c, gl, {type:'Polygon', coordinates:poly}, s);
        c.fillStyle = `rgb(${col[0]|0},${col[1]|0},${col[2]|0})`; c.fill('evenodd');
        if(col[3]){ c.save(); c.clip('evenodd'); c.strokeStyle = `rgb(${HATCH})`; c.lineWidth = s*.8; c.beginPath();
          for(let k = -H; k < W; k += 6*s){ c.moveTo(k, 0); c.lineTo(k + H, H); } c.stroke(); c.restore(); }
      }
      return;
    }
    // faint street gaps (round 3): a road pixel between painted parts takes the paint beside it, lifted toward white —
    // in the references the streets are barely visible, not white bands. Water (b = 2) is never touched.
    const LIFT = UNIT === 'atlas' ? .55 : .42;
    const gaps = () => {
      const out = new Uint8ClampedArray(od);
      for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ const i = y*W + x; if(b[i] !== 1) continue;
        let r = 0, g = 0, bb = 0, k = 0;
        for(let d = 1; d <= 4*s && k < 2; d++) for(const j of [i - d, i + d, i - d*W, i + d*W]){
          if(j < 0 || j >= W*H || !od[j*4 + 3] || b[j]) continue; r += od[j*4]; g += od[j*4+1]; bb += od[j*4+2]; k++; }
        if(k < 2) continue;                                       // only between paint, never as a halo round its edge
        out[i*4] = r/k + (255 - r/k)*LIFT; out[i*4+1] = g/k + (255 - g/k)*LIFT; out[i*4+2] = bb/k + (255 - bb/k)*LIFT; out[i*4+3] = 255; }
      od.set(out);
    };
    if(UNIT === 'hexdots'){
      // Yael 24/11 (the US drought map: "this version's colours, but the stain style like the reference"): a dense hexagonal
      // grid of round dots pinned to the map; each dot takes the colour of the block under it (the gradual city →
      // neighbourhood → block shades) and its SIZE grows with that depth — the reference's colour × size. No dots on water.
      const mpp = 40075016.686/Math.pow(2, m.getZoom() + 8)*Math.cos(m.getCenter().lat*Math.PI/180);
      const g = Math.max(5, Math.min(14, 55/mpp))*s, rh = g*.866;
      const o = m.containerPointToLayerPoint([0,0]).add(m.getPixelOrigin()).multiplyBy(s);
      const r0 = Math.floor(o.y/rh);
      c.setTransform(1,0,0,1,0,0);
      for(let r = r0; r*rh - o.y < H + g; r++){ const cy = r*rh - o.y, off = (r & 1) ? g/2 : 0;
        for(let k = Math.floor((o.x - off)/g); k*g + off - o.x < W + g; k++){ const cx = k*g + off - o.x;
          if(cx < 0 || cy < 0 || cx >= W || cy >= H) continue;
          if(b[(cy|0)*W + (cx|0)] === 2) continue;
          const l = labAt(cx, cy); if(l < 0 || !RC[l]) continue; const col = RC[l];
          const rad = g*.5*(.38 + .6*Math.min(1, DEP[l]));
          c.fillStyle = `rgb(${col[0]|0},${col[1]|0},${col[2]|0})`; c.beginPath(); c.arc(cx, cy, rad, 0, 6.2832); c.fill(); } }
      return;
    }
    if(UNIT === 'atlas'){
      // atlas.js: every block the memories reach, ONE flat pink; the streets between them pink too; the main roads and the
      // rail drawn back over the pink in the base map's yellow (as in the reference, where the roads run through the red)
      // round 2: each block takes its SHADE (who × how much, in the atlas family); blocks below T stay land; parks stay sage;
      // the minor streets inside the patches stay as fine pale lines (the paint lifted), not filled solid
      const T = window.ATLAS.T;
      const ON = new Uint8Array(n); for(let l = 0; l < n; l++) ON[l] = AREA === 'hood' ? (RC[l] ? 1 : 0) : (RC[l] && cnt[l] && (sum[l*3] + sum[l*3+1] + sum[l*3+2])/cnt[l] >= T ? 1 : 0);
      const pk = document.createElement('canvas'); pk.width = W; pk.height = H; const px = pk.getContext('2d', {willReadFrequently:true}); px.fillStyle = '#000';
      for(const f of feats(gl, /^(park|landcover_wood)$/)){ px.beginPath(); trace(px, gl, f.geometry, s); px.fill('evenodd'); }
      const pd = px.getImageData(0, 0, W, H).data;
      for(let i = 0; i < W*H; i++){ const l = lab[i]; if(l >= 0 && ON[l] && pd[i*4 + 3] < 128){ let col = OWNB[l] ? RC[l] : colAt(l, i % W, (i / W) | 0); if(IG && IG.on && IG.px) col = IG.px(col, GM[l], i % W, (i / W) | 0, s, OWNB[l]); od[i*4] = col[0]; od[i*4+1] = col[1]; od[i*4+2] = col[2]; od[i*4+3] = 255; } }
      gaps();
      c.putImageData(img, 0, 0);
      c.globalCompositeOperation = 'source-atop'; c.lineCap = c.lineJoin = 'round';
      for(const f of feats(gl, /^(highway_major_inner|highway_motorway_inner|highway_motorway_bridge_inner|tunnel_motorway_inner)$/)){
        c.beginPath(); c.strokeStyle = /motorway/.test(f.layer.id) ? window.ATLAS.motor : window.ATLAS.road; c.lineWidth = (/motorway/.test(f.layer.id) ? 1.2 : .7)*s;
        trace(c, gl, f.geometry, s); c.stroke(); }
      c.setLineDash([2.5*s, 2.5*s]);
      for(const f of feats(gl, /^railway$/)){ c.beginPath(); c.strokeStyle = window.ATLAS.road; c.lineWidth = .8*s; trace(c, gl, f.geometry, s); c.stroke(); }
      c.setLineDash([]); c.globalCompositeOperation = 'source-over';
      return;
    }
    if(UNIT === 'grid'){
      // round 3: finer cells (≈28 m, pinned to the map), each takes its block's colour with its own small shade shift (like
      // the Manhattan buildings: every lot a little different) → higher resolution; streets as faint lifted lines
      const mpp = 40075016.686/Math.pow(2, m.getZoom() + 8)*Math.cos(m.getCenter().lat*Math.PI/180), g = Math.max(2, 28/mpp)*s;
      const o = m.containerPointToLayerPoint([0,0]).add(m.getPixelOrigin()).multiplyBy(s);
      const gx0 = Math.floor(o.x/g)*g - o.x, gy0 = Math.floor(o.y/g)*g - o.y;
      const hash = (a, c) => { let h = (a*374761393 + c*668265263) | 0; h = (h ^ (h >>> 13))*1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
      // round 3b (Yael 24/11: "even though it's a grid the borders should be smooth"): the cells only give the TEXTURE —
      // each pixel takes its OWN block's colour, shifted by its cell's shade, so every edge follows the block outline
      // exactly (no stair-steps); the streets between painted blocks are the faint lifted gaps, as on the blocks page
      for(let cy = gy0; cy < H; cy += g) for(let cx = gx0; cx < W; cx += g){
        const t = (hash(Math.round((o.x + cx)/g), Math.round((o.y + cy)/g)) - .5)*.34;
        for(let y = Math.max(0, Math.round(cy)); y < Math.min(H, Math.round(cy + g)); y++) for(let x = Math.max(0, Math.round(cx)); x < Math.min(W, Math.round(cx + g)); x++){
          const i = y*W + x, l = lab[i]; if(l < 0 || !RC[l]) continue; const base = OWNB[l] ? RC[l] : colAt(l, x, y);
          put(i, t > 0 ? [...mix(base, [255,255,255], t), base[3]] : [...mix(base, [20,10,30], -t*.6), base[3]], x, y); }
      }
      gaps();
      c.putImageData(img, 0, 0);
      return;
    }
    for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ const i = y*W + x, l = lab[i]; if(l < 0 || !RC[l]) continue; put(i, OWNB[l] ? RC[l] : colAt(l, x, y), x, y, UNIT === 'districts' ? 200 : 255); }
    if(UNIT === 'blocks' || UNIT === 'districts') gaps();
    if(UNIT === 'geology'){
      // Yosemite: each block a polygon with a fine darker outline of its own colour along the streets, and a stipple where
      // more than one person's memories meet
      const sp = Math.max(4, Math.round(4*s));
      for(let y = 1; y < H - 1; y++) for(let x = 1; x < W - 1; x++){ const i = y*W + x, l = lab[i]; if(l < 0 || !RC[l]) continue;
        const edge = lab[i-1] !== l || lab[i+1] !== l || lab[i-W] !== l || lab[i+W] !== l;
        const dot = MIX[l] && (x % sp === 0) && (y % sp === 0);
        if(edge || dot){ const k = edge ? .62 : .55; od[i*4] *= k; od[i*4+1] *= k; od[i*4+2] *= k; } }
    }
    c.putImageData(img, 0, 0);
  }
  const schedule = () => { if(!raf) raf = requestAnimationFrame(paint); };

  window.WC = {
    begin(layer, m){
      if(!cv){ const pane = m.getPane('wcPane') || m.createPane('wcPane'); pane.style.zIndex = 450; pane.style.pointerEvents = 'none';
        cv = document.createElement('canvas'); cv.className = 'leaflet-zoom-hide'; cv.style.position = 'absolute'; pane.appendChild(cv); }
      layer._c.style.display = 'none';
      return true;
    },
    stain(){},
    end(){ schedule(); },
  };
  window.WC_PIGMENT = {gp:[1,1,1], dash:[1,1,1], diag:[1,1,1]};

  // opening view (Yael 24/11, three times — the last with a screenshot at the 500 m scale: "this is the size the default
  // view should be"): pin the westernmost and the easternmost memory squares of the Tel Aviv frame to where her
  // screenshot shows them (fractions of the window: west square 24.5 % / 47.4 %, east square 83.0 % / 50.8 %), like
  // fitV4 pins two markers to the Figma frame. The northern squares (Yarkon) fall off the top, as in her screenshot.
  window.V4_CLOSE = K => {
    const pts = [];
    for(const mid in MEM){ const mm = MEM[mid]; if(!mm.place || !PLACES[mm.place] || (window.ADDR_MEM && ADDR_MEM.has(mid))) continue;   // her homes don't move the framing
      const ll = PLACES[mm.place].ll, p = map.latLngToContainerPoint(ll);
      if(p.x > 380*K && p.x < 1100*K && p.y > 120*K && p.y < 830*K) pts.push({ll, p}); }
    if(pts.length < 2) return;
    const A = pts.reduce((a, b) => b.p.x < a.p.x ? b : a).ll, B = pts.reduce((a, b) => b.p.x > a.p.x ? b : a).ll;
    const S = map.getSize(), pa = [.245*S.x, .474*S.y], pb = [.830*S.x, .508*S.y];
    const z0 = 10, a0 = map.project(A, z0), b0 = map.project(B, z0);
    const z = z0 + Math.log2(Math.hypot(pa[0] - pb[0], pa[1] - pb[1])/a0.distanceTo(b0));
    const c = map.project(A, z).add(L.point(S.x/2 - pa[0], S.y/2 - pa[1]));
    map.setView(map.unproject(c, z), z, {animate:false});
  };
  // round 3: memory squares black only (no white outline), dark grey sea (read by stains.js when it styles the base)
  if(!window.ATLAS) window.STAINS_SEA = '#6b6e72';
  document.head.insertAdjacentHTML('beforeend', '<style>.mem,.dot{outline:none!important}</style>');

  // ── legend: palette swatch + palette switch + the five units ──
  const sw = (col, w = 14, h = 12, hatch) => `<i style="display:block;width:${w}px;height:${h}px;background:${hatch ? `repeating-linear-gradient(45deg, rgb(${HATCH}) 0 1px, transparent 1px 5px),` : ''}rgb(${col.slice(0,3).map(v => v|0)})"></i>`;
  function legendHTML(){
    let body = '';
    if(PAL === 'who'){
      const rows = [3,2,1,0].map(k => `<div style="display:flex;gap:2px">${[0,.5,1,1.5,2].map(p => sw(mix(GREY, p <= 1 ? mix(WHO[0], WHO[1], p) : mix(WHO[1], WHO[2], p - 1), DEPTH[k]), 22, 12)).join('')}</div>`).join('');
      body = `<div style="display:flex;gap:8px;align-items:stretch"><div style="display:flex;flex-direction:column;gap:${SW[2]}px">${rows}</div><div style="writing-mode:vertical-rl;transform:rotate(180deg);color:#8a8a8a">more →</div></div>
        <div style="display:flex;justify-content:space-between;width:118px;color:#8a8a8a"><span>Rashi</span><span>Iftach</span><span>Yael</span></div>`;
    } else if(PAL === 'iy'){
      const SW = UNIT === 'atlas' ? [14, 9, 1.5] : [18, 12, 2];   // Yael 26/11: the atlas legend 30% smaller
      const rows = [4,3,2,1,0].map(y => `<div style="display:flex;gap:${SW[2]}px">${[4,3,2,1,0].map(x => sw(mix(mix(IY.c00, IY.c10, x/4), mix(IY.c01, IY.c11, x/4), y/4), SW[0], SW[1])).join('')}</div>`).join('');
      body = `<div style="display:flex;gap:8px;align-items:stretch"><div style="display:flex;flex-direction:column;gap:2px">${rows}</div><div style="writing-mode:vertical-rl;transform:rotate(180deg);color:#8a8a8a">Yael →</div>
        <div style="display:flex;flex-direction:column;justify-content:flex-end;gap:4px">${sw(IY.c00, SW[0], SW[1], true)}<span>Rashi</span></div></div>
        <div style="color:#8a8a8a;width:${5*SW[0] + 4*SW[2]}px;text-align:right">← Iftach</div>`;
    } else {
      body = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 10px">${[1,2,4,3,5,6,7].map(b => `<span style="display:flex;gap:6px;align-items:center">${sw(T3[b])}${NAMES[b]}</span>`).join('')}</div>`;
    }
    const tab = (id, label) => `<a href="#" data-pal="${id}" style="color:${PAL === id ? '#111' : '#9a9a9a'};text-decoration:none">${label}</a>`;
    const ctab = id => `<a href="#" data-col="${id}" style="color:${SET === id ? '#111' : '#9a9a9a'};text-decoration:none">${SETS[id].label}</a>`;
    const units = []   // round 3: blocks + grid; then the atlas
      .map(([u, l]) => `<a href="${u}.html?pal=${PAL}&col=${SET}" style="color:${u === UNIT ? '#111' : '#9a9a9a'};text-decoration:none">${l}</a>`).join(' · ');
    return `<div style="display:flex;flex-direction:column;gap:${UNIT === 'atlas' ? 4 : 8}px;font-size:12px;width:100%">
      ${UNIT === 'atlas'
        // Yael 26/11: "Whose memory" stays on the left, the chart moves to the right (round 9 frozen: blocks-v9.js)
        ? `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><span style="color:#111">Whose<br>memory</span><div style="display:flex;flex-direction:column;gap:2px">${body}</div></div>`
        : `<div style="display:flex;gap:10px">${tab('who','Who × how much') + tab('iy','Iftach × Yael') + tab('three','Three')}</div>${body}`}${window.INTERGEN ? INTERGEN.legend() : ''}${window.ATLAS_SIGNS || ''}<div style="font-size:11px">${units}</div></div>`;
  }
  addEventListener('load', () => {
    const lg = document.querySelector('.v4-legend'); if(!lg) return;
    lg.style.height = 'auto'; lg.style.width = '300px';
    const scaleRow = lg.lastElementChild && lg.lastElementChild.querySelector('#sclB') ? lg.lastElementChild : null;
    // Yael 26/11: on the atlas the whole key moves to the LEFT column, into the empty space above the timeline; only the scale and
    // the north arrow stay bottom-right. It STAYS while a memory card is open (Yael 26/11) — the card takes the space between title and key.
    let T = lg;
    const left = document.querySelector('.v4-left'), time = document.querySelector('.v4-time');
    if(UNIT === 'atlas' && left && time && scaleRow){
      T = document.createElement('div'); T.className = 'card v4-key'; left.insertBefore(T, time);
      lg.style.width = 'auto';
      document.head.insertAdjacentHTML('beforeend', '<style>.v4-key{flex:none;background:#fff;padding:12px 14px;pointer-events:auto;margin-top:auto}'+ '.v4-key .ig-legend{gap:4px;padding-top:6px}'+ '.v4-time{height:68px!important} .v4-time .v4-year{left:14px!important;top:11px!important} .v4-time .base{left:14px!important;right:14px!important;top:46px!important}'+ '.v4-time .tick{top:40px!important} .v4-time .now{top:34px!important}'
        + '.v4-key + .v4-time{margin-top:0!important}</style>');
    }
    // phones: no room for a separate scale card — the scale + north go to the bottom of the key card
    const phone = () => innerWidth <= 760;
    const place = () => { if(!scaleRow || T === lg) return; if(phone()){ T.appendChild(scaleRow); lg.style.display = 'none'; } else { lg.innerHTML = ''; lg.appendChild(scaleRow); lg.style.display = ''; } scaleRow.style.gap = '40px'; };   // Yael 26/11: room between the scale and the north arrow
    addEventListener('resize', place);
    const draw = () => { T.innerHTML = legendHTML(); if(scaleRow){ if(T === lg) lg.appendChild(scaleRow); else place(); }
      T.querySelectorAll('[data-pal]').forEach(a => a.onclick = e => { e.preventDefault(); PAL = a.dataset.pal;
        const u = new URL(location.href); u.searchParams.set('pal', PAL); history.replaceState(null, '', u); draw(); schedule(); });
      T.querySelectorAll('[data-col]').forEach(a => a.onclick = e => { e.preventDefault(); SET = a.dataset.col; useSet();
        const u = new URL(location.href); u.searchParams.set('col', SET); history.replaceState(null, '', u); draw(); schedule(); });
      T.querySelectorAll('[data-ig]').forEach(a => a.onclick = e => { e.preventDefault(); INTERGEN.on = !INTERGEN.on; INTERGEN.apply && INTERGEN.apply(); draw(); schedule(); }); };
    draw();
    const hook = () => { const gl = window.STAINS_GL; if(!gl) return setTimeout(hook, 100); gl.on('idle', schedule); schedule(); };
    hook();
    map.on('moveend zoomend resize', schedule);
  });
})();
