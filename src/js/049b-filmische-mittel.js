/* ---------- Filmische Mittel (Deutsch): Bildkarten zu Einstellungsgrößen, Perspektiven, Kamera, Montage, Licht und Farbe, Ton, Bildkomposition, Zeit; Storyboard ----------
   Jede Karte: Piktogramm (SVG), Begriff, Erklärung, typische Wirkung. Arten: Merkkarten, Benennen (Begriff fehlt), Wirkung (Linien für die Wirkung).
   Erwartungen (Begriff bzw. Wirkung) stehen nur in der Lehrerfassung. */
const FI = { ink: '#2A2D35', grey: '#9AA0AA', soft: '#C9CED7', light: '#E9ECF1', sky: '#EEF3FA', ground: '#DCE2EA', skin: '#F3D9C4', hair: '#4A3B33', paper: '#FFFFFF' };
let filmUid = 0;
const fiFrame = inner => `<rect x="1" y="1" width="158" height="88" rx="3" fill="${FI.paper}"/>${inner}<rect x="1" y="1" width="158" height="88" rx="3" fill="none" stroke="${FI.ink}" stroke-width="1.6"/>`;
const fiCam = (x, y, a, A, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><rect x="-9" y="-5.5" width="13" height="11" rx="1.6" fill="${FI.ink}"/><path d="M4 -3.2 10 -6.2V6.2L4 3.2z" fill="${FI.ink}"/><circle cx="-5" cy="-8" r="2.6" fill="none" stroke="${FI.ink}" stroke-width="1.3"/><circle cx="1" cy="-8" r="2.6" fill="none" stroke="${FI.ink}" stroke-width="1.3"/><circle cx="-2.5" cy="0" r="1.6" fill="${A}"/></g>`;
const fiArrow = (d, A, both) => `<path d="${d}" fill="none" stroke="${A}" stroke-width="2" stroke-linecap="round" marker-end="url(#fa${filmUid})"${both ? ` marker-start="url(#fs${filmUid})"` : ''}/>`;
const fiDefs = A => `<defs><marker id="fa${filmUid}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0 10 5 0 10z" fill="${A}"/></marker><marker id="fs${filmUid}" viewBox="0 0 10 10" refX="3" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M10 0 0 5 10 10z" fill="${A}"/></marker></defs>`;
// Einfache Figur in der Seitenansicht oder von vorn (Bildkoordinaten 160 × 90)
const fiFig = (x, foot, h, A, o = {}) => { const r = h * .13, hy = foot - h + r, sh = hy + r + h * .06, hip = foot - h * .45, w = h * .15;
  return `<g${o.op ? ` opacity="${o.op}"` : ''}${o.f ? ` filter="url(#${o.f})"` : ''}><path d="M${x - w * .55} ${hip}L${x - w * .6} ${foot}M${x + w * .55} ${hip}L${x + w * .6} ${foot}" stroke="${FI.ink}" stroke-width="${Math.max(1.4, h * .07)}" stroke-linecap="round"/><path d="M${x - w} ${sh + 2}Q${x - w} ${sh} ${x - w + 2} ${sh}H${x + w - 2}Q${x + w} ${sh} ${x + w} ${sh + 2}L${x + w * .8} ${hip}H${x - w * .8}z" fill="${o.c || A}"/><circle cx="${x}" cy="${hy}" r="${r}" fill="${o.skin || FI.skin}" stroke="${FI.ink}" stroke-width="1"/>${o.nose ? `<path d="M${x + o.nose * r * .95} ${hy - r * .1}l${o.nose * r * .35} ${r * .3}-${o.nose * r * .35} ${r * .1}" fill="${o.skin || FI.skin}" stroke="${FI.ink}" stroke-width=".9"/>` : ''}</g>`; };
// Brustbild von vorn für Licht und Farbe
const fiBust = (skin, body, extra = '') => `<path d="M48 90C50 70 62 63 80 63s30 7 32 27z" fill="${body}"/><rect x="75" y="50" width="10" height="15" fill="${skin}"/><circle cx="80" cy="40" r="15" fill="${skin}"/>${extra}`;

// Welt für die Einstellungsgrößen: eine Szene, je Größe ein anderer Ausschnitt (Mittelpunkt x, y und Breite)
function fiWorld(A) {
  const hill = 'M-1200 600L-900 470-650 540-300 430 0 560 250 500 700 600z', hill2 = 'M300 600 650 455 900 520 1250 410 1600 520 1900 470 2200 600z';
  const tree = '<rect x="752" y="470" width="16" height="130" fill="#7A5A44"/><circle cx="760" cy="440" r="60" fill="#8DB48E"/><circle cx="725" cy="470" r="40" fill="#9CC39C"/><circle cx="800" cy="468" r="42" fill="#86AD87"/>';
  const ns = 'vector-effect="non-scaling-stroke"';
  const fig = `<rect x="484" y="518" width="14" height="82" fill="#3B4252"/><rect x="502" y="518" width="14" height="82" fill="#3B4252"/><rect x="480" y="596" width="20" height="6" rx="3" fill="${FI.ink}"/><rect x="500" y="596" width="20" height="6" rx="3" fill="${FI.ink}"/>`
    + `<rect x="463" y="465" width="11" height="58" rx="5" fill="${A}"/><rect x="526" y="465" width="11" height="58" rx="5" fill="${A}"/><circle cx="468.5" cy="527" r="6" fill="${FI.skin}"/><circle cx="531.5" cy="527" r="6" fill="${FI.skin}"/>`
    + `<path d="M472 470Q472 461 481 461H519Q528 461 528 470L524 525H476z" fill="${A}"/><rect x="494" y="450" width="12" height="13" fill="${FI.skin}"/>`
    + `<circle cx="500" cy="437" r="17" fill="${FI.skin}" stroke="${FI.ink}" stroke-width="1" ${ns}/><path d="M483 436Q482 418 500 418T517 436Q512 425 500 425T483 436z" fill="${FI.hair}"/>`
    + `<path d="M490.5 432.6Q494 430.6 497.5 432.6M502.5 432.6Q506 430.6 509.5 432.6" fill="none" stroke="${FI.hair}" stroke-width="1" stroke-linecap="round" ${ns}/>`
    + `<ellipse cx="494" cy="438" rx="2.6" ry="1.9" fill="#fff" stroke="${FI.ink}" stroke-width=".8" ${ns}/><circle cx="494" cy="438" r="1.2" fill="#3E6A8A"/><circle cx="494" cy="438" r=".55" fill="${FI.ink}"/><circle cx="494.4" cy="437.6" r=".22" fill="#fff"/>`
    + `<ellipse cx="506" cy="438" rx="2.6" ry="1.9" fill="#fff" stroke="${FI.ink}" stroke-width=".8" ${ns}/><circle cx="506" cy="438" r="1.2" fill="#3E6A8A"/><circle cx="506" cy="438" r=".55" fill="${FI.ink}"/><circle cx="506.4" cy="437.6" r=".22" fill="#fff"/>`
    + `<path d="M500 439.5 498.6 443.5H501" fill="none" stroke="#C9A58C" stroke-width=".8" ${ns}/><path d="M495.5 447Q500 450 504.5 447" fill="none" stroke="#B5655A" stroke-width="1.1" stroke-linecap="round" ${ns}/>`;
  return `<rect x="-3000" y="-2000" width="7000" height="2600" fill="${FI.sky}"/><circle cx="1350" cy="180" r="70" fill="#F6D98B"/><path d="${hill}" fill="#C7D3DF"/><path d="${hill2}" fill="#B9C8D6"/><rect x="-3000" y="600" width="7000" height="2000" fill="#D5E0C8"/>${tree}<path d="M-3000 600H4000" stroke="#AFC09F" stroke-width="1" ${ns}/>${fig}`;
}
const FI_CROP = { weit: [500, 470, 3200], totale: [500, 470, 900], halbtotale: [500, 508, 368], amerikanisch: [500, 488, 284], halbnah: [500, 469, 210], nah: [500, 452, 140], gross: [500, 439, 78], detail: [494, 438, 16] };
const fiCrop = (k, A) => { const [cx, cy, w] = FI_CROP[k], h = w * 9 / 16; return fiFrame(`<svg x="1" y="1" width="158" height="88" viewBox="${cx - w / 2} ${cy - h / 2} ${w} ${h}" preserveAspectRatio="xMidYMid slice">${fiWorld(A)}</svg>`); };

// Perspektive: Seitenansicht, Kamera an verschiedenen Stellen, Blicklinie zur Figur
const fiPersp = (cx, cy, A) => { const tx = 112, ty = 50, a = Math.atan2(ty - cy, tx - cx) * 180 / Math.PI;
  const d = 34, r1 = (a - 9) * Math.PI / 180, r2 = (a + 9) * Math.PI / 180, L = Math.hypot(tx - cx, ty - cy) + 8;
  return fiFrame(`<rect x="2" y="78" width="156" height="10" fill="${FI.ground}"/><path d="M2 78H158" stroke="${FI.grey}" stroke-width="1"/><path d="M${cx} ${cy}L${cx + L * Math.cos(r1)} ${cy + L * Math.sin(r1)}L${cx + L * Math.cos(r2)} ${cy + L * Math.sin(r2)}z" fill="${A}" opacity=".13"/><path d="M${cx} ${cy}L${tx} ${ty}" stroke="${A}" stroke-width="1.4" stroke-dasharray="3 2.5"/>${fiFig(tx, 78, 44, A, { nose: -1 })}${fiCam(cx, cy, a, A)}`); };

// Montage: kleine Bildfelder
const fiBox = (x, y, w, h, inner = '', o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${o.fill || FI.light}" stroke="${FI.ink}" stroke-width="1.3"${o.op ? ` fill-opacity="${o.op}"` : ''}/>${inner}`;
const fiHead = (x, y, r, dir, A) => `<path d="M${x - r * 1.5} ${y + r * 2.6}Q${x - r * 1.4} ${y + r * 1.1} ${x} ${y + r * 1.1}T${x + r * 1.5} ${y + r * 2.6}z" fill="${A}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${FI.skin}" stroke="${FI.ink}" stroke-width="1"/><path d="M${x + dir * r * .95} ${y - r * .1}l${dir * r * .35} ${r * .3}-${dir * r * .35} ${r * .1}" fill="${FI.skin}" stroke="${FI.ink}" stroke-width=".9"/><circle cx="${x + dir * r * .45}" cy="${y - r * .2}" r="${r * .12}" fill="${FI.ink}"/>`;
const fiNote = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="3.4" ry="2.5" transform="rotate(-20)" fill="${c}"/><path d="M3 -.8V-13l6 2" fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/></g>`;
const fiWaves = (x, y, dir, c, n = 3) => Array.from({ length: n }, (_, i) => `<path d="M${x + dir * (4 + i * 5)} ${y - 4 - i * 3}Q${x + dir * (7 + i * 5)} ${y} ${x + dir * (4 + i * 5)} ${y + 4 + i * 3}" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`).join('');
const fiClock = (x, y, r, A, hands = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${FI.ink}" stroke-width="1.4"/>${hands || `<path d="M${x} ${y - r * .65}V${y}l${r * .45} ${r * .3}" fill="none" stroke="${A}" stroke-width="1.6" stroke-linecap="round"/>`}`;
const fiSpeaker = (x, y, c) => `<path d="M${x - 6} ${y - 4}h4l6 -5v18l-6 -5h-4z" fill="${c}"/>`;

/* Katalog: Begriff, Erklärung, typische Wirkung, Piktogramm */
const FILM_CAT = {
  groesse: { label: 'Einstellungsgrößen', items: [
    ['weit', 'Panorama / Weit', 'Weite Landschaft, Menschen sind kaum zu erkennen.', 'Überblick über Ort und Zeit; der Mensch wirkt klein, einsam oder verloren.'],
    ['totale', 'Totale', 'Ganzer Schauplatz, Figuren vollständig, aber klein.', 'Orientierung: Wer ist wo? Zeigt die Figur in ihrer Umgebung.'],
    ['halbtotale', 'Halbtotale', 'Figur von Kopf bis Fuß mit etwas Umgebung.', 'Körpersprache und Handlung stehen im Vordergrund.'],
    ['amerikanisch', 'Amerikanisch', 'Figur vom Kopf bis zu den Knien.', 'Gestik und Handlung zugleich; stammt aus dem Western (Revolver im Bild).'],
    ['halbnah', 'Halbnah', 'Figur vom Kopf bis zur Hüfte.', 'Gesprächssituation; Mimik und Gestik sind gut zu erkennen.'],
    ['nah', 'Nah', 'Kopf und Oberkörper bis zur Brust.', 'Mimik im Mittelpunkt; man nimmt an Gedanken und Gefühlen teil.'],
    ['gross', 'Groß', 'Das Gesicht füllt das Bild.', 'Starke Gefühle, große Nähe zur Figur und ihrem Innenleben.'],
    ['detail', 'Detail', 'Kleiner Ausschnitt: Auge, Hand, Gegenstand.', 'Lenkt den Blick auf Wichtiges; erzeugt Spannung oder hat symbolische Bedeutung.']],
    svg: (k, A) => fiCrop(k, A) },
  perspektive: { label: 'Kameraperspektiven', items: [
    ['vogel', 'Vogelperspektive', 'Kamera weit über dem Geschehen, Blick steil nach unten.', 'Überblick und Distanz; Figuren wirken klein, ausgeliefert, wie auf einem Spielbrett.'],
    ['auf', 'Aufsicht', 'Kamera blickt von oben schräg auf die Figur.', 'Figur wirkt klein, schwach, unterlegen oder bedroht.'],
    ['normal', 'Normalsicht', 'Kamera auf Augenhöhe der Figur.', 'Neutral und natürlich; Begegnung auf Augenhöhe.'],
    ['unter', 'Untersicht', 'Kamera blickt von unten schräg zur Figur hinauf.', 'Figur wirkt groß, mächtig, überlegen oder bedrohlich.'],
    ['frosch', 'Froschperspektive', 'Kamera knapp über dem Boden, Blick steil nach oben.', 'Extreme Überhöhung; Figur oder Gebäude wirkt übermächtig.']],
    svg: (k, A) => ({ vogel: () => fiPersp(112, 9, A), auf: () => fiPersp(40, 12, A), normal: () => fiPersp(30, 39, A), unter: () => fiPersp(38, 72, A), frosch: () => fiPersp(70, 74, A) })[k]() },
  bewegung: { label: 'Kamerabewegungen', items: [
    ['statisch', 'Statische Kamera', 'Die Kamera bewegt sich nicht.', 'Ruhe, Beobachtung; Bewegung entsteht nur im Bild.'],
    ['schwenk', 'Schwenk', 'Die Kamera dreht sich auf der Stelle, waagerecht oder senkrecht.', 'Erkundet den Raum, folgt einer Figur oder verbindet zwei Dinge.'],
    ['fahrt', 'Kamerafahrt', 'Die Kamera bewegt sich durch den Raum (Ran-, Rück-, Parallelfahrt).', 'Man bewegt sich mit; die Ranfahrt schafft Nähe, die Rückfahrt Distanz.'],
    ['zoom', 'Zoom', 'Der Bildausschnitt wird größer oder kleiner, die Kamera bleibt stehen.', 'Lenkt den Blick schnell auf ein Detail; wirkt künstlicher als eine Fahrt.'],
    ['hand', 'Handkamera', 'Die Kamera wird in der Hand gehalten, das Bild wackelt.', 'Unmittelbar und dokumentarisch; Unruhe, Hektik oder Gefahr.'],
    ['kran', 'Kranfahrt', 'Die Kamera hebt oder senkt sich, mit Kran oder Drohne.', 'Großer Überblick; oft feierlicher Anfang oder Schluss einer Szene.'],
    ['subjektiv', 'Subjektive Kamera', 'Die Kamera zeigt, was eine Figur sieht (Point of View).', 'Man sieht mit den Augen der Figur und fühlt mit ihr.']],
    svg: (k, A) => { const tri = (x, y) => `<path d="M${x} ${y + 6}L${x - 12} ${y + 32}M${x} ${y + 6}L${x} ${y + 33}M${x} ${y + 6}L${x + 12} ${y + 32}" stroke="${FI.ink}" stroke-width="1.6" stroke-linecap="round"/>`;
      const gr = `<path d="M2 80H158" stroke="${FI.grey}" stroke-width="1"/>`;
      return fiFrame(fiDefs(A) + ({
        statisch: () => gr + tri(80, 47) + fiCam(80, 45, 0, A, 1.3),
        schwenk: () => gr + tri(80, 50) + fiCam(80, 48, 0, A, 1.3) + fiArrow('M56 36Q80 14 104 36', A, true),
        fahrt: () => `<path d="M14 76H146M14 82H146" stroke="${FI.grey}" stroke-width="1.4"/>${Array.from({ length: 13 }, (_, i) => `<path d="M${18 + i * 10} 74V84" stroke="${FI.grey}" stroke-width="1.4"/>`).join('')}<rect x="62" y="60" width="30" height="10" rx="2" fill="${FI.ink}"/><circle cx="68" cy="73" r="3.5" fill="${FI.ink}"/><circle cx="86" cy="73" r="3.5" fill="${FI.ink}"/><path d="M77 60V52" stroke="${FI.ink}" stroke-width="2"/>${fiCam(77, 45, 0, A, 1.3)}${fiArrow('M100 30H140', A)}`,
        zoom: () => `<rect x="18" y="10" width="124" height="70" fill="none" stroke="${FI.grey}" stroke-width="1.4" stroke-dasharray="4 3"/><rect x="58" y="32" width="44" height="26" fill="${FI.light}" stroke="${A}" stroke-width="1.8"/>${fiArrow('M22 14 54 29', A)}${fiArrow('M138 14 106 29', A)}${fiArrow('M22 76 54 61', A)}${fiArrow('M138 76 106 61', A)}`,
        hand: () => `${fiCam(80, 44, -9, A, 1.4)}<path d="M62 30q-6 4 0 8M98 52q6 4 0 8M58 54q-5 3-1 7M102 28q5 3 1 7" fill="none" stroke="${A}" stroke-width="1.6" stroke-linecap="round"/><path d="M70 66l6-4 4 6 6-5 4 5 6-4" fill="none" stroke="${FI.grey}" stroke-width="1.4" stroke-linejoin="round"/>`,
        kran: () => gr + `<rect x="26" y="66" width="22" height="14" rx="2" fill="${FI.ink}"/><path d="M37 66 112 28" stroke="${FI.ink}" stroke-width="3" stroke-linecap="round"/><path d="M37 66 22 58" stroke="${FI.ink}" stroke-width="3" stroke-linecap="round"/><rect x="16" y="54" width="9" height="9" fill="${FI.grey}"/>${fiCam(118, 32, 20, A, 1.2)}${fiArrow('M136 62Q146 44 136 24', A)}`,
        subjektiv: () => `<path d="M12 45Q26 31 40 45Q26 59 12 45z" fill="#fff" stroke="${FI.ink}" stroke-width="1.5"/><circle cx="26" cy="45" r="5" fill="#3E6A8A"/><circle cx="26" cy="45" r="2.2" fill="${FI.ink}"/><path d="M41 45 70 16M41 45 70 74" stroke="${A}" stroke-width="1.3" stroke-dasharray="3 2.5"/><rect x="70" y="14" width="78" height="62" fill="${FI.sky}" stroke="${FI.ink}" stroke-width="1.4"/><path d="M70 60H148" stroke="${FI.grey}" stroke-width="1"/><path d="M96 60V48h18v12M98 48l7-8 8 8" fill="none" stroke="${FI.ink}" stroke-width="1.4"/><circle cx="132" cy="28" r="5" fill="#F6D98B"/>`
      })[k]()); } },
  montage: { label: 'Montage und Schnitt', items: [
    ['schnitt', 'Harter Schnitt', 'Eine Einstellung folgt direkt auf die andere.', 'Fällt kaum auf; viele schnelle Schnitte erzeugen Tempo und Spannung.'],
    ['blende', 'Überblendung', 'Ein Bild geht langsam in das nächste über.', 'Weicher Übergang; zeigt vergangene Zeit, Traum oder Erinnerung.'],
    ['schwarz', 'Schwarzblende', 'Das Bild wird dunkel, die nächste Szene beginnt daraus.', 'Deutlicher Einschnitt wie ein Kapitelende; Pause oder Zeitsprung.'],
    ['sgs', 'Schuss-Gegenschuss', 'Im Gespräch wird abwechselnd die eine und die andere Figur gezeigt.', 'Dialog; Beziehung oder Konflikt zwischen zwei Figuren.'],
    ['parallel', 'Parallelmontage', 'Zwei Handlungen an verschiedenen Orten werden abwechselnd gezeigt.', 'Gleichzeitigkeit, Vergleich, Spannung (Rettung in letzter Sekunde).'],
    ['rueck', 'Rückblende', 'Die Handlung springt in die Vergangenheit.', 'Erklärt die Vorgeschichte, zeigt Erinnerungen einer Figur.'],
    ['match', 'Match Cut', 'Zwei Einstellungen sind über Form, Bewegung oder Farbe verbunden.', 'Gedankliche Verbindung, oft überraschend oder symbolisch.'],
    ['jump', 'Jump Cut', 'Sprung innerhalb derselben Einstellung, ein Stück Zeit fehlt.', 'Unruhe und Brüche; wirkt modern, hektisch oder verstörend.'],
    ['plan', 'Plansequenz', 'Eine lange Szene in einer Einstellung, ganz ohne Schnitt.', 'Echtzeit und Sog; man kann nicht ausweichen.']],
    svg: (k, A) => fiFrame(fiDefs(A) + ({
      schnitt: () => fiBox(12, 22, 64, 46, `<circle cx="44" cy="45" r="11" fill="${FI.grey}"/>`) + fiBox(84, 22, 64, 46, `<path d="M116 33 128 56H104z" fill="${A}"/>`) + `<path d="M80 14V76" stroke="${A}" stroke-width="2.4"/><path d="M76 12l8 4M76 16l8 -4" stroke="${A}" stroke-width="1.4"/>`,
      blende: () => `<rect x="16" y="18" width="80" height="54" rx="1.5" fill="${FI.grey}" fill-opacity=".35" stroke="${FI.ink}" stroke-width="1.3"/><rect x="64" y="18" width="80" height="54" rx="1.5" fill="${A}" fill-opacity=".3" stroke="${FI.ink}" stroke-width="1.3" stroke-dasharray="3 2"/>`,
      schwarz: () => fiBox(8, 26, 42, 38, `<circle cx="29" cy="45" r="8" fill="${FI.grey}"/>`) + fiBox(59, 26, 42, 38, '', { fill: FI.ink }) + fiBox(110, 26, 42, 38, `<path d="M131 36 140 54H122z" fill="${A}"/>`) + `<path d="M50 45h9M101 45h9" stroke="${FI.grey}" stroke-width="1.4"/>`,
      sgs: () => fiBox(10, 18, 62, 54, fiHead(44, 38, 9, 1, FI.grey)) + fiBox(88, 18, 62, 54, fiHead(116, 38, 9, -1, A)) + fiArrow('M73 40H87', A, true),
      parallel: () => [0, 1, 2, 3].map(i => fiBox(10 + i * 37, i % 2 ? 50 : 14, 30, 24, `<text x="${25 + i * 37}" y="${i % 2 ? 66.5 : 30.5}" font-size="11" font-weight="700" text-anchor="middle" font-family="Arial,sans-serif" fill="${i % 2 ? A : FI.ink}">${i % 2 ? 'B' : 'A'}</text>`)).join('') + `<path d="M40 30 47 54M77 62 84 38M114 30 121 54" stroke="${FI.grey}" stroke-width="1.4" stroke-dasharray="2.5 2"/>`,
      rueck: () => `<path d="M12 64H148" stroke="${FI.ink}" stroke-width="1.6"/>${[30, 60, 90, 120].map(x => `<path d="M${x} 60V68" stroke="${FI.ink}" stroke-width="1.4"/>`).join('')}<circle cx="120" cy="64" r="4" fill="${A}"/>${fiArrow('M118 54Q82 10 46 50', A)}${fiBox(22, 70, 22, 14, '', { fill: '#E8D9BF' })}`,
      match: () => fiBox(10, 18, 60, 54, `<circle cx="40" cy="45" r="13" fill="${A}"/><path d="M27 45h26M40 32c-6 8-6 18 0 26" fill="none" stroke="#fff" stroke-width="1.3"/>`) + fiBox(90, 18, 60, 54, `<circle cx="120" cy="45" r="13" fill="#E9E4D2" stroke="${FI.grey}" stroke-width="1"/><circle cx="115" cy="41" r="2.5" fill="${FI.soft}"/><circle cx="125" cy="50" r="3" fill="${FI.soft}"/>`, { fill: '#2F3A4D' }) + `<path d="M75 41h10M75 49h10" stroke="${FI.ink}" stroke-width="1.8"/>`,
      jump: () => fiBox(10, 18, 62, 54, fiFig(30, 66, 36, FI.grey)) + fiBox(88, 18, 62, 54, fiFig(132, 66, 36, A)) + `<path d="M74 45l5-5v10zM81 45l5-5v10z" fill="${A}"/>`,
      plan: () => fiBox(8, 20, 144, 50, `<path d="M20 62Q60 40 100 58T140 44" fill="none" stroke="${A}" stroke-width="1.4" stroke-dasharray="3 2.5"/>${fiFig(24, 64, 30, A)}`) + fiClock(140, 14, 9, A)
    })[k]()) },
  licht: { label: 'Licht und Farbe', items: [
    ['normal', 'Normalstil', 'Gleichmäßig ausgeleuchtet wie bei Tageslicht.', 'Natürlich, realistisch, unauffällig.'],
    ['highkey', 'High-Key', 'Sehr hell, kaum Schatten.', 'Freundlich, leicht und heiter; manchmal auch steril oder unwirklich.'],
    ['lowkey', 'Low-Key', 'Überwiegend dunkel, harte Schatten, wenige helle Stellen.', 'Geheimnis, Bedrohung, Spannung (Krimi, Horror).'],
    ['gegenlicht', 'Gegenlicht', 'Licht von hinten, die Figur erscheint als Umriss.', 'Silhouette: geheimnisvoll, unnahbar, auch romantisch oder heldenhaft.'],
    ['seiten', 'Hell-Dunkel', 'Seitenlicht: eine Gesichtshälfte liegt im Schatten.', 'Innere Zerrissenheit, Zwiespalt, Spannung.'],
    ['warm', 'Warme Farben', 'Rot-, Orange- und Gelbtöne bestimmen das Bild.', 'Geborgenheit, Nähe, Leidenschaft; auch Hitze oder Gefahr.'],
    ['kalt', 'Kalte Farben', 'Blau-, Grün- und Grautöne bestimmen das Bild.', 'Distanz, Einsamkeit, Kälte, Technik, Melancholie.'],
    ['sw', 'Schwarz-Weiß', 'Farbe ist ganz oder fast ganz entzogen.', 'Vergangenheit, Erinnerung, Ernst; wirkt dokumentarisch.']],
    svg: (k, A) => { const u = filmUid; const g = (id, a, b, rad) => rad ? `<radialGradient id="${id}${u}" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>` : `<linearGradient id="${id}${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
      const bg = (f, defs = '') => `<defs>${defs}</defs><rect x="1" y="1" width="158" height="88" rx="3" fill="${f}"/>`;
      return fiFrame(({
        normal: () => bg('#E6EAF0') + fiBust('#E7C7AF', '#7D8796'),
        highkey: () => bg('#FFFFFF') + fiBust('#FBEDE2', '#E3E7EE', '<circle cx="80" cy="40" r="15" fill="none" stroke="#E8DCD2" stroke-width="1"/>'),
        lowkey: () => bg('#1C1F26') + fiBust('#3A3433', '#23262D', `<path d="M80 25a15 15 0 0 0 0 30a9 15 0 0 1 0-30z" fill="#C9A68E"/><path d="M48 90C50 70 62 63 80 63v27z" fill="#3B3F48"/>`),
        gegenlicht: () => bg(`url(#gl${u})`, g('gl', '#FFF6DA', '#F1B860', true)) + fiBust(FI.ink, FI.ink),
        seiten: () => bg('#8D939E') + fiBust('#E7C7AF', '#4A505B', `<path d="M80 25a15 15 0 0 1 0 30z" fill="#3B3433"/><path d="M80 63c18 0 30 7 32 27H80z" fill="#2E323A"/>`),
        warm: () => bg(`url(#gw${u})`, g('gw', '#F7C45E', '#E06A3B')) + fiBust('#F2C9A0', '#9E3B2A'),
        kalt: () => bg(`url(#gk${u})`, g('gk', '#A9C7DF', '#3F6E8C')) + fiBust('#D8DEE6', '#2F4D63'),
        sw: () => bg('#D2D2D2') + fiBust('#B8B8B8', '#4A4A4A') + Array.from({ length: 9 }, (_, i) => `<path d="M2 ${8 + i * 9.5}H158" stroke="#fff" stroke-opacity=".25" stroke-width=".7"/>`).join('')
      })[k]()); } },
  ton: { label: 'Ton und Musik', items: [
    ['on', 'On-Ton', 'Die Quelle des Tons ist im Bild zu sehen, z. B. eine sprechende Figur.', 'Realistisch; man erlebt die Szene unmittelbar mit.'],
    ['off', 'Off-Ton', 'Der Ton gehört zur Szene, die Quelle ist aber nicht im Bild.', 'Erweitert den Raum über das Bild hinaus; Neugier, Spannung.'],
    ['voice', 'Voice-over', 'Eine Erzählstimme spricht über die Bilder.', 'Erklärt, kommentiert oder zeigt Gedanken; lenkt die Deutung.'],
    ['quelle', 'Musik im Bild', 'Musik, die auch die Figuren hören (Radio, Band, Kopfhörer).', 'Gehört zur erzählten Welt; zeigt Stimmung, Zeit oder Milieu.'],
    ['score', 'Filmmusik', 'Musik, die nur die Zuschauer hören (Score).', 'Lenkt Gefühle, erzeugt Spannung, Trauer oder Freude.'],
    ['leitmotiv', 'Leitmotiv', 'Eine Melodie kehrt bei einer Figur oder einem Thema wieder.', 'Wiedererkennung; kündigt die Figur oder Gefahr an.'],
    ['geraeusch', 'Geräusche', 'Einzelne Geräusche, oft verstärkt (Schritte, Knall, Herzschlag).', 'Lenkt die Aufmerksamkeit, schafft Schreck oder Spannung.'],
    ['atmo', 'Atmo', 'Hintergrundgeräusche eines Ortes (Verkehr, Wald, Stimmengewirr).', 'Macht den Ort glaubwürdig und erzeugt Stimmung.'],
    ['stille', 'Stille', 'Ton und Musik fehlen bewusst.', 'Bedrückend oder feierlich; hebt einen Moment hervor.']],
    svg: (k, A) => { const fr = (inner, x = 40, w = 80) => `<rect x="${x}" y="14" width="${w}" height="62" fill="${FI.sky}" stroke="${FI.ink}" stroke-width="1.4"/>${inner}`;
      return fiFrame(({
        on: () => fr(fiHead(70, 38, 10, 1, FI.grey) + fiWaves(82, 41, 1, A)),
        off: () => fr(fiHead(70, 38, 10, 1, FI.grey)) + fiWaves(146, 42, -1, A) + `<circle cx="146" cy="42" r="4" fill="${A}"/>`,
        voice: () => fr(`<path d="M50 66 70 46 84 58 98 40 112 66z" fill="#C7D3DF"/>`, 50, 96) + `<rect x="17" y="28" width="12" height="22" rx="6" fill="${A}"/><path d="M13 42a10 10 0 0 0 20 0M23 52v10M17 62h12" fill="none" stroke="${FI.ink}" stroke-width="1.5"/>` + fiWaves(33, 40, 1, A, 2),
        quelle: () => fr(`<rect x="62" y="48" width="36" height="22" rx="3" fill="${FI.ink}"/><circle cx="72" cy="59" r="6" fill="${FI.grey}"/><rect x="82" y="53" width="12" height="3" fill="${A}"/><path d="M68 48 80 38" stroke="${FI.ink}" stroke-width="1.4"/>` + fiNote(102, 34, A) + fiNote(90, 28, A, .8)),
        score: () => fr(fiHead(80, 44, 10, 1, FI.grey)) + fiNote(18, 30, A) + fiNote(28, 46, A, .8) + fiNote(132, 30, A) + fiNote(144, 48, A, .8),
        leitmotiv: () => [0, 1, 2].map(i => `<rect x="${8 + i * 50}" y="44" width="44" height="34" fill="${FI.sky}" stroke="${FI.ink}" stroke-width="1.3"/>${fiHead(30 + i * 50, 56, 6, 1, i === 1 ? FI.grey : A)}${fiNote(18 + i * 50, 32, A, .8)}${fiNote(30 + i * 50, 26, A, .8)}`).join(''),
        geraeusch: () => fr(`<path d="M80 22l4 12 11-6-5 12 12 3-12 5 6 11-12-5-3 12-4-12-11 6 5-12-12-3 12-5-6-11 12 5z" fill="${A}"/><path d="M58 70h10M90 70h10" stroke="${FI.grey}" stroke-width="2" stroke-linecap="round"/>`),
        atmo: () => fr(`<path d="M40 76V56h10v-10h8v14h10V42h12v16h8v-8h10v26z" fill="#AEBBCA"/>` + [0, 1, 2, 3, 4].map(i => `<path d="M${46 + i * 15} 26q3 3 0 6M${50 + i * 15} 24q4 5 0 10" fill="none" stroke="${A}" stroke-width="1.1" stroke-opacity=".7"/>`).join('')),
        stille: () => fr(fiHead(80, 44, 10, 1, FI.grey)) + fiSpeaker(140, 30, FI.ink) + `<path d="M128 20 152 42" stroke="${A}" stroke-width="2.2" stroke-linecap="round"/>`
      })[k]()); } },
  komposition: { label: 'Bildkomposition', items: [
    ['drittel', 'Drittelregel', 'Wichtiges steht auf einer Drittellinie, nicht in der Mitte.', 'Spannungsvoll und lebendig; lenkt den Blick.'],
    ['symmetrie', 'Symmetrie', 'Das Bild ist um die Mitte gespiegelt, Linien laufen auf einen Punkt zu.', 'Ordnung, Strenge, Macht; manchmal unheimlich.'],
    ['tiefe', 'Vorder- und Hintergrund', 'Eine Figur steht groß vorn, eine andere klein hinten.', 'Zeigt Abstand, Beziehung oder Machtverhältnis zwischen Figuren.'],
    ['schaerfe', 'Schärfe und Unschärfe', 'Nur ein Teil des Bildes ist scharf.', 'Lenkt die Aufmerksamkeit; das Unscharfe tritt zurück.'],
    ['rahmung', 'Rahmung', 'Ein Tor, Fenster oder Türrahmen umrahmt die Figur im Bild.', 'Enge, Gefangensein oder Beobachtetwerden.'],
    ['blick', 'Blickraum', 'Vor dem Blick der Figur bleibt freier Raum.', 'Lenkt die Erwartung; ohne Blickraum wirkt das Bild beengt.']],
    svg: (k, A) => { const u = filmUid;
      return fiFrame(({
        drittel: () => `<path d="M54 2V88M106 2V88M2 31H158M2 60H158" stroke="${FI.soft}" stroke-width="1" stroke-dasharray="3 2.5"/>` + fiFig(54, 80, 52, A),
        symmetrie: () => `<path d="M2 2 80 42 158 2M2 88 80 42 158 88" fill="none" stroke="${FI.soft}" stroke-width="1.2"/><path d="M60 88 80 42 100 88" fill="${FI.light}"/>` + fiFig(80, 62, 24, A),
        tiefe: () => `<path d="M2 72H158" stroke="${FI.grey}" stroke-width="1"/>` + fiFig(38, 72, 22, FI.grey) + `<path d="M100 90C102 66 112 56 130 56s28 10 30 34z" fill="${A}"/><circle cx="130" cy="34" r="17" fill="${FI.skin}" stroke="${FI.ink}" stroke-width="1"/>`,
        schaerfe: () => `<defs><filter id="fb${u}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter></defs><path d="M2 76H158" stroke="${FI.soft}" stroke-width="1"/>` + fiFig(108, 76, 36, FI.grey, { f: 'fb' + u, op: .8 }) + fiFig(50, 82, 58, A),
        rahmung: () => `<rect x="1" y="1" width="158" height="88" rx="3" fill="#5B6270"/><rect x="56" y="12" width="48" height="76" fill="${FI.sky}"/><rect x="56" y="12" width="48" height="76" fill="none" stroke="#3A3F48" stroke-width="3"/>` + fiFig(80, 82, 44, A),
        blick: () => `<path d="M2 80H158" stroke="${FI.grey}" stroke-width="1"/>` + fiFig(36, 80, 54, A, { nose: 1 }) + `<path d="M48 36H140" stroke="${A}" stroke-width="1.4" stroke-dasharray="3 3"/><path d="M134 31l7 5-7 5" fill="none" stroke="${A}" stroke-width="1.4"/>`
      })[k]()); } },
  zeit: { label: 'Zeitgestaltung', items: [
    ['zeitlupe', 'Zeitlupe', 'Eine Bewegung wird verlangsamt gezeigt.', 'Hebt einen Moment hervor; Dramatik, Schönheit oder Schock.'],
    ['zeitraffer', 'Zeitraffer', 'Ein langer Vorgang wird stark beschleunigt gezeigt.', 'Zeigt Veränderung (Tag und Nacht, Wachstum); wirkt auch komisch.'],
    ['echtzeit', 'Zeitdeckung', 'Die Filmzeit dauert so lange wie die erzählte Zeit.', 'Unmittelbar und spannend; man erlebt alles mit.'],
    ['ellipse', 'Zeitsprung', 'Ein Teil der Handlung wird ausgelassen.', 'Rafft die Handlung; das Weggelassene müssen wir ergänzen.'],
    ['freeze', 'Standbild', 'Das Bild friert ein (Freeze Frame).', 'Hält einen Moment fest, oft am Ende oder bei einer Wende.'],
    ['vor', 'Vorausblende', 'Die Handlung springt in die Zukunft.', 'Weckt Neugier: Wie kommt es dazu?']],
    svg: (k, A) => fiFrame(fiDefs(A) + ({
      zeitlupe: () => `<path d="M10 78H150" stroke="${FI.grey}" stroke-width="1"/>` + [0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${40 + i * 7}" cy="${22 + i * i * 1.1}" r="5" fill="${A}" fill-opacity="${.25 + i * .11}"/>`).join('') + fiClock(122, 40, 14, A, `<path d="M122 31V40l3 2" fill="none" stroke="${A}" stroke-width="1.6" stroke-linecap="round"/>`) + `<text x="122" y="66" font-size="9" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" fill="${FI.ink}">× ½</text>`,
      zeitraffer: () => `<path d="M14 72Q80 -6 146 72" fill="none" stroke="${FI.soft}" stroke-width="1.2" stroke-dasharray="3 2.5"/>` + [[24, 60], [52, 30], [80, 21], [108, 30], [136, 60]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 2 ? 8 : 6}" fill="${i % 2 ? '#F6D98B' : '#F1B860'}" fill-opacity="${i === 2 ? 1 : .55}"/>`).join('') + `<path d="M8 76H152" stroke="${FI.grey}" stroke-width="1.2"/>` + fiArrow('M60 84H100', A),
      echtzeit: () => fiClock(42, 45, 20, A) + `<path d="M72 41h16M72 49h16" stroke="${FI.ink}" stroke-width="2"/><rect x="98" y="25" width="46" height="40" rx="2" fill="${FI.ink}"/>${[0, 1, 2, 3].map(i => `<rect x="${101 + i * 11}" y="28" width="6" height="4" fill="#fff"/><rect x="${101 + i * 11}" y="58" width="6" height="4" fill="#fff"/>`).join('')}<rect x="102" y="35" width="38" height="20" fill="${A}"/>`,
      ellipse: () => `<path d="M10 56H62M98 56H150" stroke="${FI.ink}" stroke-width="2"/><path d="M62 56H98" stroke="${FI.grey}" stroke-width="2" stroke-dasharray="2 4"/>${fiArrow('M60 46Q80 24 100 46', A)}<path d="M64 62l8 8M72 62l-8 8" stroke="${FI.grey}" stroke-width="1.3"/>`,
      freeze: () => fiBox(14, 12, 132, 66, fiFig(64, 64, 42, A) + `<path d="M48 70h32" stroke="${FI.grey}" stroke-width="1.2"/>`, { fill: FI.sky }) + `<rect x="112" y="22" width="7" height="22" rx="1" fill="${FI.ink}"/><rect x="124" y="22" width="7" height="22" rx="1" fill="${FI.ink}"/>`,
      vor: () => `<path d="M12 64H148" stroke="${FI.ink}" stroke-width="1.6"/>${[30, 60, 90, 120].map(x => `<path d="M${x} 60V68" stroke="${FI.ink}" stroke-width="1.4"/>`).join('')}<circle cx="40" cy="64" r="4" fill="${A}"/>${fiArrow('M42 54Q78 10 114 50', A)}${fiBox(110, 70, 26, 14, '', { fill: A, op: .35 })}`
    })[k]()) }
};
const FILM_CATS = Object.keys(FILM_CAT);
const FILM_MODES = [['merke', 'Merkkarten: Bild, Begriff, Erklärung, Wirkung'], ['benennen', 'Benennen: Bild mit Linie für den Begriff'], ['wirkung', 'Wirkung: Bild und Begriff, Linien für die Wirkung'], ['karte', 'Bildkarten: nur Bild und Begriff']];
const filmItem = key => { const [c, k] = String(key).split('_'); const C = FILM_CAT[c]; const it = C && C.items.find(x => x[0] === k); return it ? { key, cat: c, k, label: it[1], def: it[2], wirk: it[3] } : null; };
const filmCat = b => FILM_CAT[b.fk] ? b.fk : b.fk === 'eigene' ? 'eigene' : 'groesse';
// Ausgewählte Karten: in einer Kategorie alle außer den abgewählten, bei „Eigene Auswahl“ nur die angehakten (Reihenfolge des Katalogs)
function filmItems(b) {
  const c = filmCat(b), on = b.on || {};
  const keys = c === 'eigene' ? FILM_CATS.flatMap(x => FILM_CAT[x].items.map(i => x + '_' + i[0])).filter(k => on[k] === true) : FILM_CAT[c].items.map(i => c + '_' + i[0]).filter(k => on[k] !== false);
  let L = keys.map(filmItem).filter(Boolean);
  if (b.mix && (b.fm === 'benennen')) { let s = Number(b.seed) || 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; L = L.map(x => [r(), x]).sort((a, z) => a[0] - z[0]).map(x => x[1]); }
  return L;
}
const filmTitle = b => tfStr(b.title).trim() ? b.title : b.fk === 'storyboard' ? 'Storyboard' : filmCat(b) === 'eigene' ? 'Filmische Mittel' : FILM_CAT[filmCat(b)].label;
// SVG einer Karte; A = Akzentfarbe (#rrggbb). Für den Word-Export mit fester Größe.
function filmSVG(key, A, w, h) {
  const it = filmItem(key); if (!it) return ''; filmUid++;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"${w ? ` width="${w}" height="${h}"` : ''} role="img" aria-label="${esc(it.label)}">${FILM_CAT[it.cat].svg(it.k, A)}</svg>`;
}
async function filmPNG(key, A) {
  const img = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(filmSVG(key, A, 640, 360)));
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 360; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 640, 360); g.drawImage(img, 0, 0, 640, 360);
  return imageBytes(cv.toDataURL('image/png'));
}
const filmCols = b => Math.max(1, Math.min(4, Number(b.cols) || (b.fk === 'storyboard' ? 3 : (b.fm || 'merke') === 'merke' ? 3 : 4)));
const filmLines = b => Math.max(0, Math.min(6, b.lines == null || b.lines === '' ? ((b.fm || 'merke') === 'wirkung' ? 3 : 0) : Number(b.lines) || 0));
// Storyboard
const SB_F = [['g', 'Einstellungsgröße'], ['p', 'Perspektive'], ['k', 'Kamera'], ['t', 'Ton / Musik']];
const sbN = b => Math.max(1, Math.min(12, Number(b.n) || 6));
const sbF = b => { if (!Array.isArray(b.sb)) b.sb = []; while (b.sb.length < sbN(b)) b.sb.push({ eh: '' }); return b.sb.slice(0, sbN(b)); };
const sbFields = b => SB_F.filter(([k]) => (b.f || {})[k] !== false);

