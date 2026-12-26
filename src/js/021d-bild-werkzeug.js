/* ================= Bild auf dem Klassenbildschirm: Foto vom iPad oder Datei vom Rechner =================
   Das Bild liegt nur im Speicher der beiden Geräte. Es geht in kleinen Stücken über den Live-Kanal, wird nicht hochgeladen und
   nicht im Konto gespeichert; nach dem Schließen von LehrWerk ist es weg. TWB: Kennung → { d: Bild als data:, u: Adresse für <img> } */
const TWB = new Map(), TWB_STUECK = 60000;
const twbOk = d => typeof d === 'string' && d.length < 5e6 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(d);
function twbSetz(d, id) {
  if (!twbOk(d)) return ''; id = id || 'b' + Math.random().toString(36).slice(2, 11); let u = d;
  try { const [k, b] = d.split(','), s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); u = URL.createObjectURL(new Blob([a], { type: k.slice(5, k.indexOf(';')) })); } catch {}
  const alt = TWB.get(id); if (alt && alt.u !== d) try { URL.revokeObjectURL(alt.u); } catch {} TWB.set(id, { d, u }); if (TWB.size > 14) { const w = TWB.keys().next().value; try { URL.revokeObjectURL(TWB.get(w).u); } catch {} TWB.delete(w); } return id;
}
// Datei verkleinern: scharf genug für den Beamer, klein genug für den Weg vom iPad
async function twbDatei(f, max = 1700) { const { blob } = await fotoShrink(f, max); const d = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); }); return twbSetz(d); }
const twbBild = (id, c = {}) => (TWB.has(id) ? `<div class="tw-bi${c.voll ? ' voll' : ''}" data-dr="${c.dr || 0}"><img data-bild="${esc(id)}" src="${esc(TWB.get(id).u)}" alt="Bild"></div>` : '<small class="tw-hint">Das Bild ist nicht mehr da. Nimm ein neues auf.</small>');
// Hin- und Rückweg: jedes Stück wird bestätigt, sonst kommt es noch einmal
function twbKanal(send) {
  const her = {}, warte = {}, laeuft = new Set(), wunsch = {};
  const stueck = (m, v) => new Promise((ok, nein) => { const k = m.id + ':' + m.i; let n = 0, t = 0; const los = () => { if (n++ > 4) { delete warte[k]; nein(new Error('keine Antwort')); return; } send({ ...m }); t = setTimeout(los, 2200); }; warte[k] = () => { clearTimeout(t); delete warte[k]; ok(); }; los(); });
  return {
    schick: async (id, o = {}, fort) => { const b = TWB.get(id); if (!b || laeuft.has(id)) return; laeuft.add(id); try { const n = Math.ceil(b.d.length / TWB_STUECK); for (let i = 0; i < n; i++) { await stueck({ t: 'tfb', id, i, n, s: b.d.slice(i * TWB_STUECK, (i + 1) * TWB_STUECK), ...o }); if (fort) fort((i + 1) / n); } } finally { laeuft.delete(id); } },
    // Ein Stück ist da: bestätigen; ist das Bild komplett, kommt seine Kennung zurück
    nimm: m => { const id = String(m.id || ''), n = +m.n, i = +m.i; if (!/^[\w-]{3,40}$/.test(id) || !(n > 0 && n < 90 && i >= 0 && i < n) || typeof m.s !== 'string' || m.s.length > TWB_STUECK) return ''; send({ t: 'tfbq', id, i }); if (TWB.has(id) && !her[id]) return ''; const T = her[id] = her[id] || []; T[i] = m.s; if (T.filter(x => x != null).length < n) return ''; delete her[id]; delete wunsch[id]; return twbSetz(T.join(''), id); },
    ok: m => { const f = warte[m.id + ':' + m.i]; if (f) f(); },
    // Bild fehlt hier: höchstens alle paar Sekunden danach fragen
    hol: id => { if (TWB.has(id) || Date.now() - (wunsch[id] || 0) < 6000) return; wunsch[id] = Date.now(); send({ t: 'tfbw', id }); }
  };
}
