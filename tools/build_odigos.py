#!/usr/bin/env python3
"""Φτιάχνει τον «Οδηγό χρήσης ψηφιακού πίνακα» (PDF) από ek/odigos-pinaka.html.

ΤΡΕΞΕ ΤΟ ΚΑΘΕ ΦΟΡΑ που αλλάζει ο πίνακας ή τα εργαλεία:
    python3 tools/build_odigos.py

Βήματα:
 1. Σηκώνει τοπικό server και βγάζει ξανά τις εικόνες (ek/odigos/*.jpg) από την πραγματική εφαρμογή.
 2. Γεμίζει αυτόματα την ημερομηνία και τη λίστα εργαλείων της σελίδας «Εργαλεία».
 3. Ελέγχει ΚΑΛΥΨΗ: ό,τι κουμπί/εργαλείο υπάρχει στην εφαρμογή και δεν αναφέρεται στον οδηγό, εμφανίζεται ως προειδοποίηση.
 4. Φτιάχνει το PDF (A4, σελιδοδείκτες, περιεχόμενα με αριθμούς σελίδων) σε ek/odigos-pinaka.pdf.
"""
import os, re, sys, time, subprocess, unicodedata, datetime, threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.dirname(__file__))
import odigos_shots

GUIDE = os.path.join(ROOT, 'ek', 'odigos-pinaka.html')
PDF = os.path.join(ROOT, 'ek', 'odigos-pinaka.pdf')
PORT = 8791
MONTH = ['Ιανουαρίου', 'Φεβρουαρίου', 'Μαρτίου', 'Απριλίου', 'Μαΐου', 'Ιουνίου', 'Ιουλίου', 'Αυγούστου', 'Σεπτεμβρίου', 'Οκτωβρίου', 'Νοεμβρίου', 'Δεκεμβρίου']


def serve():
    class S(socketserver.TCPServer): allow_reuse_address = True
    srv = S(('127.0.0.1', PORT), type('H', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a, **k: None, '__init__': lambda self, *a, **k: http.server.SimpleHTTPRequestHandler.__init__(self, *a, directory=ROOT, **k)}))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def norm(t):
    t = unicodedata.normalize('NFD', t.lower())
    t = ''.join(c for c in t if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^0-9a-zα-ω]+', ' ', t.replace('ς', 'σ')).strip()


def esc(t):
    return t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def collect(pw):
    """Διαβάζει από τις σελίδες τα ονόματα των εργαλείων (για λίστα και έλεγχο κάλυψης)."""
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1440, 'height': 900})
    pg.goto('http://127.0.0.1:%d/ergaleia.html' % PORT); pg.wait_for_timeout(800)
    tools = pg.evaluate("TOOLS.map(t=>({id:t.id,g:t.g,icon:t.icon||'',title:t.title,desc:t.desc||''}))")
    groups = pg.evaluate("GROUPS.map(g=>g[0])")
    pg.goto('http://127.0.0.1:%d/ek/pinakas.html' % PORT); pg.wait_for_timeout(900)
    app = {
        'quickbar': pg.evaluate("[...document.querySelectorAll('#qb .qt')].map(e=>(e.getAttribute('title')||e.textContent).trim())"),
        'groups': pg.evaluate("[...document.querySelectorAll('#qb .qgh')].map(e=>e.textContent.trim())"),
        'drawing': pg.evaluate("[...document.querySelectorAll('#tools button')].map(e=>e.textContent.replace(/[^\\p{L}\\s]/gu,'').trim())"),
        'topbar': pg.evaluate("[...document.querySelectorAll('.top button, header button, #top button')].map(e=>(e.getAttribute('title')||e.textContent).trim()).filter(Boolean)"),
        'shapes': pg.evaluate("[...document.querySelectorAll('#shapes button')].map(e=>(e.getAttribute('title')||'').trim()).filter(Boolean)"),
    }
    # μενού Αρχείο / Εισαγωγή
    for sid, key in (('#bFile', 'file'), ('#bIns', 'insert')):
        pg.click(sid); pg.wait_for_timeout(150)
        app[key] = pg.evaluate("[...document.querySelectorAll('.menu button, .dd button, [role=menu] button')].filter(e=>e.offsetParent).map(e=>e.textContent.trim())")
        pg.keyboard.press('Escape'); pg.mouse.click(700, 400); pg.wait_for_timeout(100)
    b.close()
    return tools, groups, app


def fill_auto(html, tools, groups):
    now = datetime.date.today()
    date = '%d %s %d' % (now.day, MONTH[now.month - 1], now.year)
    html = re.sub(r'<!--AUTO:DATE-->.*?<!--/AUTO:DATE-->', '<!--AUTO:DATE-->%s<!--/AUTO:DATE-->' % date, html, flags=re.S)
    out = []
    for gi, gname in enumerate(groups):
        items = [t for t in tools if t['g'] == gi and t['id'] != 'pinakas']
        if not items: continue
        out.append('<h3>%s</h3><table>' % esc(gname))
        for t in items:
            out.append('<tr><td style="width:210px">%s <b>%s</b></td><td>%s</td></tr>' % (esc(t['icon']) if len(t['icon']) < 6 else '', esc(t['title']), esc(t['desc'])))
        out.append('</table>')
    block = '<!--AUTO:TOOLS-->\n' + '\n'.join(out) + '\n<!--/AUTO:TOOLS-->'
    html = re.sub(r'<!--AUTO:TOOLS-->.*?<!--/AUTO:TOOLS-->', lambda m: block, html, flags=re.S)
    return html, date


