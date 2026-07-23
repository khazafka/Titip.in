# Row-Level Security matrix

Every application table must enable RLS. No policy is implemented in Phase 1.

| Resource | Owner/requester | Session buyer | Other authenticated users | Status |
|---|---|---|---|---|
| Profiles | Read/update own full profile | Limited shared display name | Limited shared display name | Not Started |
| Payment accounts | Owner CRUD | No access unless copied into owned session snapshot | No access | Not Started |
| Open sessions | Buyer manages own | Buyer manages own | Read active summary | Not Started |
| Historical sessions | Participant reads | Buyer reads owned details | No access | Not Started |
| Orders | Requester creates/edits own while open | Buyer reads and manages buyer-controlled fields | No access | Not Started |
| Order items | Requester manages own while open | Buyer manages purchase/final-price/delivery fields | No access | Not Started |
| Payment proofs | Requester uploads/replaces own | Buyer reads/reviews for owned session | No access | Not Started |
| Reminders | Recipient reads/marks own | Recipient reads/marks own | No access | Not Started |

UI visibility is never treated as authorization. Deadline, ownership, status
transition, and financial-field restrictions must be enforced in PostgreSQL or
trusted server operations as well as validated in the UI.
