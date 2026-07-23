# PRODUCT REQUIREMENTS DOCUMENT
# TITIPTIN — RESPONSIVE WORKPLACE TITIP FOOD AND DRINK WEB APPLICATION

**Document status:** Approved for implementation  
**Document role:** Single source of truth for Codex  
**Repository structure:** Monorepo-style root with `FE/` and `BE/` directories  
**Application type:** Responsive full-stack web application  
**Frontend deployment target:** Vercel  
**Backend platform:** Supabase  
**AI runtime:** Transformers.js in the browser  
**AI model:** Qwen2.5-0.5B-Instruct ONNX  
**Primary UI language:** Indonesian  
**Code and technical documentation language:** English  
**Initial implementation constraint:** 2.5-hour speedrun  
**Last updated:** 2026-07-23  

---

# 1. DOCUMENT PURPOSE

This Product Requirements Document defines the approved scope, user experience, functional requirements, data model, entity relationships, security controls, AI integration, project scaffolding, deployment structure, implementation sequence, acceptance criteria, and documentation obligations for TitipTin.

Codex must treat this PRD as the authoritative product specification.

The PRD defines what the product is required to become.

The root `README.md` defines what has currently been implemented, what remains incomplete, what is blocked, what has been deferred, and what has been intentionally removed.

```text
PRD
= Required target state.

README.md
= Current implementation state.
```

Codex must not:

- silently add unapproved features,
- silently remove approved requirements,
- change the central titip workflow without explicit approval,
- weaken security requirements,
- expose private payment proof or full bank account details,
- replace the approved technology stack without documenting the reason,
- mark placeholders or mock-only behavior as complete,
- mark a functional requirement complete when only the interface exists,
- omit incomplete work from `README.md`,
- store AI output without user confirmation,
- process sensitive payment data using the AI model.

No implementation task is complete until:

1. The code is implemented.
2. Input validation is implemented.
3. Authorization is enforced.
4. Relevant loading, error, empty, and success states are handled.
5. Responsive behavior is verified.
6. The feature is connected to real application data.
7. Its acceptance criteria are satisfied.
8. Relevant security requirements are verified.
9. `README.md` is updated accurately.
10. Any remaining limitation is documented.

---

# 2. PRODUCT OVERVIEW

TitipTin is a responsive workplace web application for coordinating informal food and drink purchasing requests, commonly called “titip” or “nitip.”

In a workplace, some employees may be unable to leave their workstation because of urgent or accumulated work. Another employee with a lighter workload may be able to leave the office to purchase food or drinks.

The available employee creates a temporary titip session. Other employees submit food or drink requests into that session. The buyer then manages the consolidated shopping list, item availability, final prices, delivery, payment instructions, proof-of-payment submissions, and payment confirmation.

The application replaces unstructured coordination through verbal communication and scattered group-chat messages with one traceable workflow.

The core product flow is:

```text
Buyer creates a titip session
→ coworkers submit orders
→ buyer closes the session
→ buyer starts shopping
→ buyer marks requested items as purchased or unavailable
→ buyer enters final prices
→ buyer marks purchased items as delivered
→ requesters transfer payment
→ requesters upload proof of payment
→ buyer confirms or rejects payment
→ unresolved payments remain visible
→ completed session remains available in history
→ buyer may export one session to Excel
```

---

# 3. PROBLEM STATEMENT

Informal workplace titip arrangements are usually managed through group chat, direct messages, or verbal communication. This creates recurring operational problems:

- Orders may be overlooked.
- Item quantities may be unclear.
- Customization notes may be incomplete.
- Late orders may arrive after the buyer has departed.
- The buyer must manually combine multiple messages into one list.
- Similar orders may be difficult to group.
- Final prices may differ from estimated prices.
- Requesters may forget to pay.
- Buyers may forget who has already paid.
- Payment proof may be scattered across several chats.
- Buyers may be uncertain whether submitted proof has been verified.
- Employees may forget what they ordered.
- Completed titip sessions may have no permanent reconciliation record.
- Buyers may need to recreate session data manually in a spreadsheet.

The application must provide one controlled record of:

- who created the session,
- where the buyer is going,
- when orders close,
- who submitted an order,
- what each participant ordered,
- item quantities,
- customization notes,
- item availability,
- final prices,
- delivery status,
- the buyer’s selected payment destination,
- payment-proof submission,
- payment confirmation or rejection,
- outstanding balances,
- and historical session information.

---

# 4. PRODUCT GOALS

## 4.1 Primary goals

The product shall:

1. Allow authenticated employees to create titip sessions.
2. Allow authenticated coworkers to view and join open sessions.
3. Allow requesters to submit one or more food or drink items.
4. Allow requesters to edit or cancel orders while the session remains open.
5. Allow the buyer to close a session manually.
6. Prevent new orders after the configured deadline.
7. Provide the buyer with a consolidated shopping list.
8. Allow the buyer to mark items as purchased or unavailable.
9. Allow the buyer to enter actual final prices.
10. Calculate the total owed by each requester.
11. Allow users to save optional payment-account information.
12. Allow the buyer to select or override the payment account for each session.
13. Allow requesters to upload proof of payment.
14. Allow the buyer to confirm or reject submitted payment proof.
15. Remind requesters about unpaid delivered orders.
16. Remind buyers about pending proof verification and unresolved session tasks.
17. Preserve session history.
18. Provide payment reconciliation for each completed session.
19. Allow the buyer to export session data as an XLSX workbook.
20. Provide optional browser-side AI assistance for informal order parsing.
21. Provide optional AI-assisted ambiguity warnings.
22. Provide an optional AI-generated grouped shopping summary if time permits.
23. Work on desktop, tablet, and mobile browsers.
24. Protect user identity, account details, payment proof, and transaction data.
25. Maintain an up-to-date project README throughout implementation.

## 4.2 Secondary goals

The product should:

- reduce order confusion,
- reduce forgotten payments,
- reduce manual tracking,
- create a clear historical record,
- improve mobile convenience,
- demonstrate practical client-side AI,
- remain fully usable without AI,
- avoid reliance on paid external AI APIs,
- remain small enough to complete as a constrained MVP.

---

# 5. NON-GOALS

The MVP is not intended to become:

- a public food marketplace,
- a delivery-driver platform,
- a courier platform,
- a restaurant-management system,
- a payment gateway,
- a banking application,
- an expense-reimbursement platform,
- a payroll-deduction system,
- an employee-workload monitoring system,
- an attendance system,
- a manager-approval system,
- a native Android application,
- a native iOS application,
- an offline-first application,
- a group-chat replacement,
- a multi-company SaaS platform,
- a multi-merchant ordering marketplace.

---

# 6. TARGET USERS AND ROLES

## 6.1 Buyer

An authenticated employee who is available to leave the workplace and purchase food or drinks for coworkers.

The buyer may:

- create a titip session,
- define the destination,
- define the order deadline,
- select a payment account,
- view all orders in their own session,
- close the session,
- start shopping,
- mark items as purchased or unavailable,
- enter final prices,
- mark items as delivered,
- review payment proof,
- confirm or reject payment,
- view complete session history,
- view reconciliation summaries,
- export the session to Excel.

## 6.2 Requester

An authenticated employee who submits an order to another employee’s titip session.

The requester may:

- view open sessions,
- join an open session,
- submit one or more items,
- optionally use AI assistance,
- edit or cancel their own order while the session is open,
- view final prices,
- view payment instructions,
- upload proof of payment,
- replace rejected payment proof,
- view their own session history,
- view reminders related to their own order.

## 6.3 Participant

A user is considered a participant when the user:

- created the session, or
- submitted an order in the session.

Unrelated authenticated users must not be able to access completed session details.

---

# 7. APPROVED MVP SCOPE

## 7.1 Authentication and profiles

In scope:

- registration,
- login,
- logout,
- protected routes,
- basic user profile,
- display name,
- optional default payment account,
- profile editing.

## 7.2 Titip sessions

In scope:

- create session,
- destination or merchant,
- optional session description,
- order deadline,
- estimated departure time,
- selected payment account,
- active session list,
- session detail,
- manual session closure,
- automatic order rejection after deadline,
- shopping status,
- completion,
- cancellation,
- session history.

## 7.3 Orders

In scope:

- one requester may submit multiple items,
- item name,
- quantity,
- optional estimated unit price,
- notes,
- edit own order while open,
- cancel own order while open,
- purchase status,
- unavailable status,
- final unit price,
- final line total,
- delivery status.

