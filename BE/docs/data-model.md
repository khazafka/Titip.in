# Data model status

The approved target model is defined in section 16 of
`TITIPTIN_PRD.md`. The Phase 4 implementation contains:

- `profiles`
- `payment_accounts`
- `titip_sessions`
- `session_participants`
- `orders`
- `order_items`
- `payment_proofs`

All identifiers use UUIDs and all application timestamps use `timestamptz`.
Item-level state is authoritative for purchase and delivery calculations.
Financial totals are derived from validated purchased items rather than trusted
from client input.

**Implementation status:** Applied and verified locally. The seven core tables,
four enums, constraints, indexes, timestamp/profile triggers, RLS, five core
workflow functions, and five payment functions exist in timestamped migrations.
Order status is refreshed from item status after buyer mutations;
line/requester/session/reconciliation totals remain derived rather than stored.
Payment-proof metadata tracks one active proof and submission/rejection/
verification timestamps while its private object stays in Storage. Stored
object MIME/size is rebound at activation, and total-affecting item changes are
blocked while payment is under review or paid. The `reminders` target table is
still in the PRD but is outside Phase 4. No remote database application is
claimed.
