/* Memoryscape v4 — NUMBERED CIRCLES + KEY, shared by atlas / blocks / grid (Yael 24/11: "use the numbered circles in the
   previous 2 options as well instead of the black squares"). Each memory square becomes a white circle with a fine black
   ring and its number; places run north → south, a place's memories numbered consecutively (Hatikva 22–25). The numbers
   are keyed in a 3-column list under the title, as in the atlas reference. */
(function(){
  document.head.insertAdjacentHTML('beforeend', `<style>
    .mem{width:12px!important;height:12px!important;border-radius:50%;background:#fff!important;outline:none!important;border:.75px solid #111;
      display:grid!important;place-items:center;overflow:visible!important}
    .mem img{display:none!important}
    /* Yael 26/11: no place name / address on hover — a small square with the photo instead (above the circle) */
    .mem-label{display:none!important}
    /* Yael 26/11: 12 px ("Whose memory") is the SMALLEST text on the site — key 8.5, card text 11.25, labels 9.75, map credits 10.5 → 12 */
    .leaflet-control-attribution{font-size:12px!important}
    /* Yael 26/11: the open card — its map number before the year; all card text 25% smaller (15 → 11.25, 13 → 9.75); then the heading (number · year · place) +25% → 14 px */
    #v4mem .v4-when{font-size:14px} #v4mem .v4-row>span{font-size:12px} #v4mem .v4-row>div{font-size:12px}
    #v4mem .v4-text{font-size:12px}
    /* Yael 26/11: halved — heading → text gap 24 → 12, the margins round the photo (card padding 26 → 13, photo → heading 22 → 11), the ✕ 30 → 15 (icon 24 → 12, inset 6 → 3) */
    #v4mem{padding:13px!important;gap:11px!important} #v4mem .v4-info{gap:12px}
    /* Yael 26/11: the key stays under an open card, so the card has less room — the PHOTO gives way first (189 px down to 60), the
       number · year · place and the description always show */
    #v4mem .v4-img{flex:0 1 189px!important;height:auto!important;min-height:60px} #v4mem .v4-info{flex:none}
    #v4mem .v4-img.photo .v4-x{width:15px;height:15px;left:3px;top:3px} #v4mem .v4-x img{width:12px;height:12px}
    .mem-icon .mem:not(.mem-addr) img{display:block!important;position:absolute;left:50%;bottom:calc(100% + 6px);width:64px!important;height:64px!important;
      object-fit:cover;transform:translateX(-50%);opacity:0;pointer-events:none;transition:opacity .18s ease;border:2px solid #fff;box-shadow:0 1px 5px rgba(0,0,0,.28);background:#eee}
    .mem-icon:hover .mem:not(.mem-addr) img,.mem-icon:focus-visible .mem:not(.mem-addr) img{opacity:1}
    .mem::after{content:attr(data-n);font:500 6.5px/1 Inter, system-ui, sans-serif;color:#111;letter-spacing:0}
    .atlas-key{display:grid;grid-template-columns:repeat(3, 1fr);gap:4px 12px;margin-top:16px;font-size:12px;line-height:1.25;letter-spacing:0;color:#111}
    .atlas-key span{display:grid;grid-template-columns:auto 1fr;gap:6px} .atlas-key[hidden]{display:none}
    .key-toggle{all:unset;cursor:pointer;display:inline-flex;gap:6px;margin-top:14px;font:500 12px/1.3 Inter, system-ui, sans-serif;color:#8a8a8a;pointer-events:auto}
    .key-toggle:hover{color:#111} .key-toggle span{display:inline-block;width:10px}
    .atlas-key b{font-weight:500}
    .dot{border-radius:50%;background:#fff!important;border:1px solid #111;outline:none!important}
    .mem.mem-addr{width:8px!important;height:8px!important;border:1px solid #111;background:#fff!important}
    .mem.mem-addr::after{content:none}
  </style>`);
  addEventListener('load', () => {
    // numbered circles: places north → south, a place's memories numbered consecutively
    const all = typeof markers !== 'undefined' ? markers : [], ADDR = window.ADDR_MEM || new Set();
    // Yael's own homes (24/11): a small empty white circle — no number, no card, not in the key
    for(const mk of all) if(ADDR.has(mk.memId)){ const el = mk.getElement() && mk.getElement().querySelector('.mem'); if(el) el.classList.add('mem-addr'); mk.off('click'); }
    // an address on a place that already has a memory (Klay 8): its colour counts, but no second circle (Yael 26/11)
    for(const mk of all) if(window.ADDR_HIDE && ADDR_HIDE.has(mk.memId) && mk.getElement()) mk.getElement().style.display = 'none';
    for(const mk of all){ const e = mk.getElement(); if(e) e.removeAttribute('title'); }   // no native tooltip with the place / address
    const ms = all.filter(mk => !ADDR.has(mk.memId));
    const NAME = pl => (typeof PLACE_EN !== 'undefined' && PLACE_EN[pl]) || PLACES[pl].name;
    // Yael 24/11: "keep the remaining memories' numbers as they are, don't renumber" → numbers are FIXED (window.MEM_NUM,
    // the order as it stood on 24/11); a memory without a fixed number (none today) falls back to north → south after them
    const FIX = window.MEM_NUM || {};
    let next = Math.max(0, ...Object.values(FIX));
    const auto = ms.filter(mk => !FIX[mk.memId]).sort((a, b) => PLACES[MEM[b.memId].place].ll[0] - PLACES[MEM[a.memId].place].ll[0]);
    const num = {}; for(const mk of ms) num[mk.memId] = FIX[mk.memId] || 0; for(const mk of auto) num[mk.memId] = ++next;
    for(const mk of ms){ const el = mk.getElement() && mk.getElement().querySelector('.mem'); if(el) el.dataset.n = num[mk.memId]; }
    // the open card shows the memory's number before its year (Yael 26/11): "3 ▪ 1963 ▪ Hatikva"
    if(typeof openPhoto === 'function'){ const _open = openPhoto;
      openPhoto = function(id){ const r = _open.apply(this, arguments); const yr = document.getElementById('v4yr');
        const kb = document.querySelector('.key-toggle'); if(kb && kb.getAttribute('aria-expanded') === 'true') kb.click();   // the card needs the room: fold the place list
        if(yr && num[id]){ let n = document.getElementById('v4num');
          if(!n){ n = document.createElement('span'); n.id = 'v4num'; yr.before(n, document.createElement('i')); }
          n.textContent = num[id]; n.hidden = false; n.nextElementSibling.hidden = false; }
        else { const n = document.getElementById('v4num'); if(n){ n.hidden = true; n.nextElementSibling.hidden = true; } }
        return r; };
      for(const mk of ms){ mk.off('click'); mk.on('click', () => openPhoto(mk.memId)); } }
    // key: one line per place, its numbers as ranges (Hatikva: 15, 23–25)
    const byPlace = {}; for(const mk of ms){ const pl = MEM[mk.memId].place; (byPlace[pl] = byPlace[pl] || []).push(num[mk.memId]); }
    const ranges = ns => { ns.sort((a, b) => a - b); const out = []; for(let i = 0; i < ns.length; i++){ let j = i; while(j + 1 < ns.length && ns[j + 1] === ns[j] + 1) j++; out.push(i === j ? '' + ns[i] : ns[i] + '–' + ns[j]); i = j; } return out.join(', '); };
    const key = Object.entries(byPlace).sort((a, b) => Math.min(...a[1]) - Math.min(...b[1])).map(([pl, ns]) => `<span><b>${ranges(ns)}</b>${NAME(pl)}</span>`);
    const t = document.querySelector('.v4-title');
    // Yael 26/11: the place list is COLLAPSIBLE, folded by default (it squeezed the memory card on large screens)
    if(t){ t.insertAdjacentHTML('beforeend', `<button class="key-toggle" aria-expanded="false">Places <span>+</span></button><div class="atlas-key" hidden>${key.join('')}</div>`);
      const b = t.querySelector('.key-toggle'), k = t.querySelector('.atlas-key');
      b.onclick = () => { const open = k.hidden; k.hidden = !open; b.setAttribute('aria-expanded', open); b.querySelector('span').textContent = open ? '−' : '+'; }; }
  });
})();
