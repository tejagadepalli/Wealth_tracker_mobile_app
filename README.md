# Wealth tracker working snapshot

## Files

- `Wealth_tracker.html` is an unchanged copy of the supplied HTML.
- `sheet-response.json` is the complete response retrieved from the Google Apps Script URL in the HTML. It preserves all original fields, blanks, settings and spreadsheet-calculated values.
- `wealth-state.json` contains the normalized editable dashboard fields. It is a development snapshot, not automatically loaded by the original HTML.
- `inventory.json` records capture time, file hashes, source columns and row counts.
- `prepare_snapshot.py` rebuilds the normalized file from the saved response using explicit column mappings. Run `python3 prepare_snapshot.py`.

## Coverage

| Ledger | Rows |
| --- | ---: |
| Indian stocks | 15 |
| US stocks | 4 |
| Mutual funds | 1 |
| Silver | 1 |
| Gold | 0 |
| Savings | 4 |
| Bonds | 0 |
| Fixed deposits | 0 |
| Recurring deposits | 0 |
| EPF | 2 |
| EPS | 2 |

The response also contains 27 settings entries, including section labels. The normalized snapshot uses the HTML defaults for standalone SIP controls. Blank numeric cells become zero in the normalized file. Consult the raw response to distinguish blanks from actual zeroes and for source-calculated fields. Source settings such as starting salary and salary increment are retained in the raw file even though the current dashboard does not use them.

## Existing website

The four tabs provide an overview with allocation and trajectory charts, editable asset ledgers, EPF/EPS tables, and projection controls. The original uses Chart.js from a CDN, Google Fonts, browser localStorage under `networth_dashboard_state_v3`, and a Google Apps Script read endpoint. It exports JSON state and a category-summary CSV.

## Findings for future development

- The page automatically syncs on startup. A successful sync replaces corresponding local ledgers, so locally edited data can be lost on reload. Sync itself does not write edits back to the sheet.
- The raw sheet uses column names such as Scheme Type, Units Held and Monthly Pension Contrib. The original fuzzy matching can confuse fields, particularly estimated pension and monthly contribution. The snapshot uses explicit mappings.
- The summary calculation mutates EPF opening balances based on row order. Review ordering and reconciliation before changing the EPF model.
- FD and RD summary values estimate full-term maturity, regardless of today's date. Bonds use face value. These assumptions can differ from current market values.
- The projection compounds existing holdings and optionally adds SIP contributions. Other assets and liabilities affect today's net worth but are excluded from the projection.
- Some settings sliders rebuild their own elements on input, which can interrupt dragging. Several numeric defaults use a falsy fallback, so zero-rate scenarios may not work as intended.
- The dynamic service worker registration uses a blob URL and may fail in browsers. Chart rendering depends on CDN availability.
- No browser-local data was available for this capture. The snapshot reflects the endpoint response at capture time and may differ from edits stored in a particular browser.

## Privacy

These files contain personal financial information and the original HTML includes a live endpoint URL. Keep the folder private. Review and sanitize data and credentials before sharing or publishing. The ignore file excludes the financial snapshots and original HTML from ordinary Git tracking.

## Interactive dashboard

Open `Wealth_Tracker_Interactive.html` in a browser. It is a self-contained page with the saved snapshot embedded and works without external libraries. The original HTML remains unchanged.

The new workspace includes responsive navigation, light and dark themes, searchable and expandable ledgers, favorites, multi-selection, editing with undo, EPF/EPS views, scenario projections, amount masking, JSON import/export, and CSV summary export. Original sheet refresh is read-only and requires review before replacing local data. Optional authenticated write-back to dedicated tabs is documented in [Google Sheets write-back](SHEETS_SYNC.md).

### Develop and verify

1. Edit `web-src/shell.html`, `web-src/style.css` and `web-src/app.js`.
2. Run `python3 build.py` to rebuild the standalone page from `wealth-state.json`.
3. Run `node tests/core.test.cjs` to check calculations, source mapping, validation and view generation.

Edits are stored in browser localStorage. Download a JSON backup before clearing browser data or moving devices. Storage behavior for directly opened files varies by browser. To use a stable local origin, run `python3 -m http.server 8765 --bind 127.0.0.1` from this folder and open `http://127.0.0.1:8765/Wealth_Tracker_Interactive.html`.

### Deployment limits

The standalone page contains personal financial data and the original sheet endpoint. Keep it private. It has no server-side authentication or authorization. Public hosting would require a private backend, secure sheet access and authentication before deploying. The source URL is visible to anyone who receives the HTML. The page provides planning estimates and does not execute financial transactions.

### Motion controls

Use **Replay motion** on the overview to replay the chart drawing, allocation sweep and card entrance. Under **Settings → Motion**, choose Expressive, System for shorter effects, or Reduced. Operating-system reduced-motion preferences are always respected. Motion code lives in `web-src/motion.js` and the corresponding styles in `web-src/style.css`.

## Fixed-code login

Start the local gateway from this folder

```sh
python3 auth_server.py
```

Open http://127.0.0.1:8766/ and enter the configured six-digit access code. The private `.wealth-pin.json` file contains a salted hash. No email or OTP generation is used. The old `--dev` flag remains accepted for compatibility.

The gateway limits login attempts and uses expiring session cookies. Authenticated edits are saved to `.wealth-workspace.json` with owner-only permissions. Keep both files private. The standalone HTML still works offline without the gateway.

A fixed six-digit code is weak protection for an internet-facing financial dashboard. Use stronger authentication and a production server before public deployment. Python's built-in HTTP server is intended for local use.

Run `python3 tests/auth_test.py` to test the gateway with a temporary synthetic code and workspace.
