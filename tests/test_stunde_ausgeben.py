"""Ganze Stunde ausgeben: standardmäßig nur Präsentation und Arbeitsblätter; Lehrerfassung nur bei Erwartungen; Word/digital auf Wunsch."""
import zipfile

def setup(lw):
    pg = lw.open(); lw.new_lesson(pg)
    pg.evaluate("""() => { const P = __S.sheet; P.meta.title = 'Eins'; P.blocks = [{ id: 't1', type: 'tasks', title: '', items: [{ text: 'Lies den Text.', eh: 'Hauptaussage benennen' }] }];
      P.abs = [{ id: 'a1', active: true }, { id: 'a2', meta: { nr: '2', title: 'Zwei' }, zrefs: [], blocks: [{ id: 't2', type: 'tasks', title: '', items: [{ text: 'Notiere Fragen.' }] }] }];
      P.abActive = 0; P.stunde = { title: 'Probe' }; __RE(); __RP(); }""")
    pg.wait_for_timeout(600); return pg

def run(pg, tmp_path):
    pg.locator('#editor [data-act="abx-out"]').first.click(); pg.wait_for_timeout(500)
    li = pg.locator('#dlg-root .out-whole li').all_inner_texts()
    with pg.expect_download(timeout=120000) as d:
        pg.locator('#dlg-root [data-act="out-stunde"]').click()
    p = tmp_path / 'st.zip'; d.value.save_as(p)
    return li, sorted(n.split('/')[-1] for n in zipfile.ZipFile(p).namelist() if not n.endswith('/'))

def test_standard(lw, tmp_path):
    pg = setup(lw)
    li, names = run(pg, tmp_path)
    assert any('Lehrerfassung' in x for x in li) and not any('Word' in x for x in li), li
    assert any(n.endswith('_Praesentation.pptx') for n in names), names
    # PDFs brauchen html2canvas (in der Testumgebung oft nicht vorhanden); geprüft wird, was davon unabhängig ist
    assert sum('Erwartungshorizont' in n for n in names) == 1 and any(n.startswith('0') and 'Eins_Erwartungshorizont' in n for n in names), names
    assert sum('Lehrerfassung' in x for x in li) == 1, li
    assert not any(n.endswith('.docx') or n.endswith('_digital.html') for n in names), names

def test_mit_word(lw, tmp_path):
    pg = setup(lw)
    pg.locator('#editor [data-act="abx-out"]').first.click(); pg.wait_for_timeout(500)
    pg.locator('#dlg-root input[data-whole="word"]').check(); pg.wait_for_timeout(300)
    assert pg.evaluate("JSON.parse(localStorage.getItem('abw.whole')).word") is True
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    li, names = run(pg, tmp_path)
    assert sum(n.endswith('.docx') for n in names) == 2, names

def test_zusatzmaterial_nur_auf_wunsch(lw, tmp_path):
    pg = setup(lw)
    pg.evaluate("() => { __S.sheet.blocks[0].items[0].tips = ['Lies den ersten Absatz zweimal.']; __S.sheet.blocks[0].items[0].eh = ''; __RE(); __RP(); }"); pg.wait_for_timeout(400)
    li, names = run(pg, tmp_path)
    assert not any('Tippkarten' in x or 'Inhaltsliste' in x or 'Lehrerfassung' in x for x in li), li
    assert not any('Inhalt.txt' in n or 'Erwartungshorizont' in n for n in names), names
    pg.locator('#editor [data-act="abx-out"]').first.click(); pg.wait_for_timeout(500)
    cb = pg.locator('#dlg-root input[data-whole="extra"]'); assert cb.count() == 1 and 'Tippkarten' in pg.locator('#dlg-root .out-whole').inner_text()
    cb.check(); pg.wait_for_timeout(300); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    li, names = run(pg, tmp_path)
    assert any('Tippkarten' in x for x in li) and any('Inhaltsliste' in x for x in li), li
    assert any(n == '00_Inhalt.txt' for n in names), names