## 7.4 Payment workflow

In scope:

- buyer payment account,
- payment-account snapshot per session,
- amount owed,
- proof-of-payment image upload,
- buyer proof review,
- proof rejection,
- proof replacement,
- buyer payment confirmation,
- outstanding-balance calculation.

## 7.5 Reminders

In scope:

- in-app reminder cards,
- unpaid-order reminders,
- pending-proof reminders,
- rejected-proof reminders,
- final-price-available reminders,
- near-deadline session reminders,
- unread indicators.

## 7.6 History and reconciliation

In scope:

- sessions created by the user,
- sessions joined by the user,
- full buyer-side history,
- requester-specific history,
- item-level details,
- payment statuses,
- financial summary,
- unpaid indicators,
- date filtering,
- destination search.

## 7.7 Excel export

In scope:

- one session per XLSX file,
- buyer-only export,
- session summary sheet,
- order-item sheet,
- payment-summary sheet,
- account-number masking,
- formula-injection protection,
- no payment-proof image in the workbook.

## 7.8 AI

In scope:

- client-side Qwen model,
- informal order parsing,
- ambiguity detection,
- editable preview,
- manual fallback,
- optional grouped shopping summary if time permits.

## 7.9 Responsive behavior

In scope:

- desktop layout,
- tablet layout,
- mobile layout,
- touch-friendly controls,
- mobile cards instead of oversized tables,
- mobile navigation,
- responsive forms,
- responsive dialogs and sheets.

## 7.10 Documentation

In scope:

- root `README.md`,
- `FE/README.md`,
- `BE/README.md`,
- current scope tracking,
- completed FR tracking,
- incomplete FR tracking,
- blockers,
- known issues,
- deployment instructions,
- environment-variable instructions,
- security implementation status.

---

# 8. OUT OF SCOPE

The following must not be implemented in the MVP unless explicitly requested later:

- OCR,
- menu-image extraction,
- receipt OCR,
- bank-transfer OCR,
- payment-proof OCR,
- automatic payment verification,
- open-banking integration,
- payment gateway,
- refunds,
- payment splitting by percentage,
- service fees,
- WhatsApp reminders,
- email reminders,
- SMS reminders,
- browser push notifications,
- native mobile notifications,
- real-time GPS,
- delivery tracking,
- restaurant APIs,
- GoFood integration,
- GrabFood integration,
- ShopeeFood integration,
- chat inside a session,
- voice ordering,
- food recommendations,
- employee workload analysis,
- attendance tracking,
- manager approval,
- multiple buyers in one session,
- multi-company tenancy,
- public session access,
- anonymous ordering,
- custom model fine-tuning during the speedrun,
- model inference in a Vercel serverless function,
- public payment-proof URLs.

---

# 9. CORE BUSINESS RULES

1. Only authenticated users may use the application.
2. Only the session creator is the buyer.
3. A session has exactly one buyer.
4. A requester may submit multiple items in one session.
5. A requester may have only one active order container per session.
6. Orders may only be created, edited, or cancelled while the session is open.
7. The application must reject order changes after the deadline even if the session status has not yet been updated.
8. Only the buyer may manually close, cancel, start shopping, or complete the session.
9. Only the buyer may enter final prices.
10. Only the buyer may mark an item purchased or unavailable.
11. Only the order owner may upload payment proof.
12. Payment proof submission does not mean payment is confirmed.
13. Only the buyer may confirm or reject payment.
14. A rejected proof may be replaced by the requester.
15. Payment status is independent from delivery status.
16. An item may be delivered while payment remains unpaid.
17. A session may be completed while some orders remain unpaid.
18. Completed sessions must remain accessible as history.
19. The full payment account must not appear in general list views.
20. Payment proof must remain private.
21. AI output must never be saved automatically.
22. Manual ordering must always remain available.
23. AI must never receive bank account details or payment-proof images.
24. Excel export must not include signed storage URLs or proof images.
25. README updates are mandatory after meaningful implementation changes.

---

# 10. STATUS MODELS

## 10.1 Session status

```text
OPEN
CLOSED
SHOPPING
COMPLETED
CANCELLED
```

Definitions:

- `OPEN`: Requesters may submit, edit, or cancel orders.
- `CLOSED`: Orders are locked and the buyer has not yet started shopping.
- `SHOPPING`: The buyer is currently purchasing items.
- `COMPLETED`: The titip activity is finished.
- `CANCELLED`: The titip session was cancelled.

Allowed transitions:

```text
OPEN → CLOSED
OPEN → CANCELLED
CLOSED → SHOPPING
CLOSED → CANCELLED
SHOPPING → COMPLETED
SHOPPING → CANCELLED
```

The system must not permit invalid backward transitions in the MVP.

## 10.2 Order status

```text
REQUESTED
PARTIALLY_PURCHASED
PURCHASED
UNAVAILABLE
DELIVERED
CANCELLED
```

Guidance:

- Use item-level status as the source of truth.
- The order-level status may be derived from its items.
- `PARTIALLY_PURCHASED` applies when some items were purchased and others unavailable.
- A requester may cancel only while the session is open.
- The buyer may mark individual items unavailable.

## 10.3 Item status

```text
REQUESTED
PURCHASED
UNAVAILABLE
DELIVERED
CANCELLED
```

## 10.4 Payment status

```text
UNPAID
PROOF_SUBMITTED
PROOF_REJECTED
PAID
```

Definitions:

- `UNPAID`: No active payment proof has been submitted.
- `PROOF_SUBMITTED`: The requester uploaded proof and awaits buyer review.
- `PROOF_REJECTED`: The buyer rejected the submitted proof.
- `PAID`: The buyer confirmed payment.

Allowed transitions:

```text
UNPAID → PROOF_SUBMITTED
PROOF_SUBMITTED → PAID
PROOF_SUBMITTED → PROOF_REJECTED
PROOF_REJECTED → PROOF_SUBMITTED
```

---

# 11. USER STORIES

## US-001 — Register

**As an employee,**  
I want to register an account,  
so that I can participate in titip sessions.

Acceptance criteria:

- The user may register with email and password.
- Passwords are handled by Supabase Auth.
- The application never stores a plain-text password.
- A profile record is created for the authenticated user.
- Registration errors are displayed clearly.

## US-002 — Login

**As a registered employee,**  
I want to log in,  
so that I can access protected session and order data.

Acceptance criteria:

- Valid credentials create an authenticated session.
- Invalid credentials show an error.
- Protected pages redirect unauthenticated users.
- Logout clears the session.

## US-003 — Save payment account

**As a potential buyer,**  
I want to save an optional payment account in my profile,  
so that I can reuse it in future sessions.

Acceptance criteria:

- Payment-account entry is optional.
- The user may enter provider, account number, and account-holder name.
- The full account number is visible only to the owner in profile management.
- General UI displays a masked version.
- The account may be edited or deleted.

## US-004 — Create session

**As a buyer,**  
I want to create a titip session,  
so that coworkers can submit orders before I leave.

Acceptance criteria:

- The buyer enters destination.
- The buyer enters an order deadline.
- The buyer may enter estimated departure time.
- The buyer may enter an optional description.
- The buyer selects a saved payment account or enters a session override.
- The selected account is copied into the session as a snapshot.
- The session starts in `OPEN`.

## US-005 — View active sessions

**As a requester,**  
I want to see open titip sessions,  
so that I can submit an order.

Acceptance criteria:

- Only active `OPEN` sessions appear in the primary list.
- Each card shows destination, buyer, deadline, and time remaining.
- Expired sessions do not accept orders.
- Sessions owned by the current user are clearly identified.

## US-006 — Submit order

**As a requester,**  
I want to submit one or more food or drink items,  
so that the buyer can purchase them for me.

Acceptance criteria:

- The requester can add multiple items.
- Each item includes name and quantity.
- Notes are optional.
- Estimated price is optional.
- The session must still be open.
- The requester cannot submit into a completed or cancelled session.
- The submitted order appears immediately in the session.

## US-007 — Use AI parser

**As a requester,**  
I want to type my order informally,  
so that the system can help populate the structured order form.

Acceptance criteria:

- AI is optional.
- The model loads only after the user activates AI assistance.
- The system shows model-loading progress.
- AI returns proposed items and warnings.
- The result appears in an editable preview.
- The user must confirm before data enters the real order form.
- Invalid AI output falls back to manual entry.
- AI failure does not block ordering.

