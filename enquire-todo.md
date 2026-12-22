


## 6. Enquiry Form
Implement the enquiry form as a modal or another interface consistent with the existing website design.
The form must be associated with the selected animal.

### A. Selected animal information
Automatically populate the following information:
- Animal photograph.
- Name.
- Public animal ID.
- Sex.
- Birthdate.
- Current age.
- Variety.
- Placement type (Pet / Breeder).
- Expected moving date.
- Price.

These details should be read-only and should be obtained from the selected animal's existing data.

### B. Customer information
Required fields:
- Full name.
- Email address.
- WhatsApp / telephone number.
- Country / location.

Optional field:
- Additional message.

Validate all required fields before allowing submission.
### C. Contact preference
Ask:

**How would you prefer to be contacted?**
Options:
1. WhatsApp (preferred).
2. Email only – I absolutely do not want to be contacted through WhatsApp.

WhatsApp may be the default selection.

If Email only is selected:
- Clearly flag this in the submitted enquiry.
- Display the preference prominently in the notification email.
- Never imply that WhatsApp contact is acceptable.
- Do not use WhatsApp to contact this customer.

The email address must remain mandatory regardless of contact preference.

---

## 7. Mandatory Policy Acknowledgements
Before submission, customers must actively check all required acknowledgement boxes.
Required acknowledgements:
1. I have read and agree to the Adoption Process.
2. I have read and agree to the Reservation Policy.
3. I understand that submitting this enquiry does not constitute a confirmed reservation.
Provide clickable links to the relevant policies.

### Validation
The submit button must remain disabled until ALL mandatory acknowledgements are checked.
Validate these conditions again in the submission handler/backend where appropriate.
Do not allow customers to bypass this requirement.

---

## 8. Submission and Email Notification
When a customer submits an enquiry:

- Validate all required fields.
- Validate all policy acknowledgements.
- Include the selected animal information.
- Include all customer information.
- Include the contact preference.
- Include the additional message, if provided.
- Record the submission date and time.
- Generate a unique enquiry reference.

Send an email notification to:
**mouserymorningstar@gmail.com**

The email should contain clearly separated sections:
### Animal Information
All details of the selected mouse.

### Customer Information
Full name, email, telephone number and location.

### Housing & Existing Mice
what enclosure size do they have
do they already have mice, and how many

### Contact Preference
Clearly indicate either:
- WhatsApp preferred.
- EMAIL ONLY – DO NOT CONTACT THROUGH WHATSAPP.

### Enquiry Details
Additional message, submission date and enquiry reference.

### Policy Acknowledgements
Record which policies were accepted and the date/time of acceptance.
Use the existing backend infrastructure (Railway) for email delivery.
Do not expose email credentials, SMTP credentials or API keys in frontend code.
If an appropriate email service or backend email endpoint already exists, reuse it.
If no email functionality exists, implement a secure backend solution using the project's existing conventions.
Do not use browser-only email submission as the primary solution.
Ensure errors are handled properly and customers receive clear feedback if submission fails.

---

## 9. Important Reservation Logic

This is an ENQUIRY system, not an automatic reservation system.
Submitting an enquiry must NOT:

- Automatically reserve the animal.
- Change its availability status.
- Mark it as sold.
- Remove it from the available animals list.
- Automatically approve the customer.

The purpose is to notify the breeder so that the enquiry can be reviewed and the customer contacted personally.
The actual reservation is only confirmed after the breeder has reviewed and approved the enquiry and the required arrangements have been completed.
After successful submission, display a confirmation message:
"Thank you for your interest in [Animal Name]!
Your enquiry has been successfully submitted. This is not yet a confirmed reservation.
I will review your enquiry and get in touch with you regarding availability and the next steps.
Thank you for considering a Mousery Morningstar mouse!"

---

