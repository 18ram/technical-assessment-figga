# Code0 activity log — candidate completion required

This assessment specifically requires actual use of the **Code0 VS Code extension**.
The development environment that created the starter implementation did not have VS Code/Code0 available. Do not represent the following proposed sessions as completed. Perform at least three (ideally four) yourself, then record what actually happened below.

Install Code0 in VS Code:
1. Open the extracted DrawingDesk folder in VS Code.
2. Open Extensions (Ctrl+Shift+X), search for `frigga.code0`, and install the extension.
   Alternatively, from a terminal with VS Code's CLI available: `code --install-extension frigga.code0`.
3. Open Code0 using its extension interface and sign in/configure it if prompted.
4. Use the following prompts as starting points; read and verify every suggestion, and never send credentials or .env contents.

| Suggested activity | Files | Suggested prompt | Independent verification to perform |
|---|---|---|---|
| Validation review | server/src/middleware/validate.js | Review input validation for invalid dates, empty values, and MongoDB operators. Explain potential edge cases. | Run npm test; try 2025-02-29 and a non-string title. |
| API error handling | server/src/routes/drawings.js, server/src/middleware/errors.js | Review CRUD responses and duplicate-number handling; suggest a minimal improvement if needed. | Run API tests and manually try duplicate drawing numbers. Verify 400/404/409. |
| Frontend accessibility | client/src/Modal.jsx and App.jsx | Review form labels, keyboard interactions and mobile layout. Suggest one genuine improvement. | Check tab order, Escape, mobile width; rebuild and run the browser smoke test. |
| Test coverage | server/test/api.test.js | Identify one uncovered edge case and suggest a focused regression test. | Review the test, implement independently, then execute npm test and record output. |
| Optional README review | README.md | Review setup steps for a first-time Windows user, without inventing results. | Start the project from a clean terminal; confirm all instructions work. |

## Actual activity records

For each of 3–5 sessions, fill this out with your real result, date and evidence. Save before submission.
- Activity / date:
- File(s) and prompt actually used:
- What Code0 suggested:
- What I accepted, changed or rejected and why:
- Independent verification (command / manual workflow / actual result):
- Final outcome and optional evidence screenshot:

Repeat as needed. Add a short summary of the completed records to README's Code0 usage section. The proposed prompts above are not evidence of tool use.
