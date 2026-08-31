# __BUSINESS_NAME__ — Voice Agents & Telephony Architecture

## 1. System Overview

__BUSINESS_NAME__ utilizes a dual-agent voice architecture built on ElevenLabs Conversational AI, Twilio Telephony, and TanStack Start serverless webhooks, deeply integrated with the Flowstate CRM.

```mermaid
flowchart TD
    InboundCall([Inbound Call to __BUSINESS_PHONE__]) --> CheckCaller{Is Caller __PRINCIPAL_NAME__?<br>__PRINCIPAL_DIRECT_PHONE__}

    CheckCaller -- YES --> RouteMaximus[Bypass Forwarding<br>Connect Instantly to Chief of Staff]
    CheckCaller -- NO --> ForwardPrincipal[Dial Principal Mobile for 14s<br>Whisper: __BUSINESS_NAME__]

    ForwardPrincipal --> PrincipalAnswers{Principal Answers?}
    PrincipalAnswers -- YES --> DirectBridge[Direct Call Connected]
    PrincipalAnswers -- NO / Busy --> DivertJuliet[Divert to Front-Desk AI Agent<br>ElevenLabs Media Stream]

    RouteMaximus --> MaximusSession[Chief of Staff Session]
    DivertJuliet --> JulietSession[Front-Desk Agent Session<br>Borrower Triage & Lead Capture]

    MaximusSession --> ToolExecution[Live Server Webhooks<br>/api/twilio/lookup<br>/api/twilio/capture<br>/api/twilio/add-note]
    JulietSession --> ToolExecution

    ToolExecution --> CRMDatabase[(Flowstate CRM & Supabase<br>public.clients & public.client_activities)]

    MaximusSession -. Call Complete .-> PostCallWebhook[/api/elevenlabs/post-call]
    JulietSession -. Call Complete .-> PostCallWebhook

    PostCallWebhook --> EmailPrincipal[Dispatch Formatted Transcript<br>via Resend to __BUSINESS_EMAIL__]
    PostCallWebhook --> ActivityTimeline[Log Call Transcript<br>to CRM Client Activity Timeline]
```

---

## 2. Agent Specifications

### Agent 1: Front-Desk — Client Triage Specialist
- **Agent ID**: `__JULIET_AGENT_ID__`
- **Voice**: **__JULIET_VOICE_ID__**
- **LLM Engine**: `qwen35-397b-a17b` at `temperature: 0.22`
- **TTS Engine**: `eleven_v3_conversational`
- **Role & Persona**: Welcoming, professional mortgage broker assistant. Focused on qualifying self-employed (low-doc) and PAYG salaried borrowers, explaining dynamic rates, 30+ lender comparisons, 48h turnaround, and capturing callback details.
- **Guardrails**: Zero spoken emotion tags; no rate guarantees or formal financial advice.

### Agent 2: Chief of Staff — Executive Assistant
- **Agent ID**: `__MAXIMUS_AGENT_ID__`
- **Voice**: Deep, authoritative, calm male voice.
- **LLM Engine**: `qwen35-397b-a17b` at `temperature: 0.25`
- **TTS Engine**: `eleven_v3_conversational`
- **Role & Persona**: Strategic ballast and operational executive assistant for __PRINCIPAL_NAME__. Restrained, lucid, high-signal, zero fluff. Takes operational notes, looks up client files, and logs pipeline items.

---

## 3. Telephony Routing Engine (`src/routes/api/twilio/voice.ts`)

| Scenario | Trigger / Condition | Routing Behavior |
|---|---|---|
| **Principal Calling In** | Caller ID is `__PRINCIPAL_DIRECT_PHONE__` | Bypasses self-forwarding loop; immediately opens WebSocket media stream to **Chief of Staff**. |
| **Client Inbound Call** | Caller ID is any other number | Dials the principal mobile for 14 seconds with Australian whisper *"__BUSINESS_NAME__."*. |
| **Unanswered / Busy** | Principal declines or 14s elapses | `voice-fallback.ts` diverts caller cleanly to **Front-Desk Agent**. |
| **2-Way SMS Relay** | Inbound SMS to `__BUSINESS_PHONE__` | Relays message to principal's phone with 1-tap quick reply capability. |

---

## 4. Live Server Webhooks

All voice tools execute in real-time mid-call over HTTP POST:

### `POST /api/twilio/lookup`
- **Purpose**: Checks if the caller is an existing CRM client or previous lead.
- **Payload**: `{ "phone": "+61400000000", "email": "client@example.com" }`
- **Response**: `{ "found": true, "client_name": "Example Client", "summary": "Existing client | Status: active | Notes: Low doc inquiry" }`

### `POST /api/twilio/capture`
- **Purpose**: Saves qualified leads and loan scenarios mid-call.
- **Payload**: `{ "name": "Sarah Smith", "phone": "+61412345678", "interest": "refinancing", "message": "Low-doc 80% LVR refinance" }`
- **Behavior**: Deduplicates against `public.clients` and `__CUSTOMER_SCHEMA__.leads`, consolidates open tasks in `public.todos`, and logs activity.

### `POST /api/twilio/add-note`
- **Purpose**: Allows the principal to dictate notes, voice memos, and tasks via the chief-of-staff agent.
- **Payload**: `{ "client_name": "Example Client", "note": "Borrower confirmed settlement March 15", "type": "note", "priority": "high" }`
- **Behavior**: Appends to `public.client_activities` timeline, updates client top-level notes, and creates high-priority tasks in `public.todos`.

### `POST /api/elevenlabs/post-call`
- **Purpose**: Dispatches formatted HTML transcripts to `__BUSINESS_EMAIL__` via Resend and logs full conversation to the CRM activity timeline.

---

## 5. Voice Agent Strategic Roadmap

```mermaid
gantt
    title Voice AI & Telephony Development Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Core Triage
    Inbound Call Forwarding & Whisper       :done, p1, 2026-08-15, 2026-08-17
    Front-Desk Fallback & Low-Doc Prompts   :done, p2, 2026-08-17, 2026-08-18
    Voice Selection & Latency Optimization  :done, p3, 2026-08-18, 2026-08-19
    section Phase 2: CRM & Operations
    CRM Deduplication & Upsert Guardrails   :done, p4, 2026-08-19, 2026-08-19
    Live Webhook Tools (Lookup/Capture)     :done, p5, 2026-08-19, 2026-08-19
    Email Transcript Pipeline (Resend)      :done, p6, 2026-08-19, 2026-08-19
    Chief of Staff Agent                    :done, p7, 2026-08-19, 2026-08-19
    section Phase 3: Advanced Automation
    Daily Morning Briefing Tool             :active, p8, 2026-08-20, 2026-08-25
    Outbound SMS Assistant Dispatching      :p9, 2026-08-25, 2026-09-01
    Live Calendar & Callback Booking        :p10, 2026-09-01, 2026-09-10
    Automated Low-Doc Serviceability Checks :p11, 2026-09-10, 2026-09-25
```

### Phase 3 Enhancements Planned:
1. **Daily Pipeline Briefing**: The principal can call the chief-of-staff agent and ask *"Brief me on today's pipeline"* to hear a 60-second summary of all new leads and overdue tasks.
2. **Outbound SMS Dispatch Tool**: The principal can instruct the agent *"Send a text to John saying I'll review his BAS statements by 3 PM"*.
3. **Live Calendar Booking**: The front-desk agent can offer specific callback time slots and sync appointments directly to Google Calendar / Outlook.
4. **Instant Serviceability Estimator**: Mid-call calculation tool assessing borrowing capacity based on declared net income and loan amount.

---

## 6. Configuration Checklist

Before going live, set these environment variables (see `.env.example`):

| Variable | Purpose |
|---|---|
| `TWILIO_PHONE_NUMBER` | Inbound business number (`__BUSINESS_PHONE__`) |
| `PRINCIPAL_DIRECT_PHONE_NUMBER` | Principal's direct mobile (`__PRINCIPAL_DIRECT_PHONE__`) |
| `CALL_FORWARDING_TIMEOUT_SECONDS` | Seconds to ring the principal before fallback (default 14) |
| `ELEVENLABS_API_KEY` | ElevenLabs API key |
| `MAXIMUS_AGENT_ID` | Chief-of-staff agent ID (`__MAXIMUS_AGENT_ID__`) |
| `JULIET_AGENT_ID` / `VITE_ELEVENLABS_AGENT_ID` | Front-desk agent ID (`__JULIET_AGENT_ID__`) |
| `RESEND_API_KEY` | Resend API key for transcript emails |
| `LEAD_NOTIFICATION_EMAIL` | Receives lead alerts and call transcripts (`__BUSINESS_EMAIL__`) |

Run `scripts/configure-twilio-webhook.ps1` to point the Twilio number at `/api/twilio/voice`.
