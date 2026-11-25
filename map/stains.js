/* Memoryscape v4 — STAINS (Yael 24/11: "it got worse — save this and bring back the character of the stains"):
   the page's OWN v3/grandpa stains (layered translucent per-person ramps, thin outlines — no WC painter, so Heat.redraw
   draws them itself), on a light base: sea #bcd8f1, land #f3f3f3, streets faint grey #e7e7e7 (Yael 24/11: "I want to see the map").
   Adds the scale bar + north arrow under the legend. Dots version kept as dots.html. */
(function(){
  // Yael 24/11: "make the map lines accurate again, as in the original map, without street names, muted" and then
  // "it still looks hand-drawn, not accurate". Cause: maplibre-gl-leaflet runs MapLibre one zoom BELOW Leaflet with 512 px
  // vector tiles, so at our z≈13 it drew generalised z11 roads; MapLibre 4.7 only accepts 512 px vector tiles, CARTO's
  // label-free rasters now need a key and Esri's grey base keeps labels. So this page draws the ORIGINAL style itself in a
  // standalone MapLibre map F× larger than the window, F× scaled down (F = 2 → one zoom finer = the real street geometry),
  // synced to Leaflet. Every colour muted (15% saturation, 55% toward white), sea blue, no symbol layers. The page's own
  // bare base is hidden.
  // window.STAINS_SEA (set by blocks.js round 3) overrides the sea colour — Yael 24/11: "try a dark grey instead of the blue"
  const SEA = '#bcd8f1', MUTE = .55, SAT = .15, F = +(new URLSearchParams(location.search).get('f')) || window.STAINS_F || 2;
  const cx = document.createElement('canvas').getContext('2d');
  const mute = col => {
    cx.fillStyle = '#000'; cx.fillStyle = col; const v = cx.fillStyle;
    let r, g, b, a = 1;
    if(v[0] === '#'){ r = parseInt(v.slice(1,3),16); g = parseInt(v.slice(3,5),16); b = parseInt(v.slice(5,7),16); }
    else { const m = v.match(/[\d.]+/g).map(Number); [r, g, b] = m; if(m.length > 3) a = m[3]; }
    const y = .299*r + .587*g + .114*b, f = c => Math.round(255 - (255 - (y + (c - y)*SAT))*(1 - MUTE));
    return `rgba(${f(r)},${f(g)},${f(b)},${a})`;
  };
  const walk = v => typeof v === 'string' ? (/^(#|rgb|hsl)/i.test(v) ? mute(v) : v) : Array.isArray(v) ? v.map(walk) : (v && typeof v === 'object') ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)])) : v;
  const restyle = st => {
    st.layers = st.layers.filter(l => l.type !== 'symbol');
    if(window.STAINS_RESTYLE){ window.STAINS_RESTYLE(st); return st; }     // a page with its own full map style (atlas.js)
    for(const l of st.layers){
      const id = l.id || '', p = l.paint = l.paint || {};
      if(/water|ocean|sea/.test(id) && l.type === 'fill'){ p['fill-color'] = window.STAINS_SEA || SEA; p['fill-opacity'] = 1; delete p['fill-outline-color']; continue; }
      if(/water|river|canal/.test(id) && l.type === 'line'){ p['line-color'] = window.STAINS_SEA || SEA; continue; }
      if(id === 'building'){ p['fill-color'] = '#ececec'; p['fill-opacity'] = 1; delete p['fill-outline-color']; continue; }   // some tiles drew the muted expression black
      for(const k in p) if(/color/.test(k)) p[k] = walk(p[k]);
    }
    return st;
  };
  document.head.insertAdjacentHTML('beforeend', '<style>.tiles-bare,.tiles-named{visibility:hidden!important}</style>');
  addEventListener('load', async () => {
    const st = restyle(await (await fetch('https://tiles.openfreemap.org/styles/positron')).json());
    const box = document.createElement('div');
    box.style.cssText = `position:absolute;left:0;top:0;transform-origin:0 0;transform:scale(${1/F});pointer-events:none;z-index:1`;
    const host = map.getContainer(); host.insertBefore(box, host.firstChild);
    const size = () => { const s = map.getSize(); box.style.width = s.x*F + 'px'; box.style.height = s.y*F + 'px'; };
    size();
    const view = () => { const c = map.getCenter(); return {center:[c.lng, c.lat], zoom: map.getZoom() - 1 + Math.log2(F)}; };
    const gl = new maplibregl.Map({container:box, style:st, interactive:false, attributionControl:false,
      pixelRatio: (devicePixelRatio || 1)/F, fadeDuration:0, ...view()});
    const sync = () => gl.jumpTo(view());
    map.on('move zoom viewreset', sync);
    map.on('resize', () => { size(); gl.resize(); sync(); });
    window.STAINS_GL = gl;
  });
  addEventListener('load', () => {
    const lg = document.querySelector('.v4-legend'); if(!lg) return;
    lg.style.height = 'auto';
    lg.insertAdjacentHTML('beforeend', `<div style="display:flex;align-items:flex-end;justify-content:space-between;width:100%;margin-top:4px">
        <span style="display:flex;flex-direction:column;gap:4px"><span id="sclT"></span><span id="sclB" style="display:block;height:6px;border:1.5px solid #111;border-top:0"></span></span>
        <svg width="18" height="30" viewBox="0 0 18 30" aria-label="North"><path d="M9 1 L16 19 L9 15 L2 19 Z" fill="#111"/>
          <text x="9" y="29.5" text-anchor="middle" font-size="10" font-family="Inter, sans-serif" font-weight="500" fill="#111">N</text></svg>
      </div>`);
    const scale = () => {
      const stage = document.getElementById('v4stage'), K = stage ? (stage.getBoundingClientRect().width/stage.offsetWidth || 1) : 1;
      const lat = map.getCenter().lat, mpp = 40075016.686*Math.cos(lat*Math.PI/180)/Math.pow(2, map.getZoom() + 8);
      const target = 90*K*mpp, nice = [50,100,200,250,500,1000,2000,2500,5000,10000,20000,25000,50000,100000,200000,500000];
      const d = nice.reduce((b, v) => Math.abs(v - target) < Math.abs(b - target) ? v : b, nice[0]);
      document.getElementById('sclB').style.width = (d/(K*mpp)) + 'px';
      document.getElementById('sclT').textContent = d >= 1000 ? (d/1000) + ' km' : d + ' m';
    };
    scale(); map.on('zoomend moveend resize', scale);
  });
})();
