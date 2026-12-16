# Redaction checklist for work orders and certificates

The 11 files in the prototype (`site/assets/docs/`) are scans with no text layer. They show more than the
website may publish. **No file is attached to a record until a named reviewer has gone through this list
for every page and ticked "Redaction checked" on the document in the admin.** The admin enforces it: a
document cannot be published without the tick and the file, and the reviewer's name and the time are stored.

## What must not be visible

For every page, look for each of these and cover it completely (a black box burned into the image, not a
highlight or a layer):

1. **Contract values**: any amount, rate or "project cost" box (some are already blacked out in the source: check they are fully covered).
2. **Reference numbers**: PO, contract, work order, agreement and frame agreement numbers, and issuer "Ref:" lines.
   - The UNHCR task order numbers (2025-001, 002, 003) are contract reference numbers. They are covered in the drafts until CEMS decides whether they may be public (README section 4). The website titles and file names do not use them.
3. **Personal names and signatures** that are not needed to show the document is genuine: signatories, officers, handwritten signatures, digital-signature stamps and their text (which can hold a name, a date and part of an email).
4. **Personal email addresses and phone numbers**: free-mail addresses (Gmail, Yahoo and so on), mobile numbers, direct lines. Company switchboard numbers on a client's letterhead are also covered in the drafts, to be safe.
5. **Bank details**: account numbers, IBANs, branch names (none found in these 11 files; look anyway).
6. **Old or private addresses**: the previous CEMS head-office line in the footer of the compiled pages, and any home address.

Keep: the client's name and logo, the project name, the scope of services, the dates, CEMS's name, and the
company stamp. The document must still show that the client issued it.

## How to produce the redacted copy

1. Draft: `pnpm redact:pdf --in <file or folder> --out <folder> --boxes <boxes.json>` (see the header of `scripts/redact-pdf.ts`). It finds the obvious items by OCR, adds the boxes you describe for signatures and stamps, burns them into flat page images, adds a text layer back from the redacted image, removes metadata and warns about anything it could still read.
2. Review: open the output and check **every page** against the list above, at full size. The drafts are a starting point, not a finished redaction. Add or widen boxes (in `boxes.json`) and run it again until nothing on the list is visible.
3. Test the file, not just the look: select all and copy the text, or run `pdftotext file.pdf -`. No email, number or name from the list may appear. Check the file properties: title, author and producer must be empty.
4. Size: each file under 1 MB (the drafts are 60 to 210 KB).
5. Attach it in the admin: Documents, open the record, upload the redacted PDF, tick "Redaction checked", save. Your name and the time are recorded. Only then can the record be published.
6. Keep the unredacted originals out of the repository and out of the media bucket. They live in `reference/`, which is git-ignored.

## Sign-off

| File | Pages | Reviewed by | Date | Notes |
| --- | --- | --- | --- | --- |
| WO_UNHCR_Task_Order_2025-001_Shangla.pdf | 1 | | | |
| WO_UNHCR_Task_Order_2025-002_Solar_Lamps.pdf | 2 | | | |
| WO_UNHCR_Task_Order_2025-003_Street_Lights.pdf | 2 | | | |
| WO_LALAZAR_Jinnah_Medical_Hospital.pdf | 1 | | | |
| WO_LALAZAR_THQ_Hospital_Nowshera.pdf | 1 | | | |
| WO_MASCOT_Cantonment_Board_Hospital.pdf | 1 | | | |
| WO_AFKAR_Dir_Shopping_Mall.pdf | 2 | | | |
| WO_AFKAR_WSSP_Workshop.pdf | 1 | | | |
| Certificate_AFKAR_Hayatabad_Medical_Complex.pdf | 1 | | | |
| Certificate_AFKAR_Pirzada_Hospital.pdf | 1 | | | |
| WO_MIMAR_Arbab_Niaz_Stadium.pdf | 1 | | | |
