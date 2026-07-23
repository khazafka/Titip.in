# Data model status

The approved target model is defined in section 16 of
`TITIPTIN_PRD.md`. The Phase 2 implementation contains:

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
four enums, constraints, indexes, timestamp triggers, profile trigger, and
initial RLS exist in timestamped migrations. The `reminders` target table is
still in the PRD but was explicitly deferred from Phase 2. No remote database
application is claimed.
