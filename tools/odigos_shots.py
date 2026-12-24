"""Βγάζει ΑΥΤΟΜΑΤΑ τις εικόνες του οδηγού από την πραγματική εφαρμογή (ek/pinakas.html).
Καλείται από tools/build_odigos.py. Αν αλλάξει η εμφάνιση του πίνακα, οι εικόνες ανανεώνονται μόνες τους."""
import os, math
OUT = os.path.join(os.path.dirname(__file__), '..', 'ek', 'odigos')

def shot(pg, name, clip=None, full=False):
    pg.screenshot(path=os.path.join(OUT, name + '.jpg'), type='jpeg', quality=84, clip=clip)

def badges(pg, items):
    """Βάζει αριθμημένες κουκκίδες πάνω σε στοιχεία της οθόνης (θέση από το DOM, άρα ακολουθούν τυχόν αλλαγές)."""
    pg.evaluate("""items=>{document.querySelectorAll('.odg-b').forEach(e=>e.remove());
      items.forEach(([sel,n,dx,dy])=>{const e=document.querySelector(sel);if(!e)return;const r=e.getBoundingClientRect();
        const b=document.createElement('div');b.className='odg-b';b.textContent=n;
        b.style.cssText='position:fixed;z-index:99999;width:26px;height:26px;border-radius:50%;background:#e11d48;color:#fff;font:800 15px system-ui;display:grid;place-items:center;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);pointer-events:none;left:'+(r.left+(dx??r.width/2)-13)+'px;top:'+(r.top+(dy??r.height/2)-13)+'px';
        document.body.appendChild(b)})}""", items)

def clear_badges(pg):
    pg.evaluate("document.querySelectorAll('.odg-b').forEach(e=>e.remove())")

def draw(pg, pts, steps=1):
    pg.mouse.move(*pts[0]); pg.mouse.down()
    for p in pts[1:]: pg.mouse.move(*p, steps=steps)
    pg.mouse.up()

