# SupportDesk AI

SupportDesk AI is an internal support-ticket application. Customers submit and track requests; support admins review tickets, reply, and maintain a knowledge base. When a ticket is created, the API classifies it, estimates confidence, and searches local knowledge-base articles for a suggested answer. It runs with a rule-based fallback and MongoDB, so no paid AI API key is required.

## Project links

- **Public GitHub repository:** _Add the repository URL after publishing the project._
- **Demo recording:** _Add a link after recording the walkthrough._
- **Screenshots:** _Add screenshots to `docs/screenshots/` and link them here._

These links are placeholders; no public repository or recording has been created from this workspace.

## Features

- Customer registration and login with JWT authentication and hashed passwords.
- Customer dashboard showing their own tickets and ticket detail pages.
- Synchronous ticket triage: category, priority, confidence, suggested answer, and escalation to `needs-review` below 0.6 confidence.
- Local keyword-overlap retrieval against editable knowledge-base articles.
- Admin inbox showing all tickets, with status, category, and priority filters.
- Admin ticket updates, category and priority overrides, replies, status changes, and deletion.
- Admin knowledge-base create, edit, and delete operations.
- Input validation, field-level validation errors, centralized API error handling, and role-protected routes.
- Optional Groq or OpenAI-compatible classification when a provider key is configured; local rules remain available when a key is absent or a provider call fails.

## Technologies

- **Frontend:** React, Vite, React Router, Context API, Axios, CSS.
- **Backend:** Node.js, Express, Mongoose, MongoDB, JWT, bcryptjs, express-validator.
- **Testing:** Node.js test runner and Supertest.

## Architecture

```text
React browser app
      │ Axios requests with JWT
      ▼
Express API ── authentication, validation, role checks, ticket/article routes
      │
      ├── Ticket creation → rule classifier (or optional LLM)
      │                  → keyword retrieval across Article records
      │                  → Ticket with category, confidence, answer, and status
      ▼
MongoDB via Mongoose
```

The ticket triage service runs on the server while a ticket is created. Retrieval uses basic keyword overlap rather than embeddings or a vector database. The matched article supplies the suggested answer; the optional LLM is used for classification fields.

## Requirements

- Node.js **20.19 or newer** and npm.
- MongoDB Community Server running locally on port `27017`, or a MongoDB URI configured in `server/.env`.

## Installation and setup

Open PowerShell in the project directory (`D:\Frigga Cloud`).

1. Install the root, server, and client packages:

   ```powershell
   npm install
   npm run install:all
   ```

2. Create environment files if they do not already exist:

   ```powershell
   if (!(Test-Path server/.env)) { Copy-Item server/.env.example server/.env }
   if (!(Test-Path client/.env)) { Copy-Item client/.env.example client/.env }
   ```

   Set a long random `JWT_SECRET` in `server/.env`. You can generate one in PowerShell with:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   The prepared workspace already has local environment files and a generated JWT secret. `.env` files are ignored by git; only the placeholder `.env.example` files belong in the repository.

3. Start MongoDB. Check the Windows service from PowerShell if it is installed as a service:

   ```powershell
   Get-Service MongoDB
   ```

4. Create or update the local admin account and add the three starter articles:

   ```powershell
   npm run seed
   ```

   The command reads `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` from `server/.env`. The prepared workspace uses `admin@supportdesk.local` / `SupportDesk!2026`. The example file uses `ChangeMe123!`; change demo credentials before sharing or exposing the app.

## Run the application

From the project root, run:

```powershell
npm run dev
```

Keep that terminal open and visit **http://localhost:5173**. The API health endpoint is **http://localhost:5000/api/health**. Sign in with the admin credentials above or register a customer account from the sign-in page. Press **Ctrl+C** in the terminal to stop both development servers.

To run the services in separate terminals instead:

```powershell
npm run dev --prefix server
```

```powershell
npm run dev --prefix client
```

To make a production frontend bundle, run `npm run build --prefix client`. Start the API with `npm start --prefix server`.

## Testing and debugging

With MongoDB running, execute the backend tests:

```powershell
npm test --prefix server
```

The tests cover customer registration without leaking password hashes, successful and failed login, ticket validation errors, and rejection of an admin-only request from a customer. They use the separate `supportdesk_test` database so the demo database is not cleared. If overriding `TEST_MONGO_URI`, keep its database name as `supportdesk_test`.

The client production build can be checked with:

```powershell
npm run build --prefix client
```

## Demo walkthrough

Run `npm run seed` first. For an accurate local rule-based demo, leave both `GROQ_API_KEY` and `OPENAI_API_KEY` unset. With a provider key, category, priority, and confidence can vary; low confidence still escalates to `needs-review`.

