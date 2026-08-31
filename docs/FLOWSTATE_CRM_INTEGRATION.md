# __BUSINESS_NAME__ — Flowstate CRM Integration & Data Architecture

## 1. Overview & Architecture

__BUSINESS_NAME__ is built on top of the Flowstate Automate Supabase infrastructure. It maintains a dedicated `__CUSTOMER_SCHEMA__` schema for customer portal profiles, leads, applications, and uploaded loan documents, while sharing the `public` schema with Flowstate for CRM operations, client management, activity timelines, and task management.

```mermaid
erDiagram
    PUBLIC_CLIENTS ||--o{ PUBLIC_CLIENT_ACTIVITIES : "has activities"
    PUBLIC_CLIENTS ||--o{ PUBLIC_TODOS : "has tasks"
    PUBLIC_CLIENTS ||--o{ PUBLIC_OPPORTUNITIES : "has pipeline deals"
    PUBLIC_CLIENTS ||--o| CUSTOMER_SCHEMA_PROFILES : "links via user_id"
    CUSTOMER_SCHEMA_LEADS }o--|| PUBLIC_CLIENTS : "syncs & deduplicates"

    PUBLIC_CLIENTS {
        uuid id PK
        string name
        string email
        string phone
        text notes
        string source
        string lifecycle_stage
        string lead_status
        string status
        string priority
        uuid organization_id FK
        uuid assigned_to FK
        uuid user_id FK
        timestamp updated_at
    }

    PUBLIC_CLIENT_ACTIVITIES {
        uuid id PK
        uuid client_id FK
        string type
        string title
        text description
        string outcome
        uuid created_by FK
        uuid assigned_to FK
        jsonb metadata
        timestamp created_at
    }

    PUBLIC_TODOS {
        uuid id PK
        string title
        text description
        string status
        string priority
        uuid client_id FK
        uuid assigned_to FK
        timestamp updated_at
    }

    CUSTOMER_SCHEMA_LEADS {
        uuid id PK
        string name
        string email
        string phone
        string interest
        text message
        string source
        string conversation_id
        timestamp created_at
        timestamp updated_at
    }
```

---

## 2. Shared Settings & Context Resolution

The system dynamically resolves the Flowstate organization and broker assignment using `__CUSTOMER_SCHEMA__.settings`:

- **`flowstate_org_id`**: The UUID of the __BUSINESS_NAME__ organization within Flowstate CRM.
- **`flowstate_manager_id`**: __PRINCIPAL_NAME__'s user UUID in Flowstate, used to assign new leads, tasks, and activity logs.

```typescript
async function getFlowstateContext(supabase: SupabaseClient) {
  const [{ data: org }, { data: manager }] = await Promise.all([
    supabase.schema('__CUSTOMER_SCHEMA__').from('settings').select('value').eq('key', 'flowstate_org_id').single(),
    supabase.schema('__CUSTOMER_SCHEMA__').from('settings').select('value').eq('key', 'flowstate_manager_id').single(),
  ])
  return {
    orgId: org?.value ?? null,
    managerId: manager?.value ?? null,
  }
}
```

---

## 3. Deduplication & Upsert Guardrails

To prevent CRM clutter and redundant tasks:

### Rule 1: Client Matching Algorithm
Before inserting into `public.clients`:
1. Search by `phone` (matching E.164 format or last 8 digits).
2. Search by `email` within `organization_id`.
3. **If Match Found**:
   - Updates `public.clients.notes` with latest timestamped memo.
   - Updates client name if previous name was generic (e.g. `Inbound Call`).
   - Uses the existing `client_id` for all downstream actions.
4. **If No Match Found**:
   - Inserts new client row with `lifecycle_stage: 'lead'`, `lead_status: 'new'`, and assigns to __PRINCIPAL_NAME__.

### Rule 2: Task Consolidation
Before creating a task in `public.todos`:
1. Checks for existing open/active tasks (`status: 'todo'`) for that `client_id`.
2. **If Open Task Exists**: Appends the new inquiry/call note into the existing task description rather than creating a duplicate task card.
3. **If No Task Exists**: Creates a single high-priority task assigned to __PRINCIPAL_NAME__.

### Rule 3: Activity Timeline Logging (`public.client_activities`)
Every interaction creates an immutable timeline record:
- **`type: 'call'`**: Full AI call transcripts from voice agents.
- **`type: 'note'`**: Broker voice notes and dictated client memos.
- **`type: 'deal'`**: Website questionnaire and loan application submissions.

---

## 4. Webhook Pipeline & Sync Points

| Event Source | Endpoint | Actions Performed |
|---|---|---|
| **Website Form** | `submitLeadFn` | Sends email via Resend → Upserts `__CUSTOMER_SCHEMA__.leads` → Syncs `public.clients` & `public.todos`. |
| **Inbound Phone Call** | `/api/twilio/voice` | Debounces speed-to-lead SMS → Upserts `__CUSTOMER_SCHEMA__.leads` call record. |
| **Mid-Call Lead Capture** | `/api/twilio/capture` | Voice agent saves caller info → Upserts `public.clients` → Consolidates tasks. |
| **Broker Voice Note** | `/api/twilio/add-note` | Chief-of-staff agent logs memo → Appends `public.client_activities` → Updates `public.clients.notes` → Creates/updates task. |
| **Call Completion** | `/api/elevenlabs/post-call` | Fetches full transcript → Emails HTML summary to __BUSINESS_EMAIL__ → Logs transcript to `public.client_activities`. |

---

## 5. Security & Compliance

- **Best Interests Duty (BID)**: All borrower inquiries and recommendations are logged to `public.client_activities` with full audit timestamps.
- **Document Encryption**: Client uploads in `__CUSTOMER_BUCKET__` private Supabase bucket are encrypted at rest with AES 256-bit encryption and scoped via RLS policies to `auth.uid()`.
- **Credential Segregation**: `SUPABASE_SERVICE_ROLE_KEY` is restricted strictly to serverless backend handlers and never exposed to the client bundle.
- **Debounced Lead Notifications**: Prevents carrier spam and duplicate SMS alerts on repeated test calls.