## US-008 — Detect unclear order

**As a requester,**  
I want the system to warn me when my order may be unclear,  
so that I can provide better instructions.

Acceptance criteria:

- Warnings are advisory.
- Warnings do not block submission.
- The AI must not invent missing preferences.
- The requester may ignore or resolve warnings.

## US-009 — Edit order

**As a requester,**  
I want to edit my order while the session is open,  
so that I can correct mistakes.

Acceptance criteria:

- Only the order owner may edit.
- Editing is blocked after session closure or deadline.
- Updated data is validated.
- Other users’ orders are not editable.

## US-010 — Cancel order

**As a requester,**  
I want to cancel my order before the deadline,  
so that the buyer does not purchase it.

Acceptance criteria:

- Only the order owner may cancel.
- Cancellation is allowed only while the session is open.
- Cancelled items are excluded from purchase totals.

## US-011 — Close session

**As a buyer,**  
I want to close the session,  
so that no more requests can be submitted.

Acceptance criteria:

- Only the buyer may close the session.
- Closing changes the status to `CLOSED`.
- Requesters can no longer edit or submit.
- Existing orders remain visible.

## US-012 — View shopping list

**As a buyer,**  
I want one consolidated shopping list,  
so that I do not need to read separate chat messages.

Acceptance criteria:

- The buyer can view all active items.
- Items show requester, quantity, and notes.
- Similar items may be grouped deterministically.
- Individual requester attribution remains available.
- AI grouping is optional and must not replace raw records.

## US-013 — Update purchase result

**As a buyer,**  
I want to mark items as purchased or unavailable,  
so that requesters know the result.

Acceptance criteria:

- Only the buyer may update purchase status.
- Purchased items may receive final prices.
- Unavailable items have no payable total.
- Status updates are visible to the requester.

## US-014 — Enter final price

**As a buyer,**  
I want to enter the actual final price,  
so that each requester knows the correct amount owed.

Acceptance criteria:

- Only the buyer may enter or update final prices.
- Final prices must be non-negative integers.
- Line total equals quantity multiplied by final unit price.
- Requester total is calculated from purchased items only.
- Unavailable and cancelled items do not contribute to the total.

## US-015 — View payment instructions

**As a requester,**  
I want to view the buyer’s payment details,  
so that I can transfer the correct amount.

Acceptance criteria:

- Only participants can view session payment details.
- The account number is masked in summary views.
- Full account details are shown only on the dedicated payment section.
- The amount owed is clearly displayed.
- A copy button may be provided for account number and amount.

## US-016 — Upload proof of payment

**As a requester,**  
I want to upload proof of payment,  
so that the buyer can verify that I paid.

Acceptance criteria:

- Only the order owner may upload proof.
- One active proof is allowed per order.
- Accepted formats are JPG, JPEG, PNG, and WebP.
- Maximum file size is 5 MB.
- The file is stored in a private bucket.
- Upload changes payment status to `PROOF_SUBMITTED`.
- The UI warns users to crop unrelated sensitive information.

## US-017 — Review proof of payment

**As a buyer,**  
I want to review submitted payment proof,  
so that I can confirm whether payment was received.

Acceptance criteria:

- Only the session buyer may view proofs for that session.
- Proof is accessed through an authorized short-lived signed URL.
- Buyer may confirm or reject.
- Confirmation changes payment status to `PAID`.
- Rejection changes payment status to `PROOF_REJECTED`.
- Rejection may include an optional reason.

## US-018 — Replace rejected proof

**As a requester,**  
I want to replace rejected proof,  
so that I can correct the submission.

Acceptance criteria:

- Replacement is allowed only when status is `PROOF_REJECTED`.
- The requester may upload a new valid file.
- The old proof is no longer treated as active.
- Payment status returns to `PROOF_SUBMITTED`.

## US-019 — Receive reminders

**As a participant,**  
I want relevant in-app reminders,  
so that unresolved actions are not forgotten.

Acceptance criteria:

- Requesters see payment-due reminders.
- Buyers see pending-proof reminders.
- Rejected proof creates a requester reminder.
- Final-price availability creates a requester reminder.
- Session deadline warnings are shown before closure.
- Reminders may be marked read.
- Resolved conditions should not continue generating duplicate reminders.

## US-020 — View session history

**As a participant,**  
I want to view previous titip sessions,  
so that I can verify what was ordered and paid.

Acceptance criteria:

- Buyers may view complete sessions they created.
- Requesters may view sessions they joined and their own order details.
- Unrelated users cannot access completed session details.
- History supports destination search.
- History supports date range and status filters.
- Unpaid and pending statuses are clearly visible.

## US-021 — View reconciliation summary

**As a buyer,**  
I want a financial summary of a session,  
so that I know who has paid and what remains outstanding.

Acceptance criteria:

- The summary shows final purchase total.
- The summary shows confirmed-payment total.
- The summary shows outstanding balance.
- The summary shows paid, unpaid, pending-proof, and rejected-proof counts.
- Values are calculated from stored order and payment data.

## US-022 — Export to Excel

**As a buyer,**  
I want to export a session to Excel,  
so that I can retain or review a formal record.

Acceptance criteria:

- Only the session buyer may export.
- Export is generated on demand.
- File format is `.xlsx`.
- Workbook contains session summary, order items, and payment summary.
- Account numbers are masked.
- Payment-proof images, paths, and URLs are excluded.
- User-controlled spreadsheet cells are sanitized against formula injection.

---

# 12. FUNCTIONAL REQUIREMENTS

## 12.1 Authentication and profile

### FR-AUTH-001
The system shall allow users to register using email and password.  
**Priority:** P0

### FR-AUTH-002
The system shall allow registered users to log in and log out.  
**Priority:** P0

### FR-AUTH-003
The system shall protect all application pages except authentication pages.  
**Priority:** P0

### FR-PROFILE-001
The system shall maintain one profile for each authenticated user.  
**Priority:** P0

### FR-PROFILE-002
The user shall be able to update their display name.  
**Priority:** P1

### FR-PROFILE-003
The user shall be able to manage optional payment accounts.  
**Priority:** P0

## 12.2 Session management

### FR-SESSION-001
An authenticated user shall be able to create a titip session.  
**Priority:** P0

### FR-SESSION-002
A session shall include destination, deadline, buyer, status, and payment-account snapshot.  
**Priority:** P0

### FR-SESSION-003
A session may include description and estimated departure time.  
**Priority:** P1

### FR-SESSION-004
The system shall list active open sessions.  
**Priority:** P0

### FR-SESSION-005
Only the buyer shall be able to close, start shopping, complete, or cancel their session.  
**Priority:** P0

### FR-SESSION-006
The system shall reject order mutations after the session deadline even if the stored status remains `OPEN`.  
**Priority:** P0

### FR-SESSION-007
The system shall preserve completed and cancelled sessions.  
**Priority:** P0

## 12.3 Order management

### FR-ORDER-001
A requester shall be able to create one order containing one or more items in an open session.  
**Priority:** P0

### FR-ORDER-002
Each item shall contain item name and quantity.  
**Priority:** P0

### FR-ORDER-003
Each item may contain notes and estimated unit price.  
**Priority:** P1

### FR-ORDER-004
A requester shall be able to edit their own order while the session is open.  
**Priority:** P0

### FR-ORDER-005
A requester shall be able to cancel their own order while the session is open.  
**Priority:** P0

### FR-ORDER-006
The buyer shall be able to view all non-cancelled orders in their session.  
**Priority:** P0

### FR-ORDER-007
The buyer shall be able to update item purchase status.  
**Priority:** P0

### FR-ORDER-008
The buyer shall be able to enter final unit prices.  
**Priority:** P0

### FR-ORDER-009
The system shall calculate final line and requester totals.  
**Priority:** P0

### FR-ORDER-010
The buyer shall be able to mark purchased items as delivered.  
**Priority:** P0

## 12.4 Payment accounts

### FR-PAYMENT-ACCOUNT-001
A user may save one or more payment accounts in their profile.  
**Priority:** P0

### FR-PAYMENT-ACCOUNT-002
A session creator may select a saved payment account or enter a session-specific account.  
**Priority:** P0

### FR-PAYMENT-ACCOUNT-003
Selected account details shall be copied into the session record as a snapshot.  
**Priority:** P0

