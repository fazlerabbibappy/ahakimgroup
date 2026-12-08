# A. Hakim Group ledger — overnight audit & improvement proposal
Date: 9 Dec 2026. Software created by Fazle Rabbi Bappy.

## What was checked
- 1,976 screens (every page × admin/moderator/owner/staff roles × English/Bangla/both × desktop/mobile): 0 errors.
- 786 entry forms (every wing, every entry type × 3 languages × 2 screen sizes): 0 errors, 0 overflow, 0 clipped text.
- 1 year of data (about 1,900 entries, 132 trade entries): every main page renders in under 0.15 s; backup takes 1.6 s; restoring gives identical entries, identical account balances, no duplicate IDs.
- 20 regression tests (retail mirror, vault, permissions, backup/restore, time window, cash statement…): all pass.

## What was fixed tonight
1. **Bangla** – the app translated word-by-word, which produced mixed text. Added ~150 full-sentence translations (reports, alerts & approvals, Dump vault, search hints, forms, commission/loan texts), plus smart rules for dates ("Thu, 3 Dec" → Bangla weekday/month/digits), counts, percentages. Party/item/company names are no longer translated or digit-converted (e.g. "Bus Owner 1" stays as typed).
2. **Layout** – tables that overflowed on phones (HO Activity, Expenses) now scroll inside their box; wing/truck/agent/lot buttons enlarged for finger taps.
3. **Save messages** – "Saved" now says what: "Saved: Sale INV-SALE/AIRB01 · Hotel Padma · ৳84,700 · Fri, 4 Dec 2026" (and "Updated: …").
4. **Accessibility** – visible blue keyboard focus ring on every button/link/field.

## Strengths
- One file, works offline and online; same code on Claude page and GitHub Pages.
- Strong accounting: soft delete, history, typed delete reason, audit log, mirrored retail stock, vault kept apart from daily funds.
- Server-side rules (not just hidden buttons): activity log admin-only, vault admin-only.
- Backup now covers entries, trade entries, deleted items, proposals, vault, users, wings, settings and is verified.

## Weaknesses / risks
1. Shared passwords (SR-01..SR-10 = `sr1234`) – change now.
2. Bangla is still dictionary-based; rare new English sentences can come out mixed. Any new text needs a Bangla entry (I can add on request).
3. Single document store: everything for all wings loads at once. Fine at 1 year (~2,000 entries); plan an archive/closing of old seasons at ~5 years or 20,000 entries.
4. Backups are manual downloads – if nobody presses it, there is no backup.
5. Retail store name is the default "Cement Retail Store" – set the real name in retail Settings so the mirror is labelled correctly.

## Proposals (in priority order)
1. **Weekly backup habit**: every Friday download a backup, keep 2 copies (phone + Google Drive). Take one now after this update.
2. **Season closing**: at year end, close the books (lock old dates; admin-only reopen) and export the year as an archive.
3. **Daily close checklist** per wing: cash count vs book, un-posted SR proposals, alerts cleared – one screen, one print.
4. **Per-user logins everywhere**: retire shared accounts; give each SR a unique password.
5. **Print review**: every printout shows group (small) + company (big), document title, date/time, preparer and "Software created by Fazle Rabbi Bappy". Keep A4 single page for bills.
6. **Reports**: add a monthly owner pack (profit, cash, dues, stock, top parties) as one PDF-ready page.
7. **Bangla polish**: native review of the new translations by an office staff member; send me corrections.

## Your to-do list
Enable GitHub Pages (if not yet) · change shared passwords · set company on SR accounts · name the retail store · hard-refresh (Ctrl+Shift+R) and confirm the retail mirror · confirm a moderator sees "No access" on Dump vault · take a fresh backup.