function filmHTML(b, ctx) {
  const L = ctx.view && ctx.view.lehrer, A = accOf(ctx.meta || state.sheet.meta).c, cols = filmCols(b);
  const ehH = t => { const x = String(t || '').split('\n').map(s => s.trim()).filter(Boolean); return x.length ? `<div class="tb-eh">${x.map(s => inlineHTML(s)).join('<br>')}</div>` : ''; };
  const head = `<div class="film-h">${inlineHTML(filmTitle(b))}</div>`;
  const rows = (cells) => { const R = []; for (let i = 0; i < cells.length; i += cols) R.push(`<div class="film-row">${cells.slice(i, i + cols).join('')}${'<div></div>'.repeat(Math.max(0, cols - cells.slice(i, i + cols).length))}</div>`); return R.join(''); };
  if (b.fk === 'storyboard') {
    const F = sbFields(b), nl = Math.max(0, Math.min(6, b.lines == null || b.lines === '' ? 2 : Number(b.lines) || 0));
    const cell = (s, i) => `<div class="sb-c"><div class="sb-box"><span class="sb-no">${i + 1}</span>${L && String(s.eh || '').trim() ? ehH(s.eh) : ''}</div>${F.map(([, l]) => `<div class="sb-f"><span>${l}</span><i></i></div>`).join('')}${nl ? `<div class="sb-l">${b.lt === false ? '' : '<span>Handlung, Dialog</span>'}${'<div class="film-ln"></div>'.repeat(nl)}</div>` : ''}</div>`;
    return `<div class="blk blk-film blk-sb" style="--fc:${cols}">${head}${rows(sbF(b).map(cell))}</div>`;
  }
  const fm = b.fm || 'merke', items = filmItems(b), nl = filmLines(b);
  const bank = fm === 'benennen' && b.bank && items.length ? `<div class="film-bank">${items.map(x => x.label).sort((a, z) => a.localeCompare(z, 'de')).map(t => `<span>${esc(t)}</span>`).join('')}</div>` : '';
  const card = (x, i) => {
    const num = fm === 'benennen' || fm === 'wirkung' ? `<span class="film-no">${i + 1}</span>` : '';
    let body = '';
    if (fm === 'benennen') body = (L ? `<div class="film-t film-sol">${esc(x.label)}</div>` : '<div class="film-ln film-ln-t"></div>') + (nl ? (L && b.ehW !== false ? ehH(x.wirk) : '<div class="film-ln"></div>'.repeat(nl)) : '');
    else if (fm === 'wirkung') body = `<div class="film-t">${esc(x.label)}</div>${b.def ? `<div class="film-d">${esc(x.def)}</div>` : ''}${L ? ehH(x.wirk) : '<div class="film-ln"></div>'.repeat(Math.max(1, nl))}`;
    else if (fm === 'karte') body = `<div class="film-t">${esc(x.label)}</div>`;
    else body = `<div class="film-t">${esc(x.label)}</div>${b.def === false ? '' : `<div class="film-d">${esc(x.def)}</div>`}${b.wirk === false ? '' : `<div class="film-w"><b>Wirkung:</b> ${esc(x.wirk)}</div>`}${nl ? '<div class="film-ln"></div>'.repeat(nl) : ''}`;
    return `<div class="film-c"><div class="film-p">${num}${filmSVG(x.key, A)}</div>${body}</div>`;
  };
  return `<div class="blk blk-film fm-${fm}" style="--fc:${cols}">${head}${bank}${items.length ? rows(items.map(card)) : '<div class="img-empty">Keine Karte ausgewählt</div>'}</div>`;
}
const filmSummary = b => b.fk === 'storyboard' ? `Storyboard · ${sbN(b)} Bilder` : `${filmCat(b) === 'eigene' ? 'Eigene Auswahl' : FILM_CAT[filmCat(b)].label} · ${filmItems(b).length} Karten · ${(FILM_MODES.find(m => m[0] === (b.fm || 'merke')) || FILM_MODES[0])[1].split(':')[0]}`;