### FR-PAYMENT-ACCOUNT-004
The system shall mask account numbers outside dedicated payment instructions.  
**Priority:** P0

## 12.5 Payment proof and verification

### FR-PAYMENT-001
The requester shall be able to upload one active payment-proof image for their order.  
**Priority:** P0

### FR-PAYMENT-002
The system shall accept JPG, JPEG, PNG, and WebP files up to 5 MB.  
**Priority:** P0

### FR-PAYMENT-003
Payment proof shall be stored in a private Supabase Storage bucket.  
**Priority:** P0

### FR-PAYMENT-004
Only the requester and corresponding session buyer may access the proof.  
**Priority:** P0

### FR-PAYMENT-005
The buyer shall be able to confirm or reject submitted payment proof.  
**Priority:** P0

### FR-PAYMENT-006
The requester shall be able to replace rejected proof.  
**Priority:** P1

### FR-PAYMENT-007
The system shall store proof submission, rejection, and confirmation timestamps.  
**Priority:** P0

## 12.6 Reminders

### FR-REMINDER-001
The system shall display reminders for delivered orders that remain unpaid.  
**Priority:** P0

### FR-REMINDER-002
The system shall display reminders to buyers for pending payment-proof review.  
**Priority:** P0

### FR-REMINDER-003
The system shall display reminders to requesters when proof is rejected.  
**Priority:** P1

### FR-REMINDER-004
The system shall display a reminder when final prices become available.  
**Priority:** P1

### FR-REMINDER-005
The system shall support read and unread reminder state.  
**Priority:** P1

### FR-REMINDER-006
The system shall avoid duplicate active reminders for the same underlying condition.  
**Priority:** P1

## 12.7 Session history and reconciliation

### FR-HISTORY-001
The system shall preserve completed and cancelled session records.  
**Priority:** P0

### FR-HISTORY-002
The buyer shall be able to view complete session, order, delivery, and payment information for sessions they created.  
**Priority:** P0

### FR-HISTORY-003
A requester shall be able to view historical sessions they joined and details of their own orders.  
**Priority:** P1

### FR-HISTORY-004
The system shall display total purchased value, paid total, and outstanding balance for each session.  
**Priority:** P0

### FR-HISTORY-005
The system shall identify paid, unpaid, pending-proof, and rejected-proof requesters.  
**Priority:** P0

### FR-HISTORY-006
History shall support search by destination and filtering by date and status.  
**Priority:** P1

## 12.8 Excel export

### FR-EXPORT-001
The buyer shall be able to export one owned session as an XLSX workbook.  
**Priority:** P1

### FR-EXPORT-002
The workbook shall contain `Session Summary`, `Orders`, and `Payment Summary` sheets.  
**Priority:** P1

### FR-EXPORT-003
The export shall exclude proof images, proof paths, signed URLs, and unmasked account numbers.  
**Priority:** P0

### FR-EXPORT-004
The server shall verify session ownership before generating the workbook.  
**Priority:** P0

### FR-EXPORT-005
The export generator shall neutralize spreadsheet formula injection in user-controlled text fields.  
**Priority:** P0

## 12.9 AI

### FR-AI-001
The system shall optionally parse informal Indonesian order text into structured items.  
**Priority:** P2

### FR-AI-002
The AI parser shall return item name, quantity, notes, and ambiguity warnings.  
**Priority:** P2

### FR-AI-003
AI output shall be validated using Zod before display.  
**Priority:** P0 when AI is implemented

### FR-AI-004
AI output shall appear in an editable preview and shall never be submitted automatically.  
**Priority:** P0 when AI is implemented

### FR-AI-005
The AI model shall run client-side using Transformers.js and ONNX.  
**Priority:** P2

### FR-AI-006
The application shall preserve a manual order-entry path when AI is unavailable.  
**Priority:** P0

### FR-AI-007
The optional shopping-summary AI shall not replace the raw deterministic shopping list.  
**Priority:** P2

## 12.10 Documentation

### FR-DOC-001
Codex shall maintain the root `README.md` after every meaningful implementation update.  
**Priority:** P0

### FR-DOC-002
The README shall track all approved functional requirements and their current statuses.  
**Priority:** P0

### FR-DOC-003
The README shall list completed scope, remaining scope, blockers, known issues, and deferred work.  
**Priority:** P0

### FR-DOC-004
Codex shall not mark an FR as `Done` until its acceptance criteria and definition of done are met.  
**Priority:** P0

---

# 13. UI/UX FLOWS

## 13.1 Registration flow

```text
Open application
→ redirect to login if unauthenticated
→ choose Register
→ enter display name, email, and password
→ validate fields
→ create Supabase Auth account
→ create profile
→ redirect to dashboard
```

States:

- empty form,
- invalid form,
- submitting,
- registration error,
- success,
- email confirmation required if enabled.

## 13.2 Login flow

```text
Open login page
→ enter email and password
→ submit
→ Supabase validates credentials
→ authenticated user redirected to dashboard
```

## 13.3 Buyer session-creation flow

```text
Dashboard
→ select “Buat Sesi Titip”
→ enter destination
→ enter order deadline
→ optionally enter departure time and description
→ select saved payment account or create session override
→ review masked account preview
→ submit
→ session created as OPEN
→ redirect to session detail
```

## 13.4 Requester order flow

```text
Dashboard
→ open active session
→ review buyer, destination, and deadline
→ choose manual input or AI assistance
→ add one or more items
→ validate
→ review order
→ submit
→ display current order
```

## 13.5 AI-assisted order flow

```text
Open order form
→ type informal order text
→ select “Parse dengan AI”
→ lazy-load Qwen model
→ show download/preparation progress
→ run inference in Web Worker
→ extract JSON
→ validate with Zod
→ display editable proposed items and warnings
→ requester edits or accepts
→ copy items into ordinary form
→ requester manually submits
```

Failure path:

```text
Model fails or output is invalid
→ show “AI tidak tersedia”
→ preserve original text
→ continue with manual form
```

## 13.6 Buyer shopping flow

```text
Buyer opens own session
→ review submitted orders
→ close session
→ start shopping
→ view consolidated list
→ mark each item purchased or unavailable
→ enter final prices for purchased items
→ save
→ mark items delivered when handed over
```

## 13.7 Requester payment flow

```text
Final prices available
→ requester sees amount owed
→ requester opens payment instructions
→ copy account number and amount
→ transfer externally
→ upload proof image
→ status becomes PROOF_SUBMITTED
→ wait for buyer confirmation
```

## 13.8 Buyer payment verification flow

```text
Buyer receives pending-proof reminder
→ open session reconciliation
→ select requester
→ request short-lived proof URL
→ inspect proof
→ confirm or reject
→ payment status updates
→ corresponding reminder resolves or changes
```

## 13.9 Session history flow

```text
Open History
→ choose “Sesi Saya” or “Pesanan Saya”
→ search or filter
→ open historical session
→ view orders, totals, delivery status, and payment reconciliation
```

## 13.10 Excel export flow

```text
Buyer opens owned session history
→ select Export Excel
→ protected server route authenticates user
→ verify buyer owns session
→ query session data
→ sanitize cells
→ generate workbook
→ browser downloads XLSX
```

---

# 14. PAGE-BY-PAGE UI SPECIFICATION

## 14.1 Landing page

Route:

```text
/
```

Behavior:

- unauthenticated users see product summary and login/register actions,
- authenticated users may be redirected to dashboard.

## 14.2 Login page

Route:

```text
/login
```

Required elements:

- email input,
- password input,
- submit button,
- registration link,
- validation messages,
- loading state,
- authentication error.

## 14.3 Registration page

Route:

```text
/register
```

Required elements:

- display name,
- email,
- password,
- password confirmation,
- submit button,
- login link,
- password requirements.

## 14.4 Dashboard

Route:

```text
/dashboard
```

Required sections:

- active open sessions,
- sessions created by current user,
- unresolved requester payments,
- pending buyer proof reviews,
- unread reminders,
- primary create-session action.

Mobile:

- stacked cards,
- bottom or compact navigation,
- sticky primary action where appropriate.

Desktop:

- summary cards,
- two-column or three-column layout where space permits.

## 14.5 Session list

Route:

```text
/sessions
```

Required controls:

- active-session filter,
- destination search,
- status filter,
- cards with buyer, destination, deadline, and status.

## 14.6 Create session

Route:

