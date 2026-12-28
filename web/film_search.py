"""Films the search for better names for the README: ../images/search.gif    python3 film_search.py [example] [seconds]   (playwright, ffmpeg)"""
import os, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/../images/search.gif'; ex = sys.argv[1] if len(sys.argv) > 1 else 'shogi'; sec = int(sys.argv[2]) if len(sys.argv) > 2 else 60; d = tempfile.mkdtemp()
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport=dict(width=1000, height=900)); g.goto('file://' + H + '/../docs/index.html#code'); g.select_option('#ex', ex); g.click('#go'); g.wait_for_function("!document.getElementById('go').disabled", timeout=120000)
    g.add_style_tag(content='#hunt{border:0!important;margin:0!important;padding:22px 0!important}#hsay,#hgo{visibility:hidden}'); box = g.evaluate("(()=>{const e=document.getElementById('hunt');e.scrollIntoView();const r=e.getBoundingClientRect();return{x:0,y:Math.max(0,r.top),width:innerWidth,height:Math.min(innerHeight,r.height)}})()"); g.evaluate("document.getElementById('hgo').click()"); t = time.time(); n = 0
    while time.time() - t < sec: g.screenshot(path=f'{d}/{n:04d}.png', clip=box); n += 1; g.wait_for_timeout(700)
    print(n, 'pictures', g.inner_text('#hnum').replace('\n', ' ')); b.close()
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '6', '-i', d + '/%04d.png', '-vf', 'tpad=stop_mode=clone:stop_duration=2.5,scale=820:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=40:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', O], check=True); print(round(os.path.getsize(O) / 1e6, 2), 'MB')