function filmEditor(b) {
  if (b.fk === 'storyboard') {
    return `${fText('title', 'Überschrift', b.title, 'Storyboard')}
      <div class="row">${fSelect('n', 'Bilder', sbN(b), Array.from({ length: 12 }, (_, i) => [i + 1, String(i + 1)]))}${fSelect('cols', 'Je Zeile', filmCols(b), [[2, '2'], [3, '3'], [4, '4']])}<label class="f narrow"><span>Linien je Bild</span><input type="number" min="0" max="6" data-k="lines" value="${esc(b.lines == null ? 2 : b.lines)}"></label></div>
      <div class="chks">${SB_F.map(([k, l]) => fCheck('f.' + k, l, (b.f || {})[k] !== false)).join('')}${fCheck('lt', 'Linien mit „Handlung, Dialog“ beschriften', b.lt !== false)}</div>
      ${sbF(b).map((s, i) => fArea(`sb.${i}.eh`, `Bild ${i + 1}: Erwartung (nur Lehrerfassung)`, s.eh, 2, 'z. B. Halbnah, Untersicht: Olimpia am Fenster', 'eh-area')).join('')}
      <small class="hint">Die Schülerfassung hat leere Bildfelder. Die Erwartungen stehen in der Lehrerfassung im Bildfeld.</small>`;
  }
  const c = filmCat(b), on = b.on || {}, fm = b.fm || 'merke';
  const box = cat => `<div class="film-ed-c"><div class="vit-ed-h">${FILM_CAT[cat].label}</div><div class="chks">${FILM_CAT[cat].items.map(i => { const k = cat + '_' + i[0]; return fCheck('on.' + k, i[1], c === 'eigene' ? on[k] === true : on[k] !== false); }).join('')}</div></div>`;
  return `<div class="row">${fSelect('fk', 'Bereich', c, [...FILM_CATS.map(k => [k, FILM_CAT[k].label]), ['eigene', 'Eigene Auswahl aus allen Bereichen']])}${fSelect('fm', 'Art', fm, FILM_MODES.map(([v, l]) => [v, l.split(':')[0]]))}</div>
    <small class="hint">${esc((FILM_MODES.find(m => m[0] === fm) || FILM_MODES[0])[1])}</small>
    ${fText('title', 'Überschrift', b.title, FILM_CAT[c] ? FILM_CAT[c].label : 'Filmische Mittel')}
    <div class="row">${fSelect('cols', 'Karten je Zeile', filmCols(b), [[2, '2'], [3, '3'], [4, '4']])}<label class="f narrow"><span>${fm === 'merke' ? 'Notizlinien' : 'Linien für die Wirkung'}</span><input type="number" min="0" max="6" data-k="lines" value="${esc(filmLines(b))}"></label></div>
    <div class="chks">${fm === 'merke' ? fCheck('def', 'Erklärung zeigen', b.def !== false) + fCheck('wirk', 'Wirkung zeigen', b.wirk !== false) : ''}${fm === 'wirkung' ? fCheck('def', 'Erklärung zeigen', !!b.def) : ''}${fm === 'benennen' ? fCheck('bank', 'Wortspeicher mit den Begriffen', !!b.bank) + fCheck('mix', 'Reihenfolge mischen', !!b.mix) : ''}</div>
    ${c === 'eigene' ? FILM_CATS.map(box).join('') : box(c)}
    <small class="hint">${fm === 'merke' || fm === 'karte' ? 'Die Wirkung ist eine typische Deutung. Im Film entscheidet immer der Zusammenhang.' : 'In der Lehrerfassung stehen die Begriffe bzw. typischen Wirkungen als Erwartung.'}</small>`;
}
