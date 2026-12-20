# Editor guide

For the people who keep the CEMS website up to date. No coding. Everything is done at **your-site-address/admin**. The detailed click-by-click version of each task, checked by an automated test, is `docs/editor-walkthrough.md`; this guide is the short version plus the rules.

A 10 to 15 minute screen recording of the same tasks is part of the handover pack (recorded in the training session; link in `docs/handover.md`).

## 1. Signing in
Go to `/admin` and sign in with your email and password. Passwords need 12 or more characters with upper and lower case, a number and a symbol. Five wrong tries lock the account for 10 minutes. Forgot it: click "Forgot password", or ask an admin to reset it.

Your role decides what you see: **editors** change content; **admins** also manage people, redirects and settings. The dashboard opens on **Needs attention**, a list of things that must be fixed before launch (and stay clear afterwards).

## 2. Changing the words on a page
Pages group: **Home**, **About**, **Contact**, **Projects page**, **Privacy page** (under Pages) and each business (under Businesses). Open one, find the field, change it, click **Publish changes**. The live page updates in a minute or less. Use the eye icon (**Live Preview**) to see it beside the form first.

## 3. Pictures
Every picture needs:
- **Alt text**: one short sentence saying what is in it, for people who cannot see it. Leave it empty only for pure decoration (tick "decorative").
- **Rights**: who owns it. Pick *Own* (taken or made by CEMS), *Licensed* or *Public domain*. **Needs clearing** pictures cannot be published anywhere.
- **Size**: upload the original, at most 1600 pixels wide; the site makes smaller copies. Photos only, no screenshots of text.
Never upload a picture you found online without a licence.

## 4. Adding or editing a project
Projects and documents, Projects, Create new. Needs a **title** and at least one **business**. Year and client may stay empty. Add photos, then **Publish**. To hide it again: the three dots next to Publish, **Unpublish**.

## 5. Case studies, people, jobs, reviews, FAQs
Same pattern: open the group in the left menu, Create new (or open one), fill the fields, Publish.
- **People**: a photo or a personal quote needs the person's written consent; tick "Consent to publish" and say where the consent is kept.
- **Jobs**: set **Open** and a **Closes** date; closed jobs disappear by themselves after that date.
- **Reviews and FAQs**: short and true. Guest names only with their consent.

## 6. Documents (work orders, certificates)
Only **redacted** PDFs. Follow `docs/redaction-checklist.md` for every page: no contract values, PO or agreement numbers, signatures and personal names that are not needed, personal emails or phone numbers, bank details. When a second person has read every page, tick **Redaction checked** on the document; the system records your name and the time and will not publish without it. PDFs are limited to 5 MB.

## 7. Publish, preview, schedule
- **Publish changes** puts your edit live. Until then visitors see the old version.
- **Live Preview** shows the page with your unsaved changes; only signed-in people can open it.
- **Schedule Publish** (arrow next to Publish) sets a date; items go live at the next daily run, not to the minute (`docs/scheduling.md`).
- **Unpublish** removes it from the site; the draft stays.

## 8. Enquiries and applications
Job applications are in the same menu group, under **Job applications**. Open one to read it and click **Open the CV** (a private link that works for a minute). Set its status (new, shortlisted, interview, rejected, hired) and add notes. Application emails go to the address in Settings, "Address for job applications".

Enquiries (left menu) lists every message sent through the website with its status. Each business inbox also gets an email. You can set a status (new, handled, spam), add an internal note and export a CSV. If the dashboard says an enquiry's email failed, answer the sender yourself; the message is safe in the list. Never copy personal details into other tools unless necessary; they are deleted after the retention period set in Settings.

## 9. Redirects
Settings, Redirects: when you move or rename a page, add the old address (starting with `/`) and where it should go. The system refuses a redirect that loops. It takes up to a minute to work.

## 10. What not to do
- No money amounts, PO or contract numbers, joint-venture or partner company names on BRT work, or personal email addresses anywhere. The site refuses to publish some of these and says what to remove; only an admin can override, and it is recorded.
- BRT wording: "300M+ journeys through the end of 2024", "86.5M in 2024", "300,000 to 345,000+ commuters a day", always as what CEMS operation and maintenance made possible. Never "74M passengers". BRT appears on the O&M page only, not Energy.
- Social links: LinkedIn, Facebook and Instagram only.
- Do not use the Energy logo for dark backgrounds on a light one (the site chooses the right file).
- No placeholder text, "coming soon", or pictures without cleared rights.
- Do not share your login. Do not leave drafts you do not need: delete empty ones.

## Training checklist (the editor does this alone, a developer only watches)
- [ ] Sign in and change the headline sentence on one page; publish; see it on the live site.
- [ ] Add a project with two photos (alt text and rights filled) and a redacted PDF; publish; open the project page and download the PDF.
- [ ] Publish a job with a closing date; see it on the Careers page.
- [ ] Open an enquiry from the Enquiries list, set its status to handled, add a note.
- [ ] Unpublish the project you added and confirm it is gone from the site.
- [ ] Add a redirect from `/test-old` to `/about`, check it works, then delete it.
Date: ____________  Editor: ____________  Watched by: ____________
