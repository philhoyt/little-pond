"""Draws public/icon-192.png and icon-512.png from the game's own fish. Needs playwright and Chrome."""
import base64, functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent / 'public'
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
DRAW = """() => {
  const N = 64, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (x, y, v, r) => { const i = Math.max(0, Math.min(.9999, v)) * (r.length - 1), f = Math.floor(i); return r[i - f > (B[(y & 3) * 4 + (x & 3)] + .5) / 16 ? f + 1 : f]; }, dot = (x, y, k, w, h) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), w || 1, h || 1); };
  const sea = 41, sky = ['#1f5fa8', '#2f7fc4', '#4fa6dc', '#8fd4ea'], water = ['#7ad6cd', '#48b7c1', '#2d98b0', '#1d6f92', '#195f84'];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) dot(x, y, y < sea ? ramp(x, y, y / sea, sky) : ramp(x, y, (y - sea) / (N - sea) + .12, water));
  for (const [x, y, w] of [[22, 43, 20], [26, 46, 12], [21, 49, 8], [35, 50, 9], [28, 54, 9], [8, 47, 6], [52, 48, 7], [11, 55, 8], [47, 57, 8]]) dot(x, y, y < 51 ? '#d6f6f0' : '#7ad6cd', w);
  const f = __pond.pic('koi', 46); g.save(); g.translate(31, 26); g.rotate(.5); g.imageSmoothingEnabled = false; g.drawImage(f, -Math.round(f.width / 2), -Math.round(f.height / 2)); g.restore();
  dot(14, 14, '#ffffff', 5, 5); dot(15, 15, '#241628', 3, 3); dot(15, 15, '#ffffff');
  for (const [x, y, s] of [[38, 38, 2], [35, 34, 1], [54, 34, 2], [56, 29, 1], [31, 38, 2], [57, 39, 2], [42, 39, 2], [28, 36, 1]]) { dot(x, y, '#ffffff', s, s); if (s > 1) dot(x, y + s, '#7ad6cd', s, 1); }
  for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; if (i % 6) dot(46 + Math.cos(a) * 13, 43 + Math.sin(a) * 3, '#ffffff'); }
  return [192, 512].map(n => { const o = document.createElement('canvas'); o.width = o.height = n; const q = o.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, n, n); return o.toDataURL('image/png').split(',')[1]; });
}"""
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome'); q = b.new_page(); q.goto(f'http://127.0.0.1:{srv.server_port}/'); q.wait_for_function('window.__pond'); q.evaluate("__pond.phase = 'd'")
    for n, d in zip((192, 512), q.evaluate(DRAW)): (root / f'icon-{n}.png').write_bytes(base64.b64decode(d))
    b.close()
