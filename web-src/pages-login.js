"""Build a public GitHub Pages artifact without any private snapshot or endpoint."""
from pathlib import Path
import json, os, re
import json, os, re, hashlib

root = Path(__file__).resolve().parent
src = root / 'web-src'
out = root / 'dist-pages'
out.mkdir(exist_ok=True)
settings = dict(currentAge=30, retirementAge=60, financialYear=2026, inflationRate=6,
                stepUpRate=7, usdInr=85, otherAssets=0, liabilities=0,
                include40YrSip=False, sipStartMonthly=0, sipStepUp=7, sipCap=70000, sipReturn=7,
                cagr=dict(stocks=9, mutualFunds=7, gold=7, silver=7, fds=7, rds=6.5, epf=8.25, bonds=7.5, savings=3.5))
seed = dict(settings=settings, **{k: [] for k in ('stocks','usStocks','mutualFunds','gold','silver','fds','rds','bonds','savings','epf','eps')})
source = os.environ.get('WEALTH_SHEET_SOURCE_URL', '').strip()
if source and not re.fullmatch(r'https://script\.google\.com/macros/s/[A-Za-z0-9_-]+/exec', source):
    raise ValueError('Invalid Google Apps Script source URL')
client = os.environ.get('WEALTH_GOOGLE_CLIENT_ID', '').strip()
if client and not re.fullmatch(r'[A-Za-z0-9_-]+\.apps\.googleusercontent\.com', client):
    raise ValueError('Invalid Google OAuth client ID')
def bundle(names):
    return '\n'.join((src / name).read_text() for name in names)
html = (src / 'shell.html').read_text()
html = html.replace('/*CSS*/', bundle(['style.css','management.css','appearance.css','glass.css','palette.css','buttons.css','tab-indicators.css','holding-expansion.css','layout-motion.css','projection-tilt.css','theme-reveal.css','header-search.css','header-sync.css']))
html = html.replace('/*SEED*/', 'const SEED = '+json.dumps(seed)+';\nconst SHEET_URL = '+json.dumps(source)+';\nconst GOOGLE_CLIENT_ID = '+json.dumps(client)+';')
html = html.replace('/*MOTION*/', bundle(['animation.js','motion.js']))
html = html.replace('/*JS*/', bundle(['appearance.js','theme-reveal.js','glass.js','context-icons.js','palette.js','buttons.js','tab-indicators.js','holding-expansion.js','layout-motion.js','projection-tilt.js','header-search.js','header-sync.js','pages-sheet-sync.js','landscape.js','app.js']))
html = html.replace('<script>', '<script src="https://accounts.google.com/gsi/client" async defer></script>\n<script>', 1)
html = html.replace('Private workspace', 'Local workspace')
html = html.replace('<body>', '<body class="pages-hosted">')
html = html.replace('</style>', '.pages-hosted:not(.source-ready) [data-action="sync"],.pages-hosted:not(.source-ready) #syncMessage{display:none!important}</style>', 1)
html = html.replace('Original source and optional write-back bridge', 'Connect your Google account to sync dedicated tabs')
html = html.replace('In the authenticated workspace, edits are saved on the server.', 'Edits are stored in this browser. Google Sheets sync is optional.')

# The Pages PIN is a cosmetic browser lock. The source URL and HTML remain public.
guard = """<script>
try {
 if (sessionStorage.getItem('wealthdash_screen_unlocked_v1') !== '1') {
  document.documentElement.style.display='none'; location.replace('index.html');
 }
} catch (_) { document.documentElement.style.display='none'; location.replace('index.html'); }
</script><noscript><style>body{display:none!important}</style>JavaScript is required.</noscript>"""
dashboard = html.replace('<head>', '<head>' + guard, 1)
lock = """<button class="icon-btn" id="lockWorkspace" type="button" aria-label="Lock workspace" title="Lock workspace"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></button>"""
dashboard = dashboard.replace('<button class="icon-btn" id="backup"', lock + '<button class="icon-btn" id="backup"', 1)
dashboard = dashboard.replace('</body>', """<script>
document.getElementById('lockWorkspace').addEventListener('click',()=>{
 sessionStorage.removeItem('wealthdash_screen_unlocked_v1');location.replace('index.html');
});
</script></body>""", 1)
(out / 'dashboard.html').write_text(dashboard)

login = (src / 'login.html').read_text()
login = login.replace('<link rel="stylesheet" href="/login.css">', '<style>' + (src/'login.css').read_text() + '</style>')
login = login.replace('<link rel="stylesheet" href="/glass.css">', '')
login = login.replace('<script src="/glass.js" defer></script>', '')
script = (src/'pages-login.js').read_text().replace('__PIN_HASH__', hashlib.sha256(b'2208').hexdigest())
login = login.replace('<script src="/login.js" defer></script>', '')
login = login.replace('Enter your six-digit access code to open your workspace.', 'Enter your four-digit PIN to open your workspace.')
login = login.replace('<i></i><i></i><i></i><i></i><i></i><i></i>', '<i></i><i></i><i></i><i></i>')
login = login.replace('[0-9]{6}', '[0-9]{4}').replace('maxlength="6"', 'maxlength="4"').replace('Six digit access code', 'Four digit PIN')
login = login.replace('Private workspace', 'Screen lock').replace('Private access verification', 'Convenience lock for this browser')
login = login.replace('</body>', '<script>' + script + '</script></body>')
(out / 'index.html').write_text(html)
(out / 'index.html').write_text(login)
(out / '.nojekyll').touch()
print('Public Pages artifact:', out)
