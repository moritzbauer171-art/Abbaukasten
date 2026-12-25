/* ---------- Schriftfarbe, Größe und Markerfarbe auf Folien ----------
   Gespeichert als {c:r}…{c}, {z:5}…{z} und =={h:g}…{h}== im Text. Zu sehen nur auf Folien (Stile unter .pr-slide):
   Ein Auftrag, der auch auf dem Blatt steht, bleibt dort schwarz und gleich groß. In Textfeldern stehen dafür <font>-Elemente. */
const TC = { r: ['Rot', '#c0392b'], o: ['Orange', '#b9540e'], g: ['Grün', '#1e7a46'], b: ['Blau', '#2456b8'], v: ['Violett', '#7b3fa0'], a: ['Grau', '#6b7280'], s: ['Schwarz', '#1c1f27'] };
const TM = { '': ['Gelb', '#ffe680'], g: ['Grün', '#b9ecc4'], b: ['Blau', '#bfe0ff'], p: ['Rosa', '#ffc9dd'] };
const TC_WEG = '#010203'; // „Farbe wie vorgesehen“: hebt eine Farbe in der Auswahl wieder auf
const TZ = { 1: .6, 2: .8, 4: 1.25, 5: 1.55, 6: 2, 7: 2.6 }, TZ_L = [1, 2, 3, 4, 5, 6, 7]; // 3 = normal
const tcHex = v => { const s = String(v || '').trim().toLowerCase(), m = s.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/); return m ? '#' + m.slice(1, 4).map(x => (+x).toString(16).padStart(2, '0')).join('') : s; };
const tcKey = v => { const h = tcHex(v); return h === TC_WEG ? '' : Object.keys(TC).find(k => TC[k][1] === h) || null; }; // null = keine von unseren Farben
const tmKey = v => { const h = tcHex(v); return Object.keys(TM).find(k => k && TM[k][1] === h) || ''; };
// Angaben eines Elements im Textfeld (font, span) in die Merkmale f übernehmen
function rtAttr(el, f) {
  const st = el.style || {}, c = el.nodeName === 'FONT' && el.getAttribute('color') || st.color, z = el.nodeName === 'FONT' && el.getAttribute('size');
  if (c) { const k = tcKey(c); if (k != null) f.c = k; } if (z && /^[1-7]$/.test(z)) f.z = z === '3' ? '' : z;
  if (st.backgroundColor) f.h = f.m ? tmKey(st.backgroundColor) : ''; return f;
}
const rtFont = (k, h) => (k.c || k.z ? `<font${k.c && TC[k.c] ? ` color="${TC[k.c][1]}"` : ''}${k.z ? ` size="${k.z}"` : ''}>${h}</font>` : h);
// Zerlegter Text (Satz für Satz): Farbe und Größe laufen in den nächsten Teil weiter
function rtWeiter(L) {
  if (!L.some(x => x.includes('{'))) return L; const at = {};
  return L.map(x => { const vor = RT_AT.filter(f => at[f]).map(f => `{${f}:${at[f]}}`).join(''); (x.match(/(?<!\\)\{[czh](?::[a-z0-9])?\}/g) || []).forEach(t => { if (t.length > 3) at[t[1]] = t[3]; else delete at[t[1]]; }); return vor + x; });
}
