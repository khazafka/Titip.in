# Entity relationship model

The canonical ERD remains section 17 of `TITIPTIN_PRD.md`.

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : owns
    PROFILES ||--o{ PAYMENT_ACCOUNTS : stores
    PROFILES ||--o{ TITIP_SESSIONS : creates
    PROFILES ||--o{ SESSION_PARTICIPANTS : participates
    TITIP_SESSIONS ||--o{ SESSION_PARTICIPANTS : contains
    TITIP_SESSIONS ||--o{ ORDERS : contains
    ORDERS ||--|{ ORDER_ITEMS : contains
    ORDERS ||--o{ PAYMENT_PROOFS : has
```

This Phase 4 relationship set is applied and verified in the local Supabase
database. Atomic functions now create session participants, maintain the
requester's single order container, and derive order state from items without
adding tables or relationships. Payment functions manage proof metadata and
private Storage objects without exposing raw object paths through general
queries. The PRD's reminder relationship remains a later target and is not part
of the current schema. No remote schema application is claimed.
