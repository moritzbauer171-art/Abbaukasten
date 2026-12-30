"""Vom iPad aus starten: Klassenbildschirm oder Stunde nach vorn holen, ohne zum Rechner zu gehen."""
from test_companion_layout import T

BL = [{'id': 't1', 'type': 'tasks', 'title': '', 'items': [T('Lies den Text.'), T('Vergleiche.')]}]
def rechner(lw):
    pg = lw.open(); lw.grundschule(pg)
    for t in ['Der Igel', 'Im Wald']: lw.new_lesson(pg); lw.setup(pg, BL, title=t); pg.evaluate('__SV()'); pg.wait_for_timeout(700)
    return pg
def pad_auf(lw, g=(1180, 820)): pad = lw.open('?tafel', viewport={'width': g[0], 'height': g[1]}); return pad

def test_klassenbildschirm_und_stunde_vom_ipad(lw):
    pg = rechner(lw); pad = pad_auf(lw); pad.wait_for_selector('.vg-kl button', timeout=12000); pad.wait_for_selector('.vg-st:not(.offen)', timeout=8000); pad.wait_for_function("document.querySelector('.vg-kl b').textContent === '2a'", timeout=8000)
    assert pad.locator('.vg-kl b').all_inner_texts()[0] == '2a' and pad.locator('.vg-st.offen b').inner_text() == 'Im Wald' and 'Der Igel' in pad.locator('.vg-sts').inner_text()
    pad.click('.vg-kl button >> nth=0'); pad.wait_for_selector('.lfc-prw .tw', timeout=10000); assert pg.locator('.pr.pr-ohne').count() == 1 and pg.locator('.pro-klw select option:checked').inner_text() == '2a'
    # Mitten im Klassenbildschirm zu einer anderen Stunde
    pad.click('[data-l="menu"]'); pad.click('[data-l="wahl"]'); pad.wait_for_selector('.lfc-vgb .vg-st:not(.offen)', timeout=8000); assert pad.locator('.vg-kl [aria-current="true"]').count() == 1
    pad.locator('.lfc-vgb .vg-st', has_text='Der Igel').click(); pad.wait_for_selector('.lfc-sl .pr-slide', timeout=12000); pg.wait_for_timeout(600)
    assert pg.locator('.pr').count() == 1 and pg.locator('.pr.pr-ohne').count() == 0 and pg.evaluate("__S.sheet.meta.title") == 'Der Igel' and pad.locator('.lfc-ovl').is_hidden() and pad.locator('[data-nav="next"]').is_visible()
    # Beenden: Die Auswahl ist wieder da
    pad.click('[data-l="menu"]'); pad.click('[data-l="ende"]'); pad.wait_for_selector('.vg-kl button', timeout=9000); assert pg.locator('.pr').count() == 0
    pad.click('.vg-st.offen'); pad.wait_for_selector('.lfc-sl .pr-slide', timeout=12000); assert pg.locator('.pr').count() == 1
    assert not lw.errs, lw.errs

def test_klasse_wechseln_vom_ipad(lw):
    pg = rechner(lw); pad = pad_auf(lw, (390, 844)); pad.wait_for_selector('.vg-kl button', timeout=12000); pad.click('.vg-kl button >> nth=0'); pad.wait_for_selector('.lfc-prw .tw', timeout=10000)
    pad.click('[data-l="menu"]'); pad.click('[data-l="wahl"]'); pad.wait_for_selector('.lfc-vgb .vg-kl button', timeout=8000); n = pad.locator('.lfc-vgb .vg-kl b').nth(1).inner_text(); pad.click('.lfc-vgb .vg-kl button >> nth=1'); pg.wait_for_function("n => { const o = document.querySelector('.pro-klw select'); return o && o.selectedOptions[0].textContent === n; }", arg=n, timeout=9000)
    pad.wait_for_timeout(1500); assert pad.locator('.lfc-ovl').is_hidden() and pad.locator('.lfc-bed').is_visible()
    assert not lw.errs, lw.errs

def test_ohne_rechner_steht_wie_es_geht(lw):
    pad = pad_auf(lw); pad.wait_for_selector('.lfc-wait', timeout=12000); pad.wait_for_timeout(4000); assert 'LehrWerk am Rechner offen' in pad.locator('.lfc-wait').inner_text() and pad.locator('.vg').count() == 0
