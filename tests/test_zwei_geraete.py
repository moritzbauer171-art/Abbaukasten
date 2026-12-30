"""Zwei Geräte, ein Konto: Was eines in den Einstellungen ändert, überschreibt nicht, was das andere inzwischen geändert hat."""
KONTO = "() => { const r = (JSON.parse(localStorage.fakedb || '{}').ab_einstellungen || [])[0]; return r ? r.data : null; }"
ZG = "k => (k.klassen || []).map(x => x.zg)"
def zwei(lw):
    a = lw.open(); a.wait_for_function("__S.klReady && Array.isArray(__S.prefs.klassen) && __S.prefs.klassen.length", timeout=15000); a.evaluate("__PF()"); a.wait_for_timeout(700)
    b = lw.open(); b.wait_for_function("__S.klReady && Array.isArray(__S.prefs.klassen) && __S.prefs.klassen.length", timeout=15000); a.wait_for_timeout(3200); return a, b
def merk(pg, js): pg.evaluate(f"(() => {{ const P = __S.prefs; {js}; __PF(); }})()"); pg.wait_for_timeout(900)

def test_verschiedene_einstellungen_bleiben_beide(lw):
    a, b = zwei(lw); lw.wand(a); a.wait_for_timeout(900); assert [k.get('zg') for k in a.evaluate(KONTO)['klassen']][0] == 'wand'
    # Das iPad kennt den alten Stand noch und speichert etwas anderes
    merk(b, "P.tagplan = { gk: { 1: [{ i: 'a', t: 'Mathe', b: 'zahlen' }] } }; P.noTime = { gk: true }"); K = a.evaluate(KONTO); assert [k.get('zg') for k in K['klassen']][0] == 'wand' and K['noTime'] == {'gk': True}
    assert b.evaluate("__S.prefs.klassen[0].zg") == 'wand'  # und übernimmt dabei, was dort neu ist
    # Danach wieder der Rechner: Er nimmt die Änderung vom iPad mit
    a.wait_for_timeout(3200); merk(a, "P.presMode = { gk: 'tafel' }"); K = a.evaluate(KONTO); assert K['noTime'] == {'gk': True} and K['presMode'] == {'gk': 'tafel'} and [k.get('zg') for k in K['klassen']][0] == 'wand'
    # Gelöschtes bleibt gelöscht, Umbenanntes bleibt umbenannt
    b.wait_for_timeout(3200); merk(b, "delete P.noTime"); merk(b, "P.klassen = P.klassen.map((k, i) => (i ? k : { ...k, label: 'Kurs 11' })); __AK()"); a.wait_for_timeout(3200); merk(a, "P.presMode = { gk: 'folien' }"); K = a.evaluate(KONTO)
    assert 'noTime' not in K and K['klassen'][0]['label'] == 'Kurs 11' and K['presMode'] == {'gk': 'folien'}; assert not lw.errs, lw.errs

def test_beide_aendern_dasselbe(lw):
    # Dieselbe Einstellung auf beiden Geräten: die spätere gilt, wie bisher
    a, b = zwei(lw); merk(a, "P.presMode = { gk: 'tafel' }"); merk(b, "P.presMode = { gk: 'folien' }"); assert a.evaluate(KONTO)['presMode'] == {'gk': 'folien'}
    a.wait_for_timeout(3200); merk(a, "P.noTime = { gk: true }"); K = a.evaluate(KONTO); assert K['presMode'] == {'gk': 'folien'} and K['noTime'] == {'gk': True} and a.evaluate("__S.prefs.presMode.gk") == 'folien'; assert not lw.errs, lw.errs

def test_ohne_netz_kein_alter_stand(lw):
    # Kommt der Stand nur aus der Offline-Kopie, wird nichts davon übernommen: Sie kann älter sein als das, was hier steht
    a, b = zwei(lw); merk(a, "P.presMode = { gk: 'tafel' }"); a.wait_for_timeout(3200); a.evaluate("window.__alt = navigator.onLine"); a.evaluate("(() => { const r = __BE().base || __BE(); r.loadPrefs = async () => { throw new Error('offline'); }; })()"); merk(a, "P.noTime = { gk: true }"); assert a.evaluate("[__S.prefs.presMode.gk, __S.prefs.noTime.gk]") == ['tafel', True]
    lw.errs.clear()

def test_neues_geraet_kennt_die_ordner_neuer_klassen(lw):
    # Klasse und Ordner sind auf einem anderen Gerät entstanden; hier gibt es noch keine Kopie davon
    a, b = zwei(lw); b.close(); merk(a, "P.klassen = [{ ...P.klassen[0], id: 'k-8b', label: '8b', course: 'Deutsch 8b' }, ...P.klassen]; P.folders = [{ id: 'f1', klasse: 'k-8b', name: 'Lyrik' }]; P.place = { x: 'f1' }")
    for _ in range(4):  # eine neue file://-Seite sieht den gemeinsamen Speicher manchmal erst beim zweiten Anlauf
        a.evaluate("localStorage.removeItem('abw.klassen')"); c = lw.open()
        try: c.wait_for_function("__S.klReady && __S.prefs.folders.length", timeout=6000); break
        except Exception: c.close()
    assert [f['klasse'] for f in c.evaluate("__S.prefs.folders")] == ['k-8b']; assert not lw.errs, lw.errs