```text
/sessions/new
```

Fields:

- destination,
- optional description,
- deadline,
- optional departure time,
- payment-account choice,
- optional session-specific payment details.

## 14.7 Session detail

Route:

```text
/sessions/[sessionId]
```

Required sections:

- session summary,
- deadline,
- buyer details,
- current status,
- current user’s participation state,
- current user’s order summary,
- payment instructions when applicable,
- buyer management link when owner.

## 14.8 Requester order page

Route:

```text
/sessions/[sessionId]/order
```

Required elements:

- session summary,
- AI order input,
- model progress,
- ambiguity warnings,
- editable AI preview,
- manual repeatable item form,
- submit/update/cancel actions.

## 14.9 Buyer manage page

Route:

```text
/sessions/[sessionId]/manage
```

Required sections:

- session controls,
- raw shopping list,
- optional grouped summary,
- requester-grouped items,
- item status controls,
- final price fields,
- delivery controls,
- payment reconciliation,
- pending-proof review.

## 14.10 History page

Route:

```text
/history
```

Tabs or sections:

- sessions created,
- sessions joined.

Filters:

- date range,
- status,
- destination,
- payment status.

## 14.11 Reminders page

Route:

```text
/reminders
```

Required elements:

- unread reminders,
- resolved or read reminders,
- direct links to related session or order,
- mark-as-read action.

## 14.12 Profile page

Route:

```text
/profile
```

Required sections:

- display name,
- account email,
- saved payment accounts,
- add/edit/delete account.

---

# 15. RESPONSIVE DESIGN REQUIREMENTS

The application must use a mobile-first responsive approach.

## 15.1 Minimum target widths

- Mobile: approximately 320 px and above.
- Tablet: approximately 768 px and above.
- Desktop: approximately 1024 px and above.

## 15.2 Mobile behavior

- Use stacked cards instead of wide tables.
- Use full-width buttons for primary actions where appropriate.
- Maintain touch targets of approximately 44 px.
- Avoid horizontal scrolling for core workflows.
- Use mobile drawers or sheets for secondary controls.
- Keep payment instructions readable without zooming.
- Ensure file upload is accessible from mobile browsers.

## 15.3 Desktop behavior

- Use tables for order and reconciliation data when appropriate.
- Display summary metrics in horizontal cards.
- Keep buyer management information visible without excessive page switching.

## 15.4 Responsive validation

Every P0 feature must be manually checked on:

- one narrow mobile viewport,
- one tablet viewport,
- one desktop viewport.

---

# 16. DATA MODEL

All primary identifiers should use UUIDs.

All timestamps should use timezone-aware PostgreSQL timestamps.

## 16.1 `profiles`

Purpose:

Store application-specific user profile information connected to Supabase Auth.

Columns:

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK; references `auth.users.id`; cascade delete |
| display_name | text | required; 1–100 characters |
| created_at | timestamptz | required; default now |
| updated_at | timestamptz | required; default now |

## 16.2 `payment_accounts`

Purpose:

Store optional reusable payment accounts owned by a user.

Columns:

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK to profiles |
| provider | text | required; max 50 |
| account_number | text | required; max 50 |
| account_holder_name | text | required; max 100 |
| is_default | boolean | default false |
| created_at | timestamptz | default now |
| updated_at | timestamptz | default now |

Rules:

- Only the owner may read or modify saved accounts.
- At most one default account per user.
- Account numbers must not appear in logs.

## 16.3 `titip_sessions`

Purpose:

Store each buyer-created titip activity.

Columns:

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| buyer_id | uuid | FK to profiles |
| destination | text | required; max 150 |
| description | text | optional; max 500 |
| order_deadline | timestamptz | required |
| estimated_departure_at | timestamptz | optional |
| status | session_status | required; default OPEN |
| payment_provider_snapshot | text | required |
| payment_account_number_snapshot | text | required |
| payment_account_holder_snapshot | text | required |
| closed_at | timestamptz | optional |
| shopping_started_at | timestamptz | optional |
| completed_at | timestamptz | optional |
| cancelled_at | timestamptz | optional |
| created_at | timestamptz | default now |
| updated_at | timestamptz | default now |

Rules:

- Payment-account snapshot is immutable after the session is created, except through an explicitly authorized buyer update before any order is submitted.
- Destination and deadline may only be edited by the buyer while status is `OPEN`.

## 16.4 `session_participants`

Purpose:

Record participation and simplify historical access checks.

Columns:

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| session_id | uuid | FK to titip_sessions |
| user_id | uuid | FK to profiles |
| role | text | `BUYER` or `REQUESTER` |
| joined_at | timestamptz | default now |

Constraints:

- unique `(session_id, user_id)`.

## 16.5 `orders`

Purpose:

Store one requester-level order container per session.

Columns:

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| session_id | uuid | FK to titip_sessions |
| requester_id | uuid | FK to profiles |
| status | order_status | required; default REQUESTED |
| payment_status | payment_status | required; default UNPAID |
| payment_rejection_reason | text | optional; max 500 |
| delivered_at | timestamptz | optional |
| payment_confirmed_at | timestamptz | optional |
| created_at | timestamptz | default now |
| updated_at | timestamptz | default now |

Constraints:

- unique `(session_id, requester_id)`.

## 16.6 `order_items`

Purpose:

Store individual requested items.

Columns:

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| order_id | uuid | FK to orders |
| name | text | required; max 100 |
| quantity | integer | required; 1–20 |
| notes | text | optional; max 300 |
| estimated_unit_price | bigint | optional; non-negative |
| final_unit_price | bigint | optional; non-negative |
| status | item_status | required; default REQUESTED |
| created_at | timestamptz | default now |
| updated_at | timestamptz | default now |

Derived value:

```text
final_line_total = quantity × final_unit_price
```

Final line total should be computed in application queries or a database view rather than stored redundantly unless performance later requires it.

## 16.7 `payment_proofs`

Purpose:

Track proof uploads and verification metadata.

Columns:

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| order_id | uuid | FK to orders |
| uploader_id | uuid | FK to profiles |
| storage_path | text | required; private path |
| mime_type | text | required |
| size_bytes | bigint | required |
| is_active | boolean | default true |
| submitted_at | timestamptz | default now |
| rejected_at | timestamptz | optional |
| verified_at | timestamptz | optional |
| verified_by | uuid | optional FK to profiles |

Rules:

- Only one active proof per order.
- Replacements deactivate the previous proof.
- Storage path is never exposed directly to unauthorized clients.

## 16.8 `reminders`

Purpose:

Store in-app reminder records.

Columns:

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK to profiles |
| session_id | uuid | optional FK |
| order_id | uuid | optional FK |
| type | reminder_type | required |
| message | text | required; max 500 |
| deduplication_key | text | required |
| is_read | boolean | default false |
| resolved_at | timestamptz | optional |
| created_at | timestamptz | default now |

Constraints:

- unique active reminder per `deduplication_key` where feasible.

---

