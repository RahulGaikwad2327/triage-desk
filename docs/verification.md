# Verification and demo notes

## Test coverage

| Check | Evidence to reproduce |
| --- | --- |
| Database connection and initial empty state | API test: health and empty list |
| Create → database reconnect → edit → delete | API test: lifecycle and persistence |
| Whitelist and trim fields | Validation unit check and create response assertions |
| Invalid data does not write an issue | API test: invalid priority and still-empty list |
| Malformed/oversized JSON and invalid/missing IDs | API status and error assertions |
| Create → reload → search → resolve → filter → delete | Chromium browser workflow |
| Failed API load, Retry and form recovery | Chromium browser error workflow |
| Desktop/mobile layout | Seed a temporary test database, load screenshots at 1280px and 390px, check overflow |

## Short demo

- Create “Mobile search shows duplicates” as a High-priority Open issue.
- Reload; explain the browser is reading MongoDB via `GET /api/issues`, not localStorage.
- Edit it to Resolved and select the Resolved filter. Explain that the browser waits for a successful PUT before updating the issue.
- Explain why an invalid priority gets a 400: API validation checks it before saving; the schema also constrains it.

## Explain it yourself

- Where does the data go? Start at the form submit handler, follow the API helper, then the Express route and MongoDB model.
- Why validate twice? Browser constraints give quick feedback; backend validation protects stored data even when the browser is bypassed.
- What would you add before deployment? Authentication and authorization first, then pagination and operational monitoring.

## Fix found during testing

The first browser workflow could not locate the Priority control by its exact accessible name. The label wrapped the select and its option content. Priority, Status and Filter by status now use explicit label-to-control associations; the workflow uses those exact labels.

## Verified results

The production build succeeded. Six Node checks passed against MongoDB 7.0.24 (including one standalone validation check), and both Chromium workflows passed. The included screenshots use synthetic example records. Code0-specific verification on this repository is still pending and is not included in these test totals.