def run(pw, base):
    os.makedirs(OUT, exist_ok=True)
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=1)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(base + '/ek/pinakas.html'); pg.wait_for_timeout(900)
    pk = 'window.__pk'
    cvb = pg.locator('#cv').bounding_box()
    X = lambda x: cvb['x'] + x; Y = lambda y: cvb['y'] + y

    # ---------- 1. κύρια οθόνη ----------
    pg.evaluate(pk + ".setTool('pen')"); pg.wait_for_timeout(100)
    draw(pg, [(X(140), Y(160)), (X(180), Y(120)), (X(230), Y(190)), (X(290), Y(120)), (X(340), Y(170))], 4)
    pg.evaluate(pk + ".setTool('text')"); pg.mouse.click(X(140), Y(230))
    pg.keyboard.type('Καλημέρα, τάξη!'); pg.evaluate("document.querySelector('#ted').blur()"); pg.wait_for_timeout(250)
    pg.evaluate(pk + ".setTool('shape');" + pk + ".S.shape='cube';" + pk + ".ui()")
    pg.click('#tgt button[data-t=f]'); pg.click('.sw[data-c="#facc15"]')
    draw(pg, [(X(640), Y(120)), (X(860), Y(300))], 5)
    pg.evaluate(pk + ".setTool('sel')"); pg.mouse.click(X(700), Y(260))
    for c, p in (('#22c55e', (700, 135)), ('#3b82f6', (850, 200)), ('#ef4444', (700, 260))):
        pg.click('.sw[data-c="%s"]' % c); pg.mouse.click(X(p[0]), Y(p[1]))
    pg.mouse.click(X(500), Y(560)); pg.evaluate(pk + ".setTool('pen')"); pg.wait_for_timeout(4500)
    badges(pg, [('#bFile', 1, None, 44), ('#bIns', 2, None, 44), ('#bTools', 3, None, 44), ('#bBg', 4, None, 44), ('#bUndo', 5, None, 44), ('#bSort', 6, None, 44), ('#bZr', 7, None, 44), ('#qb', 8, 12, 56), ('#props', 9, 10, 14), ('#tools', 10, -14, 40), ('#favs', 11, 6, 2), ('#bin', 12, 62, 4)])
    shot(pg, 'ekrani'); clear_badges(pg)

    # ---------- 2. μενού γρήγορων εργαλείων ----------
    nb = pg.locator('#qb').bounding_box()
    for i, nm in enumerate(['organa', 'parousiasi', 'taxi', 'organosi']):
        pg.click('#qb .qgrp >> nth=%d >> .qgh' % i); pg.wait_for_timeout(180)
        pop = pg.locator('#qb .qgrp.open .qpop').bounding_box()
        shot(pg, 'menu_' + nm, clip={'x': max(0, pop['x'] - 170), 'y': nb['y'] - 2, 'width': 520, 'height': pop['y'] + pop['height'] - nb['y'] + 8})
        pg.keyboard.press('Escape'); pg.mouse.click(X(900), Y(500)); pg.wait_for_timeout(100)

    # ---------- 3. όργανα πάνω στον πίνακα ----------
    pg.evaluate(pk + ".setTool('sel')")
    pg.click('#qb .qgrp >> nth=0 >> .qgh'); pg.click('.qt[data-q=ruler]'); pg.wait_for_timeout(150)
    pg.click('#qb .qgrp >> nth=0 >> .qgh'); pg.click('.qt[data-q=protr]'); pg.wait_for_timeout(300)
    shot(pg, 'organa_pinaka')
    pg.evaluate(pk + ".sel=[];" + pk + ".pages[0].objs=[]"); 

    # ---------- 4. πληκτρολόγιο ----------
    pg.reload(); pg.wait_for_timeout(900)
    pg.evaluate(pk + ".setTool('text')"); cvb = pg.locator('#cv').bounding_box()
    pg.mouse.click(cvb['x'] + 100, cvb['y'] + 80)
    pg.click('#qb .qk'); pg.wait_for_timeout(250)
    for t in ['⇧', 'Κ', 'α', 'λ', 'η', 'μ', '΄', 'ε', 'ρ', 'α']:
        pg.click('#osk button:text-is("%s")' % t)
    pg.click('#osk button:has-text("Πλήρες")'); pg.wait_for_timeout(250)
    for t in ['1', '2', '+', '3']:
        pg.locator('#osk button:text-is("%s")' % t).last.click()
    shot(pg, 'pliktrologio')
    pg.click('#osk .oh button:text-is("✕")')

    # ---------- 5. γεωμετρία ----------
    pg.reload(); pg.wait_for_timeout(900)
    pg.click('#qb .qgrp >> nth=0 >> .qgh'); pg.click('.qt[data-q=geo]'); pg.wait_for_timeout(1800)
    fr = pg.frame_locator('iframe').first
    fr.locator('button:has-text("Σχήματα με διαστάσεις")').click()
    fr.locator('select').select_option('rtri'); fr.locator('button:text-is("✔ Δημιουργία")').click()
    fr.locator('button:has-text("Σχήματα με διαστάσεις")').click()
    fr.locator('button:has-text("Μοιρογνωμόνιο")').click(); fr.locator('button:has-text("Χάρακας")').click()
    pg.wait_for_timeout(300); shot(pg, 'geometria')

    # ---------- 5b. γεωμετρία 3D ----------
    pg.reload(); pg.wait_for_timeout(900)
    pg.click('#qb .qgrp >> nth=0 >> .qgh'); pg.click('.qt[data-q=geo3]'); pg.wait_for_timeout(1800)
    fr = pg.frame_locator('iframe').first
    for t in ('pyr', 'cyl'):
        fr.locator('select').first.select_option(t); fr.locator('button:has-text("Προσθήκη")').click(); pg.wait_for_timeout(150)
    pg.wait_for_timeout(300); shot(pg, 'geometria3d')

    # ---------- 5c. βελονοπίνακας ----------
    pg.reload(); pg.wait_for_timeout(900)
    pg.click('#qb .qgrp >> nth=0 >> .qgh'); pg.click('.qt[data-q=bel]'); pg.wait_for_timeout(1800)
    fr = pg.frame_locator('iframe').first
    bb = fr.locator('canvas.geo-cv').bounding_box(); Wc, Hc = bb['width'], bb['height']
    sc = min((Wc - 68) / 10, (Hc - 68) / 10); ox0 = Wc / 2 - 5 * sc; oy0 = Hc / 2 - 5 * sc
    for (i, j) in [(2, 2), (7, 2), (7, 6), (2, 6), (2, 2)]:
        pg.mouse.click(bb['x'] + ox0 + i * sc, bb['y'] + oy0 + j * sc); pg.wait_for_timeout(60)
    pg.wait_for_timeout(300); shot(pg, 'belonopinakas')

    # ---------- 6. μοίρασμα οθόνης ----------
    pg.reload(); pg.wait_for_timeout(900)
    pg.click('#qb .qgrp >> nth=1 >> .qgh'); pg.click('.qt[data-q=split]'); pg.wait_for_timeout(400)
    shot(pg, 'moirasma')

    # ---------- 7. πρόγραμμα ημέρας (εργαλείο οργάνωσης) ----------
    pg.reload(); pg.wait_for_timeout(900)
    pg.click('#qb .qgrp >> nth=3 >> .qgh'); pg.click('.qt[data-q=sched]'); pg.wait_for_timeout(1800)
    shot(pg, 'programma')

    # ---------- 8. εργαλεία τάξης (κλήρωση + ζάρι) ----------
    pg.reload(); pg.wait_for_timeout(900)
    pg.click('#qb .qgrp >> nth=2 >> .qgh'); pg.click('.qt[data-q=dice]'); pg.wait_for_timeout(500)
    pg.click('#qb .qgrp >> nth=2 >> .qgh'); pg.click('.qt[data-q=timer]'); pg.wait_for_timeout(500)
    shot(pg, 'taxi')
    b.close()
    return errs
