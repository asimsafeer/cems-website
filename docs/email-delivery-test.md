# Email delivery check

Run this against a deployment that uses the real Resend key (not `EMAIL_CAPTURE`) before launch and after changing inboxes or the sending domain. Use a sender address you can read.

For each row: open `/contact`, choose the business, send a message that says "delivery test" with the date, then fill in the table. The notification must arrive within 60 seconds with the subject from the Contact page guidance, the sender as reply-to and every field listed. The sender must receive the auto-reply.

| Business | Sent at | Team email arrived | Inbox it reached | Subject correct | Reply-to is the sender | Auto-reply arrived | Reference | Checked by |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CEMS Energy | | | | | | | | |
| CEMS MEP | | | | | | | | |
| CEMS O&M | | | | | | | | |
| CEMS Poultry | | | | | | | | |
| Florid Hotel Kalam (hotel inbox) | | | | | | | | |
| Not sure (shared inbox) | | | | | | | | |
| Hotel form on the Florid page | | | | | | | | |

Also check once:

- [ ] With Resend switched off (wrong key on a preview), the form still shows success and a reference, the enquiry is in the admin with the email marked failed, and the admins get the alert after the retries.
- [ ] The enquiry reference in the email matches the one shown to the visitor.

This table is empty until someone with access to the real inboxes fills it in: the automated tests cover everything else with a capture mode, but they cannot prove that Resend delivers to a real mailbox.

## Job applications

Send one application from `/careers` with a small PDF. The HR inbox (Site settings, "Address for job applications") must get the note within 60 seconds, with the applicant as reply-to, **no attachment**, and a link that asks for a sign-in; "Open the CV" in the admin must download the PDF. The applicant must get the confirmation.

| Sent at | HR email arrived | No attachment | Link needs sign-in | CV opens in the admin | Auto-reply arrived | Reference | Checked by |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |
