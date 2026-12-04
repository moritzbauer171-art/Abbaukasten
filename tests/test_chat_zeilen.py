"""Zeilenangaben per Klick im Chat: Klick auf eine Zeile in der Blase, Einfügen in die Aufgabe, Angabe wandert mit."""
LONG = 'Das ist eine längere Nachricht, die über mehrere Zeilen in der Blase laufen soll, damit man etwas sieht. '

def setup(lw):
    pg = lw.open(); lw.new_lesson(pg)
    msgs = [{'p': i % 2, 't': 'Start%d ' % i + (LONG * (1 + i % 2)).strip() + ' Ende%d' % i, 'z': '12:0%d' % i} for i in range(6)]
    lw.setup(pg, [{'id': 'c1', 'type': 'chat', 'title': 'Chat', 'style': 'gruen', 'people': [{'n': 'Lou'}, {'n': 'My AI'}], 'head': {'name': 'My AI'}, 'msgs': msgs, 'opt': {'ln': True}},
                  {'id': 't1', 'type': 'tasks', 'title': '', 'items': [{'text': 'Belegen Sie', 'soz': 'ea'}]}])
    pg.wait_for_timeout(1200)
    return pg

def click_msg(pg, mi, which='first'):
    # Mitte der ersten bzw. letzten Textzeile der Nachricht anklicken
    pt = pg.evaluate(f"""(() => {{ const t = document.querySelector('#pages .blk-chat .ch-m[data-mi="{mi}"] .ch-t'); const r = document.createRange(); r.selectNodeContents(t);
      const R = [...r.getClientRects()].filter(x => x.width > 1); const x = R[{'0' if which == 'first' else 'R.length - 1'}]; return [x.left + Math.min(20, x.width / 2), x.top + x.height / 2]; }})()""")
    pg.mouse.click(*pt); pg.wait_for_timeout(300)

def test_klick_und_einfuegen(lw):
    pg = setup(lw)
    m = pg.evaluate("__CZ.ln().c1"); assert m['0'][0] == 1 and m['1'][0] == m['0'][1] + 1, m
    pg.evaluate("Object.assign(__CZ.lf(), { bid: 't1', k: 'items.0.text', pos: 11, end: 11 })")
    click_msg(pg, 1, 'first')
    assert pg.locator('#zlpop').count() == 1
    a = m['1'][0]; assert pg.locator('#zlpop .gl-term').inner_text() == f'(Z. {a})'
    click_msg(pg, 1, 'last')
    b = m['1'][1]; assert pg.locator('#zlpop .gl-term').inner_text() == f'(Z. {a}–{b})'
    assert pg.locator('#pages .ch-m.zsel').count() == 1
    pg.locator('#zlpop [data-zl="ins"]').click(); pg.wait_for_timeout(600)
    t = pg.evaluate("__S.sheet.blocks.find(b => b.id === 't1').items[0].text")
    assert t == f'Belegen Sie (Z. {a}–{b})', t
    # Text vor der Stelle wird länger → Angabe wandert mit
    pg.evaluate("""(() => { const b = __S.sheet.blocks.find(b => b.id === 'c1'); b.msgs[0].t = b.msgs[0].t + ' Hier kommt noch viel mehr Text hinzu, ganz anders formuliert als der Rest, sodass sich alles deutlich nach unten verschiebt und neue Zeilen entstehen, mindestens drei oder vier.'; __RE(); __RP(); })()""")
    pg.wait_for_timeout(1500)
    m2 = pg.evaluate("__CZ.ln().c1"); assert m2['1'][0] > a
    t = pg.evaluate("__S.sheet.blocks.find(b => b.id === 't1').items[0].text")
    assert t == f"Belegen Sie (Z. {m2['1'][0]}–{m2['1'][1]})", (t, m2)

def test_randnummer_und_ohne_zeilen(lw):
    pg = setup(lw)
    pg.locator('#pages .ch-lnn').first.click(); pg.wait_for_timeout(300)
    assert pg.locator('#zlpop .gl-term').inner_text() == '(Z. 5)'
    pg.keyboard.press('Escape'); pg.evaluate("__CZ.close()")
    pg.evaluate("__S.sheet.blocks[0].opt.ln = false; __RE(); __RP()"); pg.wait_for_timeout(800)
    click_msg(pg, 1)
    assert pg.locator('#zlpop').count() == 0
