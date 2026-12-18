# Host WealthDash on GitHub Pages

The Pages build is a static dashboard. It starts with empty ledgers and generic
planning defaults. It never embeds the private snapshot, original sheet URL,
local PIN, or server secret. The hosted version stores edits in the browser and
can sync dedicated WealthDash_* tabs using Google OAuth and the Sheets API.
It does not use the local Python server, PIN, or Apps Script bridge.

## One-time setup

1. From the original project folder run `python3 prepare_pages_repo.py`.
   Create a GitHub repository and upload **only the contents of
   github-pages-ready**, including the hidden .github directory. Keep the
   original project and financial backups private.
2. In the repository open Settings → Pages → Build and deployment → Source
   and select GitHub Actions. The workflow publishes on pushes to main.
3. In Google Cloud Console create a project and enable the Google Sheets API.
   Configure the OAuth consent screen. For personal testing, add your Google
   account as a test user if the app is in Testing.
4. Create an OAuth client ID of type **Web application**. Add your Pages origin
   as an authorized JavaScript origin, e.g. `https://USERNAME.github.io`
   (no repository path). Copy the client ID. Do not use a client secret.
5. In GitHub Settings → Secrets and variables → Actions → Variables, create
   `WEALTH_GOOGLE_CLIENT_ID` with that client ID. Run the Pages workflow again
   from Actions, or push a change.
6. Open the Pages URL shown in the deployment. In Settings → Google Sheet,
   connect Google, set the spreadsheet ID, then Save to Sheets to create the
   dedicated tabs or Load from Sheets to load existing bridge tabs. Enable
   automatic saving after the first successful sync if desired.

## Notes

Google asks for Sheets access. The token stays in memory and expires, so reconnect
when prompted. Google may require consent verification for wider distribution.
The original source tabs are left alone. Existing managed tabs must match the
bridge schema and contain values only. Concurrent edits can race between the
revision check and the write, so avoid simultaneous editing and keep backups.

GitHub Pages serves public static files. The old six-digit server login cannot
protect the hosted site. Browser storage is not encrypted and is accessible to
people with access to the browser profile. Google controls access to the sheet.
Do not commit financial data, tokens or secrets. Google OAuth requires an
authorized origin and a permitted account.