def coverage(html, app):
    text = norm(re.sub(r'<[^>]+>', ' ', re.sub(r'<!--.*?-->', ' ', re.sub(r'<script.*?</script>', ' ', html, flags=re.S), flags=re.S)))
    missing = []
    for cat, names in app.items():
        if cat in ('topbar',): continue
        for n in names:
            core = re.sub(r'^[^\wα-ωΑ-Ω]+', '', n).strip()
            core = re.sub(r'\(.*?\)', '', core).strip()
            core = re.sub(r'^αβγ|^Αβ', '', core).split(':')[0].strip()
            core = re.sub(r'\d+×\d+', '', core).strip()
            if len(core) < 3: continue
            if norm(core) not in text:
                missing.append((cat, core))
    return missing


def build_pdf(pw, passes=2):
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1000, 'height': 1400})
    url = 'http://127.0.0.1:%d/ek/odigos-pinaka.html' % PORT
    pages_map = {}
    for p in range(passes):
        pg.goto(url); pg.wait_for_load_state('networkidle'); pg.wait_for_timeout(500)
        if pages_map: pg.evaluate("m=>window.__setPages(m)", pages_map)
        pg.pdf(path=PDF, format='A4', print_background=True, prefer_css_page_size=True, outline=True, tagged=True,
               display_header_footer=True, header_template='<span></span>',
               footer_template='<div style="width:100%;font:9px sans-serif;color:#667;text-align:center">Οδηγός χρήσης Ψηφιακού Πίνακα DigiKidsEdu · σελίδα <span class="pageNumber"></span> από <span class="totalPages"></span></div>',
               margin={'top': '16mm', 'bottom': '18mm', 'left': '15mm', 'right': '15mm'})
        heads = pg.evaluate("window.__headings()")
        # βρες τη σελίδα κάθε ενότητας: πρώτη σελίδα (μετά τα περιεχόμενα) όπου εμφανίζεται ο τίτλος
        n = int(subprocess.check_output(['pdfinfo', PDF]).decode().split('Pages:')[1].split()[0])
        texts = [subprocess.check_output(['pdftotext', '-f', str(i), '-l', str(i), '-layout', PDF, '-']).decode() for i in range(1, n + 1)]
        ntexts = [norm(t) for t in texts]
        pages_map = {}
        start = 3  # εξώφυλλο + περιεχόμενα (τα περιεχόμενα μπορεί να πιάνουν 2 σελίδες)
        toc_pages = 0
        for i, t in enumerate(ntexts):
            if 'περιεχομενα' in t[:80]: toc_pages = i + 1
        start = max(toc_pages + 1, 2)
        cur = start
        for h in heads:
            key = norm(h['text'])
            found = None
            for i in range(cur - 1, n):
                if key in ntexts[i]:
                    found = i + 1; break
            if found: pages_map[h['id']] = str(found); cur = found
    b.close()
    return n, pages_map


def main():
    srv = serve()
    try:
        with sync_playwright() as pw:
            if '--no-shots' not in sys.argv:
                errs = odigos_shots.run(pw, 'http://127.0.0.1:%d' % PORT)
                if errs: print('ΠΡΟΣΟΧΗ: σφάλματα σελίδας κατά τα στιγμιότυπα:', errs)
            tools, groups, app = collect(pw)
            html = open(GUIDE, encoding='utf-8').read()
            html, date = fill_auto(html, tools, groups)
            open(GUIDE, 'w', encoding='utf-8').write(html)
            miss = coverage(html, app)
            n, pm = build_pdf(pw)
    finally:
        srv.shutdown()
    print('PDF: %s  (%d σελίδες, ημερομηνία %s)' % (PDF, n, date))
    if miss:
        print('\n⚠ ΕΛΕΓΧΟΣ ΚΑΛΥΨΗΣ: αυτά υπάρχουν στην εφαρμογή αλλά δεν βρέθηκαν στον οδηγό (ek/odigos-pinaka.html):')
        for c, m in miss: print('   - [%s] %s' % (c, m))
        print('Πρόσθεσέ τα στο κείμενο και ξανάτρεξε το σενάριο. (Μερικά μπορεί να είναι απλώς άλλη διατύπωση.)')
    else:
        print('Έλεγχος κάλυψης: όλα τα εργαλεία αναφέρονται στον οδηγό.')
    unnumbered = [k for k in pm if not pm[k]]
    print('Ενότητες με αριθμό σελίδας στα περιεχόμενα: %d' % len(pm))


if __name__ == '__main__':
    main()
