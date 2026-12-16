# Editor walkthrough

How a non-technical editor creates, edits, previews, publishes and unpublishes content. Everything below is done in the admin at `/admin`; no developer is needed.

**How this was checked.** `tests/e2e/editor-walkthrough.e2e.spec.ts` follows these steps in a real browser as a user with the `editor` role, and after each step reads the public API as an anonymous visitor to confirm what the site would show. It passes in CI. It is an automated run, not a session with a person: before launch a real editor should do the same steps once (Phase 10) and note anything confusing.

**What is not covered yet.** The public pages themselves arrive in Phases 4 to 8. Until then, previewing a project opens the preview route, which switches on draft mode and sends you to the page address; the page will show a "not found" screen because it does not exist yet. Seeing an edit appear on the live page is checked when each page ships.

## Sign in

Open `/admin` and sign in. Five wrong passwords lock the account for ten minutes. Passwords need 12 or more characters with upper and lower case, a digit and a symbol.

The left menu groups content as **Pages**, **Businesses**, **Projects and documents**, **People**, **Hotel**, **Poultry**, **Enquiries** and **Settings**. "Template (unused)" is leftover and can be ignored. The dashboard opens on **Needs attention**: documents waiting for a redaction check, images whose rights are not cleared, and figures waiting for CEMS to confirm.

## A project

1. **Projects and documents, Projects, Create new.**
2. Type the **Title** and pick at least one **Business**. Everything else is optional. Leave **Year** and **Client** empty if unknown; the site then shows nothing for them.
3. The form saves a draft by itself every couple of seconds ("Last saved ...", status **Draft**). Visitors cannot see a draft. If you open Create and leave, an empty draft may stay in the list: delete it.
4. **Publish** (the main button). The project is now public.
5. **Preview.** Click the eye icon (**Live Preview**) to see the page beside the form, with unsaved changes. Only signed-in editors can open the preview link.
6. **Edit.** Change anything and click **Publish changes** to update the public page. Until then visitors see the previous version.
7. **Unpublish.** Click the three dots next to the Publish button and choose **Unpublish**, then confirm. The project disappears from the site and stays in the admin as a draft.
8. **Schedule.** The arrow next to Publish offers **Schedule Publish**. On the current hosting plan scheduled items go live at the next daily run, not at the exact minute (see `docs/scheduling.md`).

If the title contains a rule the site enforces (a money amount such as "PKR 12 million", a PO number, a personal email address, "74M passengers"), publishing is refused with a message saying what to remove. Only an admin can override the rule, and the override is recorded.

If two projects get the same web address, the message says so: change the title, or unlock the slug and edit it.

## A case study

Same steps under **Projects and documents, Case studies**. It needs a title, a tab label, a business and an introduction. Headline numbers and stages are optional.

## A section of a business

1. **Businesses**, open the business (for example CEMS Energy).
2. The **Hero**, **Section text and call to action** and **Search and sharing** tabs hold the words at the top of the page, every section heading and the final button.
3. The **Page sections** tab holds the parts that belong to that business only. An Energy editor sees Overview, Services, Approach, Flagship projects, Photos, Where we work, Journey, Solar estimator; O&M shows its story and route instead of the estimator; the hotel and poultry pages show their own sections. You never see fields for another business.
4. Change a field and click **Publish changes**.
5. A section with nothing in it is hidden from the page, together with its link in the menu.

## Images and documents

- Every image needs **alt text** (what a screen reader says) unless it is only decoration, and a **rights** status. New images start as **Needs clearing**; an image in that state cannot be used on anything published. Change it to Own, Licensed or Public domain only when you are sure.
- **Only upload redacted PDFs.** No contract values, PO numbers or personal contact details. A document cannot be published until a reviewer has read every page and ticked **Redaction checked** (their name and the time are recorded) and the PDF is attached.

## People and consent

A person with a photo or a personal quote needs **Consent to publish** ticked, with a note of where the consent is recorded. Hotel reviews need written consent from the guest.

## Things that look like bugs but are not

- "Last saved less than a minute ago" appears on its own: that is autosave to a draft. It does not publish.
- The **Unpublish** command is in the three-dots menu, not behind the Publish arrow.
- A second project with an existing title is refused until the title or web address changes.
- Opening **Create** and leaving can leave an empty draft. Delete it from the list.
