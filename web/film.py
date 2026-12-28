"""Pictures for the README: ../images/before_after.gif (filmed from ../docs/index.html) and ../images/bases_en.png.    python3 film.py   (playwright, ffmpeg)"""
import base64, collections, csv, os, subprocess, tempfile
from playwright.sync_api import sync_playwright
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/../images/'
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport=dict(width=1100, height=860)); g.clock.install(); g.goto('file://' + H + '/../docs/index.html'); g.clock.run_for(600)
    g.add_style_tag(content='header,.lead,#pick{display:none!important}#hero{padding-top:30px!important}.pair{margin-top:26px}'); g.evaluate("dispatchEvent(new Event('resize'))"); d = tempfile.mkdtemp(); L = []
    def shot(sec): f = f'{d}/{len(L):03d}.png'; g.screenshot(path=f, clip=dict(x=0, y=0, width=1100, height=g.evaluate("Math.min(860,Math.ceil(document.getElementById('wallbox').getBoundingClientRect().bottom)+18)"))); L.append((f, sec))
    g.click('#usual'); g.clock.run_for(1500); shot(2.4)
    for to, hold in (('ours', 3.6), ('usual', .1)):
        g.click('#' + to)
        for _ in range(15): g.clock.run_for(85); shot(.085)
        shot(hold)
    open(d + '/l.txt', 'w').write(''.join(f"file '{f}'\nduration {s}\n" for f, s in L) + f"file '{L[-1][0]}'\n")
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', d + '/l.txt', '-vf', 'scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=24:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-fps_mode', 'vfr', '-loop', '0', O + 'before_after.gif'], check=True)
    # how often the search reached the end, for each base
    n = collections.Counter(); ok = collections.Counter()
    for r in csv.DictReader(open(H + '/../experiment/results.csv', encoding='utf-8')): B = float(r['base']); n[B] += 5; ok[B] += int(r['reached the end (of 5)'])
    B = sorted(n, reverse=True); assert set(n.values()) == {30}; w = 52; X = lambda i: 74 + i * w; Y = lambda v: 330 - v * 8; s = ''
    for v in (0, 10, 20, 30): s += f'<line x1="66" x2="{X(len(B))}" y1="{Y(v)}" y2="{Y(v)}" stroke="#aebfba"/><text x="56" y="{Y(v)+5}" text-anchor="end" fill="#465955">{v}</text>'
    for i, x in enumerate(B): c = '#8a1f5c' if x == int(x) else '#12211f'; h = ok[x]; s += (f'<path d="M{X(i)+8},{Y(0)}V{Y(h)+3}q0,-3 3,-3h{w-22}q3,0 3,3V{Y(0)}z" fill="{c}"/>' if h else '') + f'<text x="{X(i)+w/2}" y="{Y(h)-8}" text-anchor="middle" font-weight="700">{h}</text><text x="{X(i)+w/2}" y="354" text-anchor="middle">{x:g}</text>'
    g.set_viewport_size(dict(width=1100, height=470)); fonts = g.evaluate("[...document.styleSheets[0].cssRules].filter(r=>r.type===5).map(r=>r.cssText).join('')")
    g.set_content(f'<style>{fonts}body{{margin:0;background:#dce7e4;color:#12211f;font:400 17px Read}}h1{{font:720 25px/1.2 Read;margin:24px 0 4px 34px}}p{{margin:0 0 0 34px;color:#465955}}i{{display:inline-block;width:13px;height:13px;margin:0 7px 0 0}}svg{{font:500 16px Read;fill:#12211f}}</style><h1>How often the search reached the end</h1><p><i style="background:#12211f"></i>base that is not a whole number &nbsp; <i style="background:#8a1f5c"></i>whole number</p><svg width="1100" height="380"><g>{s}<text x="{X(len(B)/2)}" y="376" text-anchor="middle" fill="#465955">Base. 30 tries each: 6 games, 5 places of the end mark</text></g></svg>'); g.clock.run_for(300); g.screenshot(path=O + 'bases_en.png'); b.close()
print('images', {f: round(os.path.getsize(O + f) / 1e6, 2) for f in ('before_after.gif', 'bases_en.png')})
