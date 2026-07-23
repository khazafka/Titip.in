# Data model status

The approved target model is defined in section 16 of
`TITIPTIN_FULL_UPDATED_PRD.md`. It contains:

- `profiles`
- `payment_accounts`
- `titip_sessions`
- `session_participants`
- `orders`
- `order_items`
- `payment_proofs`
- `reminders`

All identifiers use UUIDs and all application timestamps use `timestamptz`.
Item-level state is authoritative for purchase and delivery calculations.
Financial totals are derived from validated purchased items rather than trusted
from client input.

**Implementation status:** Not Started. No application table currently exists
in a local or remote database as a result of this repository.