# 17. ERD

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : owns
    PROFILES ||--o{ PAYMENT_ACCOUNTS : stores
    PROFILES ||--o{ TITIP_SESSIONS : creates
    PROFILES ||--o{ SESSION_PARTICIPANTS : participates
    PROFILES ||--o{ ORDERS : submits
    PROFILES ||--o{ PAYMENT_PROOFS : uploads
    PROFILES ||--o{ REMINDERS : receives

    TITIP_SESSIONS ||--o{ SESSION_PARTICIPANTS : contains
    TITIP_SESSIONS ||--o{ ORDERS : contains
    TITIP_SESSIONS ||--o{ REMINDERS : triggers

    ORDERS ||--|{ ORDER_ITEMS : contains
    ORDERS ||--o{ PAYMENT_PROOFS : has
    ORDERS ||--o{ REMINDERS : triggers

    PROFILES {
        uuid id PK
        text display_name
        timestamptz created_at
        timestamptz updated_at
    }

    PAYMENT_ACCOUNTS {
        uuid id PK
        uuid user_id FK
        text provider
        text account_number
        text account_holder_name
        boolean is_default
        timestamptz created_at
        timestamptz updated_at
    }

    TITIP_SESSIONS {
        uuid id PK
        uuid buyer_id FK
        text destination
        text description
        timestamptz order_deadline
        timestamptz estimated_departure_at
        session_status status
        text payment_provider_snapshot
        text payment_account_number_snapshot
        text payment_account_holder_snapshot
        timestamptz created_at
        timestamptz updated_at
    }

    SESSION_PARTICIPANTS {
        uuid id PK
        uuid session_id FK
        uuid user_id FK
        text role
        timestamptz joined_at
    }

    ORDERS {
        uuid id PK
        uuid session_id FK
        uuid requester_id FK
        order_status status
        payment_status payment_status
        text payment_rejection_reason
        timestamptz delivered_at
        timestamptz payment_confirmed_at
        timestamptz created_at
        timestamptz updated_at
    }

    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        text name
        integer quantity
        text notes
        bigint estimated_unit_price
        bigint final_unit_price
        item_status status
        timestamptz created_at
        timestamptz updated_at
    }

    PAYMENT_PROOFS {
        uuid id PK
        uuid order_id FK
        uuid uploader_id FK
        text storage_path
        text mime_type
        bigint size_bytes
        boolean is_active
        timestamptz submitted_at
        timestamptz rejected_at
        timestamptz verified_at
        uuid verified_by FK
    }

    REMINDERS {
        uuid id PK
        uuid user_id FK
        uuid session_id FK
        uuid order_id FK
        reminder_type type
        text message
        text deduplication_key
        boolean is_read
        timestamptz resolved_at
        timestamptz created_at
    }
```

---

# 18. SECURITY REQUIREMENTS

## 18.1 Authentication

- Use Supabase Auth.
- Never store plain-text passwords.
- Protect private routes.
- Validate the authenticated user in server-side operations.
- Do not trust client-supplied user IDs.

## 18.2 Database authorization

Use Row-Level Security on every application table.

The interface hiding an action is not sufficient security.

### Profiles

- User may select and update their own profile.
- Other users may only access limited display-name information required for shared session views.

### Payment accounts

- Only the owner may create, read, update, or delete saved payment accounts.

### Sessions

- Authenticated users may view open sessions.
- Buyer may modify their own session.
- Participants may view completed sessions in which they participated.
- Unrelated users may not view completed session details.

### Orders

- Requester may create and update their own order while session is open.
- Buyer may read all orders in their own session.
- Buyer may update purchase, final-price, delivery, and payment-verification fields.
- Requester may not update financial or verification fields.

### Payment proofs

- Requester may upload or replace proof for their own order.
- Buyer may read proof for orders in their own session.
- Unrelated users may not access the record or file.

### Reminders

- User may only read or update reminders addressed to themselves.

## 18.3 Private storage

Use a private bucket named:

```text
payment-proofs
```

Recommended path:

```text
{session_id}/{order_id}/{uploader_id}/{uuid}.{extension}
```

Rules:

- Do not use public URLs.
- Generate short-lived signed URLs after authorization.
- Do not return raw storage paths in general client queries.
- Validate ownership before creating a signed URL.

## 18.4 Upload validation

Validate on client and server:

- accepted MIME types,
- maximum size of 5 MB,
- non-empty file,
- generated filename,
- valid ownership,
- active order,
- valid payment state.

Do not trust the original extension alone.

## 18.5 Bank account protection

- Do not expose saved account numbers in public profiles.
- Mask account numbers in lists and exports.
- Show full session account number only to session participants.
- Never log full account numbers.
- Never include bank details in AI prompts.
- Never use account numbers as searchable identifiers.

Example:

```text
BCA ••••••••1234
```

## 18.6 Server-controlled financial state

- Buyer alone sets final prices.
- Buyer alone confirms payment.
- Requester alone uploads proof for their own order.
- Totals must be calculated from validated database records.
- Client-supplied totals must not be trusted.

## 18.7 Spreadsheet security

Before writing any user-controlled text into Excel, neutralize cells beginning with:

```text
=
+
-
@
```

A safe implementation may prefix such values with an apostrophe.

## 18.8 AI security and privacy

- AI runs in the browser.
- AI receives only informal order text.
- AI must not receive bank details.
- AI must not receive proof images.
- AI output is untrusted input.
- AI output must pass Zod validation.
- AI must never directly write to Supabase.

---

# 19. REMINDER RULES

## 19.1 Requester reminders

### Payment due

Condition:

- at least one purchased item has a final price,
- order is delivered,
- payment status is `UNPAID`.

### Final price available

Condition:

- at least one final price becomes available,
- reminder not already created.

### Proof rejected

Condition:

- payment status changes to `PROOF_REJECTED`.

## 19.2 Buyer reminders

### Proof awaiting review

Condition:

- order payment status is `PROOF_SUBMITTED`.

### Unresolved delivered payment

Condition:

- delivered order remains unpaid or rejected.

### Session deadline near

Condition:

- session remains open near deadline.

For the speedrun, this may be calculated dynamically in UI rather than persisted if persisted reminder generation is too costly.

## 19.3 Reminder resolution

- Payment-due reminder resolves when payment becomes `PAID`.
- Pending-review reminder resolves when proof becomes `PAID` or `PROOF_REJECTED`.
- Rejected-proof reminder resolves after replacement proof submission.
- Deadline reminder resolves when session closes or deadline passes.

---

# 20. HISTORY AND RECONCILIATION

Each historical session must show:

## 20.1 Session information

- session ID,
- buyer,
- destination,
- description,
- created time,
- deadline,
- departure time,
- completion or cancellation time,
- current/final status,
- masked payment account.

## 20.2 Order information

- requester,
- item name,
- quantity,
- notes,
- estimated price,
- final price,
- item status,
- order status,
- delivery status,
- payment status,
- proof-submission time,
- confirmation time.

## 20.3 Reconciliation summary

- total purchased value,
- total confirmed payment,
- outstanding balance,
- requester count,
- paid requester count,
- unpaid requester count,
- pending-proof count,
- rejected-proof count.

Calculation:

```text
Outstanding Balance
= Sum of purchased final totals
- Sum of totals for orders with payment status PAID
```

---

# 21. EXCEL EXPORT SPECIFICATION

## 21.1 Endpoint

```text
GET /api/sessions/{sessionId}/export
```

## 21.2 Authorization sequence

```text
Authenticate request
→ resolve current user
→ load session
→ verify current user is buyer
→ query orders and items
→ sanitize text
→ generate workbook
→ return XLSX bytes
```

## 21.3 Workbook sheets

### Sheet 1 — Session Summary

Fields:

- session ID,
- buyer,
- destination,
- status,
- created time,
- deadline,
- completion time,
- payment provider,
- masked account number,
- final purchase total,
- confirmed payment total,
- outstanding balance,
- requester counts by status.

### Sheet 2 — Orders

Columns:

- Order ID
- Requester
- Item
- Quantity
- Notes
- Estimated Unit Price
- Final Unit Price
- Final Line Total
- Item Status
- Order Status
- Delivery Status
- Payment Status
- Proof Submitted At
- Payment Confirmed At
- Created At

### Sheet 3 — Payment Summary

Columns:

- Requester
- Order Total
- Payment Status
- Proof Submitted At
- Verified At
- Rejection Reason
- Outstanding Amount

## 21.4 Export restrictions

The workbook must not include:

- payment-proof images,
- storage paths,
- signed URLs,
- full unmasked account numbers,
- unrelated user data.

---

# 22. AI INTEGRATION DESIGN

## 22.1 Model

```text
Qwen2.5-0.5B-Instruct
```

## 22.2 Format

```text
ONNX, preferably quantized
```

## 22.3 Runtime

```text
Transformers.js
```

## 22.4 Execution model

```text
Client-side browser inference
```

Preferred device:

```text
WebGPU
```

Fallback:

```text
WASM / CPU
```

## 22.5 AI features

### AI Feature 1 — Informal order parser

Input:

```text
titip ayam geprek dua, satu level dua tanpa timun,
satu biasa, sama es teh kurang es
```

Expected structured result:

```json
{
  "items": [
    {
      "name": "Ayam geprek",
      "quantity": 1,
      "notes": "Level 2, tanpa timun"
    },
    {
      "name": "Ayam geprek",
      "quantity": 1,
      "notes": "Biasa"
    },
    {
      "name": "Es teh",
      "quantity": 1,
      "notes": "Kurang es"
    }
  ],
  "warnings": []
}
```

### AI Feature 2 — Ambiguity warnings

Input:

```text
titip kopi satu
```

Possible warnings:

```text
- Jenis kopi belum disebutkan.
- Ukuran belum disebutkan.
- Pilihan panas atau dingin belum disebutkan.
```

Warnings must not block submission.

### AI Feature 3 — Optional grouped shopping summary

This feature may group similar items for readability, but raw records must remain visible and authoritative.

## 22.6 AI processing flow

```text
User activates AI
→ browser lazily loads model
→ model runs in Web Worker
→ raw text returned
→ JSON segment extracted
→ JSON.parse
→ Zod validation
→ editable preview
→ user accepts or edits
→ data copied into manual form
→ ordinary validated order submission
```

## 22.7 AI output schema

```ts
const parsedOrderItemSchema = z.object({
  name: z.string().trim().min(1).max(100),
  quantity: z.number().int().min(1).max(20),
  notes: z.string().trim().max(300).default(""),
});

const parsedOrderResultSchema = z.object({
  items: z.array(parsedOrderItemSchema).min(1).max(20),
  warnings: z.array(z.string().trim().max(300)).default([]),
});
```

## 22.8 AI prompt requirements

The prompt must:

- request JSON only,
- define the exact schema,
- prohibit invented quantities or preferences,
- prohibit invented prices,
- preserve original food names,
- separate items with different customizations,
- produce warnings for missing details,
- use Indonesian output.

## 22.9 AI failure behavior

If AI fails:

- preserve the typed text,
- display a non-blocking error,
- keep the manual form usable,
- do not lose existing form data,
- do not retry indefinitely.

---

# 23. REPOSITORY AND PROJECT STRUCTURE

```text
TITIPTIN/
├── README.md
├── .gitignore
│
├── FE/
│   ├── README.md
│   ├── package.json
│   ├── package-lock.json
│   ├── next.config.ts
│   ├── tsconfig.json
│   ├── eslint.config.mjs
│   ├── postcss.config.mjs
│   ├── middleware.ts
│   ├── .env.example
│   ├── .env.local
│   │
│   ├── public/
│   │   ├── icons/
│   │   └── models/
│   │       └── README.md
│   │
│   └── src/
│       ├── app/
│       │   ├── layout.tsx
│       │   ├── page.tsx
│       │   ├── globals.css
│       │   ├── (auth)/
│       │   │   ├── login/page.tsx
│       │   │   └── register/page.tsx
│       │   ├── auth/callback/route.ts
│       │   ├── (protected)/
│       │   │   ├── layout.tsx
│       │   │   ├── dashboard/page.tsx
│       │   │   ├── sessions/
│       │   │   │   ├── page.tsx
│       │   │   │   ├── new/page.tsx
│       │   │   │   └── [sessionId]/
│       │   │   │       ├── page.tsx
│       │   │   │       ├── order/page.tsx
│       │   │   │       ├── manage/page.tsx
│       │   │   │       └── history/page.tsx
│       │   │   ├── history/page.tsx
│       │   │   ├── reminders/page.tsx
│       │   │   └── profile/page.tsx
│       │   └── api/
│       │       ├── sessions/[sessionId]/export/route.ts
│       │       └── payment-proofs/signed-url/route.ts
│       │
│       ├── components/
│       │   ├── ui/
│       │   ├── auth/
│       │   ├── layout/
│       │   ├── sessions/
│       │   ├── orders/
│       │   ├── payments/
│       │   ├── reminders/
│       │   ├── history/
│       │   └── ai/
│       │       ├── ai-order-input.tsx
│       │       ├── ai-model-progress.tsx
│       │       ├── ai-result-preview.tsx
│       │       ├── ai-warning-list.tsx
│       │       ├── ai-shopping-summary.tsx
│       │       └── ai-unavailable-alert.tsx
│       │
│       ├── features/
│       │   ├── auth/
│       │   ├── sessions/
│       │   ├── orders/
│       │   ├── payments/
│       │   ├── reminders/
│       │   ├── exports/
│       │   └── ai/
│       │       ├── runtime/
│       │       │   ├── model-loader.ts
│       │       │   ├── worker.ts
│       │       │   ├── worker-client.ts
│       │       │   └── runtime.types.ts
│       │       ├── order-parser/
│       │       │   ├── parser.ts
│       │       │   ├── prompt.ts
│       │       │   ├── schemas.ts
│       │       │   └── types.ts
│       │       └── shopping-summary/
│       │           ├── summarizer.ts
│       │           ├── prompt.ts
│       │           ├── schemas.ts
│       │           └── types.ts
│       │
│       ├── lib/
│       │   ├── supabase/
│       │   │   ├── client.ts
│       │   │   ├── server.ts
│       │   │   ├── middleware.ts
│       │   │   └── database.types.ts
│       │   ├── security/
│       │   │   ├── authorize-session.ts
│       │   │   ├── mask-account-number.ts
│       │   │   ├── sanitize-spreadsheet-cell.ts
│       │   │   └── validate-upload.ts
│       │   ├── validation/
│       │   ├── constants/
│       │   └── utils/
│       │
│       ├── hooks/
│       │   ├── use-ai-runtime.ts
│       │   ├── use-ai-order-parser.ts
│       │   ├── use-ai-shopping-summary.ts
│       │   └── use-reminders.ts
│       │
│       └── types/
│           ├── ai.ts
│           ├── database.ts
│           ├── order.ts
│           ├── payment.ts
│           ├── reminder.ts
│           └── session.ts
│
└── BE/
    ├── README.md
    ├── .env.example
    ├── supabase/
    │   ├── config.toml
    │   ├── migrations/
    │   │   ├── 001_extensions_and_enums.sql
    │   │   ├── 002_profiles_and_accounts.sql
    │   │   ├── 003_sessions_and_participants.sql
    │   │   ├── 004_orders_and_items.sql
    │   │   ├── 005_payment_proofs.sql
    │   │   ├── 006_reminders.sql
    │   │   ├── 007_indexes_and_constraints.sql
    │   │   ├── 008_rls_policies.sql
    │   │   └── 009_storage_policies.sql
    │   ├── seed.sql
    │   └── functions/
    │       ├── create-profile-on-signup.sql
    │       ├── set-updated-at.sql
    │       └── derive-reminders.sql
    ├── docs/
    │   ├── data-model.md
    │   ├── erd.md
    │   ├── rls-matrix.md
    │   ├── storage-policy.md
    │   ├── ai-data-boundary.md
    │   └── deployment.md
    └── scripts/
        ├── generate-database-types.sh
        ├── reset-local-database.sh
        └── verify-migrations.sh
```

---

# 24. SCAFFOLDING AND TOOLS

## 24.1 Frontend stack

```text
Framework: Next.js App Router
Language: TypeScript
Styling: Tailwind CSS
Forms: React Hook Form
Validation: Zod
Icons: Lucide React
Date utilities: date-fns
Excel: SheetJS/xlsx
AI: @huggingface/transformers
Package manager: npm
```

## 24.2 Backend stack

```text
Authentication: Supabase Auth
Database: Supabase PostgreSQL
Storage: Supabase Storage
Authorization: PostgreSQL Row-Level Security
Deployment: Supabase hosted project
```

## 24.3 Required dependencies

```bash
npm install \
  @supabase/supabase-js \
  @supabase/ssr \
  react-hook-form \
  @hookform/resolvers \
  zod \
  lucide-react \
  date-fns \
  xlsx \
  @huggingface/transformers
```

## 24.4 Tool responsibilities

### Next.js

- routes,
- pages,
- server components,
- client components,
- server actions,
- route handlers,
- authentication guards,
- Vercel deployment.

### Supabase

- authentication,
- PostgreSQL data,
- private proof storage,
- RLS policies,
- database functions and triggers.

### Zod

- form validation,
- server input validation,
- AI output validation,
- environment-variable validation.

### React Hook Form

- repeatable order-item forms,
- validation presentation,
- form state.

### Transformers.js

- local browser model loading,
- WebGPU or WASM inference,
- no paid hosted LLM API.

### SheetJS

- XLSX generation,
- workbook construction,
- session export.

---

# 25. ENVIRONMENT VARIABLES

## `FE/.env.example`

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# Only include when a narrowly scoped server-side operation requires it.
# Never expose using NEXT_PUBLIC_.
SUPABASE_SERVICE_ROLE_KEY=

NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_AI_ENABLED=true
NEXT_PUBLIC_AI_MODEL_ID=onnx-community/Qwen2.5-0.5B-Instruct
```

Rules:

- `.env.local` must not be committed.
- Service-role key must never be available to browser code.
- Normal application CRUD should use the authenticated user session and RLS.

---

# 26. DEPLOYMENT

## 26.1 Vercel

Configure:

```text
Root Directory: FE
Framework Preset: Next.js
Install Command: npm install
Build Command: npm run build
```

Vercel deploys only the `FE/` application.

The Next.js application may still contain server-side route handlers and server actions. This is expected.

## 26.2 Supabase

The `BE/` directory is applied separately using Supabase CLI or dashboard migration execution.

Deployment flow:

```text
Apply database migrations
→ verify RLS
→ create private storage bucket
→ apply storage policies
→ configure Auth redirect URLs
→ generate TypeScript database types
→ configure Vercel environment variables
→ deploy FE to Vercel
```

---

# 27. ERROR, LOADING, EMPTY, AND SUCCESS STATES

Every major feature must include:

## 27.1 Loading

Examples:

- loading active sessions,
- submitting order,
- uploading proof,
- generating export,
- loading AI model,
- parsing AI input.

## 27.2 Empty

Examples:

- no active sessions,
- no orders,
- no reminders,
- no history,
- no saved payment account.

## 27.3 Error

Examples:

- failed authentication,
- deadline passed,
- unauthorized action,
- upload rejected,
- export failed,
- AI unavailable,
- invalid AI output,
- signed proof URL failed.

## 27.4 Success

Examples:

- session created,
- order submitted,
- proof uploaded,
- payment confirmed,
- export started,
- reminder marked read.

---

# 28. README REQUIREMENTS

The root `README.md` is the authoritative implementation-status tracker.

It must include:

```markdown
# Project Overview

# Repository Structure

# Approved Scope

## In Scope

## Out of Scope

# Functional Requirements Status

| ID | Requirement | Priority | Status | Notes |
|---|---|---:|---|---|

# Completed Work

# Remaining Work

# Blocked Work

# Deferred Work

# Known Issues

# Security Status

# Database Status

# AI Integration Status

# Local Development

# Deployment

# Latest Update
```

Allowed statuses:

```text
Not Started
In Progress
Done
Blocked
Deferred
Removed
```

An FR may only be marked `Done` when:

1. UI is implemented where applicable.
2. Backend/database behavior is implemented.
3. Input validation is implemented.
4. Authorization is enforced.
5. Loading and error states are handled.
6. Responsive behavior is verified.
7. Real data is used.
8. Acceptance criteria are satisfied.
9. README is updated.

When partially implemented, README notes must list completed and remaining subparts.

Example:

```text
FR-PAYMENT-001 — In Progress

Completed:
- Upload UI
- Client-side type validation

Remaining:
- Private Storage upload
- Storage RLS
- Ownership validation
- Signed buyer review URL
```

README scope-change rules:

- Do not delete an FR silently.
- Mark postponed items as `Deferred`.
- Mark removed items as `Removed` with reason.
- Mark blockers and exact remaining work.
- Do not change approved scope without explicit user instruction.

---

# 29. IMPLEMENTATION PRIORITY

## P0 — Must complete first

- project scaffold,
- Supabase Auth,
- profiles,
- RLS foundation,
- session creation,
- active-session list,
- order submission,
- order editing/cancellation,
- buyer session management,
- item purchase status,
- final prices,
- delivery status,
- payment account snapshot,
- private proof upload,
- proof confirmation,
- session history,
- reconciliation,
- responsive core UI,
- README tracking.

## P1 — Complete after P0

- proof rejection and resubmission,
- in-app reminders,
- history filters,
- Excel export,
- saved multiple payment accounts,
- polished mobile navigation.

## P2 — Complete only if core flow is stable

- local Qwen AI parser,
- ambiguity warnings,
- AI grouped shopping summary.

---

# 30. SPEEDRUN BUILD SEQUENCE

## Phase 1 — Scaffold and documentation

- create root repository structure,
- create `FE/` Next.js app,
- create `BE/` Supabase structure,
- add root README FR table,
- add `.env.example`,
- configure TypeScript strict mode.

## Phase 2 — Database and authentication

- create core migrations,
- configure profile trigger,
- configure RLS,
- implement login and registration,
- protect routes.

## Phase 3 — Core titip workflow

- create session,
- list open sessions,
- submit order,
- edit/cancel order,
- close session,
- buyer item management,
- final price and delivery.

## Phase 4 — Payment workflow

- payment-account snapshot,
- amount owed,
- private proof upload,
- buyer review,
- payment confirmation,
- basic reconciliation.

## Phase 5 — History and export

- history page,
- payment indicators,
- Excel export.

## Phase 6 — Reminders

- derive unresolved conditions,
- display reminder cards,
- add read state.

## Phase 7 — AI

- runtime,
- lazy model loading,
- parser,
- ambiguity warning,
- editable preview,
- manual fallback.

## Phase 8 — Verification

- test authorization boundaries,
- test responsive layouts,
- run lint,
- run typecheck,
- run build,
- update README accurately.

---

# 31. DEVELOPMENT COMMANDS

Recommended scripts:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "verify": "npm run lint && npm run typecheck && npm run build"
  }
}
```

Scaffolding is not complete until:

- Next.js runs locally,
- TypeScript strict mode is enabled,
- Supabase clients exist,
- authentication routes exist,
- protected layout exists,
- migrations exist,
- RLS exists,
- private storage is documented,
- responsive layout exists,
- README contains scope and FR tracking,
- `npm run verify` passes or failures are documented.

---

# 32. DEFINITION OF DONE

The MVP is considered complete only when:

1. A user can register, log in, and log out.
2. A buyer can create a session with payment instructions.
3. A requester can submit multiple items.
4. Requester edits are blocked after deadline.
5. Buyer can close and manage a session.
6. Buyer can mark items purchased or unavailable.
7. Buyer can enter final prices.
8. Totals are calculated correctly.
9. Buyer can mark items delivered.
10. Requester can upload proof privately.
11. Buyer can review and confirm payment.
12. Completed session history remains available.
13. Reconciliation clearly identifies outstanding payment.
14. Core pages work on mobile and desktop.
15. Unauthorized users cannot access unrelated private data.
16. Excel export works if FR-EXPORT is not deferred.
17. AI remains optional and cannot break manual ordering.
18. README accurately reflects every FR.
19. Build, typecheck, and lint pass, or unresolved failures are documented honestly.
20. No secrets are committed.

---

# 33. KNOWN RISKS

## 33.1 AI model size

The first model download may be slow.

Mitigation:

- lazy loading,
- progress indication,
- browser caching,
- manual fallback.

## 33.2 Weak mobile devices

Inference may be slow on older phones.

Mitigation:

- AI optional,
- WebGPU preference,
- WASM fallback,
- no auto-loading.

## 33.3 Invalid AI JSON

A 0.5B model may return malformed output.

Mitigation:

- strict prompt,
- JSON extraction,
- Zod validation,
- editable preview,
- no automatic save.

## 33.4 Private proof exposure

Incorrect storage configuration could expose sensitive images.

Mitigation:

- private bucket,
- storage RLS,
- signed URLs,
- ownership checks,
- no public URLs.

## 33.5 Scope pressure

The 2.5-hour limit may prevent completion of P1 and P2 items.

Mitigation:

- prioritize P0,
- document incomplete FRs,
- do not claim deferred features are done.

---

# 34. DEFERRED FEATURES

The following are intentionally deferred unless later approved:

- OCR menu extraction,
- receipt OCR,
- automatic bank verification,
- external reminder channels,
- push notifications,
- voice ordering,
- AI recommendation,
- multi-company support,
- native applications,
- advanced analytics,
- refunds,
- multiple buyers,
- real-time chat.

---

# 35. FINAL CODEX INSTRUCTION

Codex must implement the product incrementally according to this PRD.

For every meaningful implementation step, Codex must:

1. inspect existing code before changing it,
2. preserve working behavior unless the PRD requires change,
3. implement only approved scope,
4. validate authorization and security,
5. run relevant verification,
6. update the root `README.md`,
7. record incomplete or blocked work honestly,
8. avoid marking placeholders as complete.

The root `README.md` must always answer:

```text
- What is currently in scope?
- What functional requirements are complete?
- What functional requirements are in progress?
- What functional requirements have not started?
- What is blocked?
- What is deferred?
- What security controls exist?
- How is the application run locally?
- How is FE deployed to Vercel?
- How is BE applied to Supabase?
- What changed most recently?
```
