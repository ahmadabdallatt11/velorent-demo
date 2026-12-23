# Security model

This site is a static, public prototype. Anyone can open the dashboard and modify the browser's copy. No login, authorization boundary, reservation, payment, identity verification or shared inventory service exists. A hidden vehicle is still accessible in public assets and source. An URL containing a browser-created vehicle ID works only in a browser with that record.

Language and optional inventory overrides use localStorage. A sessionStorage flag skips repeated intros. Dates and options live in React memory. Copying a message explicitly writes to the clipboard. No personal fields, analytics SDKs, external image requests or automatic messages are used. If a verified WhatsApp number is configured, following its link shares the draft with that provider. GitHub Pages processes hosting requests.

React escapes text. Local records are checked for allowed values, bounded numbers and approved image keys or re-encoded WebP data. Uploads accept JPEG, PNG or WebP up to 8 MB and are re-encoded in the browser. Browser storage quotas and large decoded images remain limitations. Use only non-sensitive demonstration content. Other code on the same origin may access stored data. Do not put credentials in client code, Vite variables, screenshots, issues or repository files.

## Before real rental operations

- Run an authenticated backend with secure sessions, multi-factor access for staff, scoped server-side authorization, audit trails, request throttling and anti-forgery protections.
- Store inventory and reservations in a transactional database. Verify vehicle status, dates, extras, taxes, terms and pricing server-side. Prevent double bookings with locking or equivalent constraints, expiry and idempotency. Confirm only after a successful authorized transaction.
- Validate decoded image dimensions and file contents in isolated workers. Use controlled storage and signed upload policies. Configure HTTPS, security headers including CSP, monitoring, backups, secret rotation and dependency updates.
- Review applicable rental, insurance, consumer and privacy requirements, retention and consent before collecting personal information. Use a compliant payment provider. Verify the destination number and its ownership before enabling messaging.

Report defects privately to the repository owner. Exclude live credentials and personal data.
