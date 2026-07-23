# Entity relationship model

The canonical ERD remains section 17 of `TITIPTIN_FULL_UPDATED_PRD.md`.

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
    PROFILES ||--o{ REMINDERS : receives
```

This diagram is a target design, not evidence of an applied schema.
