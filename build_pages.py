"""Build a public GitHub Pages artifact without any private snapshot or endpoint."""
from pathlib import Path
import json, os, re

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

(out / 'index.html').write_text(html)
(out / '.nojekyll').touch()
print('Public Pages artifact:', out)