1. Register a customer and show the empty ticket dashboard. Try registering the same email again and signing in with a wrong password to show error handling.
2. Submit a billing ticket with subject **“Question about a duplicate charge”** and description **“I noticed two charges for the same invoice amount on my account this month and would like this looked into, along with a refund if it's a mistake.”** With local rules, it should classify as billing, confidence `0.86`, low priority, and open status. The seeded billing article should be suggested.
3. Submit an urgent technical ticket, for example subject **“App crashes when uploading files - urgent”** and description **“The app keeps showing an error and crashes every time I try to upload a document. This is urgent as I need to submit it today.”** Local rules should classify it as technical, high priority, confidence `0.86`, and open status.
4. Submit an ambiguous ticket with no category keywords, such as subject **“Not sure what to do next”** and description **“Something feels off and I don't know how to proceed. Could someone take a look and let me know your thoughts?”** It should be categorized as other, confidence `0.48`, low priority, and `needs-review`.
5. Sign in as admin in a separate browser profile, filter the inbox, open the escalated request, override a field, add a reply, and resolve the ticket. Switch back to the customer view and show the updated status and reply.
6. In the admin knowledge base, create an article titled **“Speed up a slow dashboard”**, with useful troubleshooting content and tags such as `technical`, `slow`, and `loading`. Submit a new slow-dashboard ticket and show the new article as its suggestion. Edit and delete a demo article afterward if appropriate.
7. Show `/api/health` and run `npm test --prefix server` in the terminal.

Record a 2–3 minute walkthrough using this sequence and add the resulting screenshots/video link above before submission.

## Screenshots and demonstration

_Pending: add screenshots of customer registration, ticket triage, needs-review escalation, admin inbox filters, admin resolution, and knowledge-base article matching._

_Pending: add a short demo recording link._

## AI development experience

This workspace was developed with Codex assistance. **Code0 and Claude/Claude Code were not used for the implementation documented here.** The task brief requires personal use of the Code0 VS Code extension and independent verification. Complete the proposed activities below yourself, then replace each pending note with what you actually prompted, checked, and observed. Do not present a proposed task as completed usage.

### Code0 VS Code extension activities

Use the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) for 3–5 activities, then record the real session details and independent checks.

| Proposed Code0 activity | Personal verification and outcome |
| --- | --- |
| Ask Code0 to trace ticket creation from the Express route through triage, retrieval, and the Mongoose model. | _Pending: record what you traced and independently checked in the code._ |
| Ask Code0 to review auth and role checks for customer/admin routes. | _Pending: verify with the relevant API requests and record the observed status codes._ |
| Ask Code0 to explain the confidence and `needs-review` rules using sample tickets. | _Pending: compare its explanation with `server/services/triageService.js` and record actual outputs._ |
| Ask Code0 to review the article matching flow before and after adding a knowledge-base article. | _Pending: run the described ticket examples and record whether the suggestion changed._ |
| Ask Code0 to review the backend validation tests and suggest one useful edge case. | _Pending: implement or reject the suggestion, run the tests, and record the reason and result._ |

### Claude Code task ideas

These are **proposed tasks, not completed Claude usage**. If Claude or Claude Code is part of your process, perform the tasks and replace the pending notes with the actual prompts, independent checks, and results.

1. **Audit the demo classifier examples.** Ask Claude Code to predict the category, priority, confidence, and status for the billing, urgent-upload, and ambiguous-ticket examples. Independently compare each prediction with `triageService.js` and an API-created ticket. _Result: pending._
2. **Review ticket authorization.** Ask Claude Code to inspect owner/admin access for `GET /api/tickets/:id` and admin-only ticket updates. Verify the conclusions using customer and admin tokens, then record the response codes. _Result: pending._
3. **Check knowledge-base retrieval.** Ask Claude Code to reason through the “Speed up a slow dashboard” example against `retrievalService.js`. Create the article and ticket, inspect the actual suggestion, and record any difference from the prediction. _Result: pending._
4. **Suggest an API regression case.** Ask Claude Code to review `server/tests/api.test.js` and propose a meaningful missing case. Decide whether it belongs in the suite, implement it if useful, run `npm test --prefix server`, and record the output. _Result: pending._

## Known limitations

- Without an LLM key, classification uses straightforward keyword and urgency rules; it is not a trained model.
- Article retrieval uses keyword overlap rather than embeddings, and can miss semantically related wording.
- There is no password-reset email, attachment upload, or outbound email notification.
- Admin replies are saved on the ticket and shown in the customer detail page; they are not emailed.
- This is a local technical-assessment project. Change demo credentials and configure production security before deploying it publicly.
