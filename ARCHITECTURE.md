# Krikbuzz Live – System Architecture

## 1. Architecture Overview

Krikbuzz Live is a real-time cricket match centre designed
using a modular, event-driven MERN stack architecture.

The system separates presentation, business logic,
persistent storage, real-time communication and AI services.

The backend is the authoritative source of match state,
prediction results and user authorization.

## 2. High-Level Architecture

```mermaid
flowchart TD
    A[React Frontend - Vercel]
    B[Express REST API - Render]
    C[WebSocket Hub]
    D[Controllers and Middleware]
    E[Business Logic Services]
    F[MongoDB Atlas]
    G[Cricket Simulator]
    H[Event Bus]
    I[AI Services]
    J[Groq API]

    A <-->|HTTPS| B
    A <-->|WSS| C
    B --> D
    D --> E
    E <--> F
    G --> E
    E --> H
    H --> C
    E --> I
    I <--> J
```

### Architecture Components

| Component | Responsibility |
|-----------|----------------|
| React frontend | User interface and client-side state |
| REST API | Authentication, queries and user actions |
| WebSocket hub | Real-time event delivery and replay |
| Controllers | Request handling and validation |
| Services | Business logic and database operations |
| Simulator | Continuous cricket delivery generation |
| Event bus | Internal event distribution |
| MongoDB Atlas | Persistent application data |
| AI services | Commentary, moderation and match Q&A |

## 3. Technology Decisions

| Technology | Reason for Selection |
|------------|----------------------|
| React | Reusable components and reactive UI updates |
| Vite | Fast development and optimized production builds |
| Tailwind CSS | Responsive and consistent interface styling |
| Node.js | Asynchronous, event-driven server runtime |
| Express.js | Lightweight and modular REST API development |
| MongoDB | Flexible document storage for match events |
| Mongoose | Schema validation, indexing and database access |
| WebSocket (ws) | Persistent bidirectional communication |
| JWT | Stateless token-based authentication |
| bcrypt | Secure password hashing |
| Zod | Request validation |
| Groq | LLM inference for AI features |
| Vitest | Automated unit testing |

## 4. Frontend Architecture

The frontend is organized into reusable components,
pages, hooks, authentication context and API services.

```text
React Application
|
+-- Pages
|   +-- Home
|   +-- Live Match
|   +-- Login
|   +-- Signup
|
+-- Components
|   +-- Scoreboard
|   +-- Commentary Feed
|   +-- Recent Deliveries
|   +-- Prediction Panel
|   +-- Leaderboard
|   +-- Fan Chat
|   +-- Ask Match
|
+-- Hooks
|   +-- useAuth
|   +-- useMatchWebSocket
|
+-- Context
|   +-- AuthContext
|
+-- Services
    +-- REST API Client
    +-- Authentication Service
    +-- Match Service
    +-- Prediction Service
    +-- Chat Service
    +-- Ask Service
```

### Frontend Responsibilities

- Display the latest authoritative match state.
- Maintain authentication state.
- Establish and recover WebSocket connections.
- Prevent duplicate delivery processing.
- Submit validated user actions to the backend.
- Handle loading, empty and error states.
- Provide responsive layouts for different screen sizes.

Sensitive business logic, prediction settlement and
authorization remain on the backend.

## 5. Backend Architecture

The backend follows a layered architecture.

```text
Incoming Request
       |
       v
Express Routes
       |
       v
Authentication / Authorization / Validation
       |
       v
Controllers
       |
       v
Business Logic Services
       |
       v
Mongoose Models
       |
       v
MongoDB Atlas
```

### Separation of Responsibilities

Routes define API endpoints.

Middleware handles authentication, authorization,
rate limiting and other cross-cutting concerns.

Controllers process incoming requests and return
appropriate HTTP responses.

Services implement reusable business logic.

Models define persistent data structures and indexes.

The simulator and WebSocket hub operate independently
of individual HTTP request lifecycles.

## 6. Data Model

### Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ PREDICTION : submits
    USER ||--o{ CHAT_MESSAGE : sends
    MATCH ||--o{ BALL : contains
    MATCH ||--o{ PREDICTION : receives
    MATCH ||--o{ CHAT_MESSAGE : hosts

    USER {
        ObjectId id PK
        string name
        string email
        string password
        string role
    }

    MATCH {
        ObjectId id PK
        string matchId
        number cycle
        number innings
        number runs
        number wickets
        number legalBalls
        number lastSeq
        number target
    }

    BALL {
        ObjectId id PK
        string matchId
        number seq
        number cycle
        number innings
        number over
        number ball
        number runs
        number extraRuns
        boolean isLegal
        boolean isWicket
        string event
        string commentary
        string commentaryStatus
    }

    PREDICTION {
        ObjectId id PK
        ObjectId userId
        string matchId
        number cycle
        number innings
        number over
        string bucket
        number points
        string status
    }

    CHAT_MESSAGE {
        ObjectId id PK
        ObjectId userId
        string matchId
        string text
    }
```

The diagram represents the main logical relationships
and selected fields rather than every schema property.

### Users

Stores registered users and their authentication details.

- Unique email address.
- Hashed password.
- Fan or admin role.
- Account timestamps.

### Matches

Stores the authoritative state of the simulated match.

- Match identifier.
- Participating teams.
- Current batting and bowling teams.
- Runs, wickets and legal deliveries.
- Current innings and match cycle.
- Chase target.
- Latest delivery sequence.
- Innings score history.
- Batting rotation information.

### Balls

Stores individual cricket delivery events.

- Monotonically increasing sequence number.
- Match cycle and innings.
- Over and ball position.
- Batsman and bowler.
- Runs and extras.
- Legal delivery and wicket indicators.
- Commentary and commentary status.
- Score snapshot.

### Predictions

Stores predictions submitted by authenticated fans.

- User and match identifiers.
- Match cycle, innings and over.
- Predicted run bucket.
- Actual runs and actual bucket.
- Settlement status.
- Awarded points.

### Chat Messages

Stores approved fan messages.

Messages rejected by moderation are not published
to the public chat feed.

### Important Indexes

| Collection | Index Purpose |
|------------|---------------|
| Users | Unique email addresses |
| Balls | Unique match identifier and sequence |
| Balls | Efficient cycle, innings and over queries |
| Predictions | Prevent duplicate predictions per user and over |

## 7. Cricket Simulation

The application runs a simulated cricket match rather
than consuming an external live sports data provider.

The simulator attempts to generate a new delivery
every three seconds while the backend is running.

### Delivery Processing Flow

```mermaid
flowchart TD
    A[Simulator Tick]
    B[Load Current Match State]
    C[Generate Delivery Outcome]
    D[Calculate Updated Match State]
    E[Store Ball and Match State]
    F[Settle Predictions if Required]
    G[Commit Database Transaction]
    H[Publish Live Event]
    I[Queue Eligible AI Commentary]
    J[Wait for Next Tick]

    A --> B --> C --> D --> E --> F --> G --> H
    H --> I
    H --> J
    J --> A
```

### Cricket Rules

The simulation supports:

- Dot balls and scoring deliveries.
- Wickets.
- Wides and no-balls.
- Legal delivery counting.
- Strike rotation.
- Over completion.
- Innings transitions.
- Target chasing.
- Repeated match cycles.

Only legal deliveries advance the legal ball count.

### Run Rate Calculation

```text
Run Rate = (Total Runs × 6) / Legal Deliveries
```

The run rate is handled safely when no legal deliveries
have been completed.

### Consistency

MongoDB transactions help maintain consistency between
match state, stored deliveries and prediction settlement.

Live delivery events are published after the database
transaction completes successfully.

A simulator execution guard prevents overlapping ticks
within the same backend process.

## 8. Real-Time WebSocket Architecture

REST APIs provide initial match information.

WebSockets deliver subsequent live events without
requiring repeated HTTP polling.

### Connection Contract

```text
/ws?matchId=demo&since=<lastSequence>
```

Each ball event includes:

```json
{
  "type": "ball",
  "seq": 1001
}
```

The actual event also includes delivery information,
commentary and the updated score snapshot.

### Live Event Flow

```mermaid
sequenceDiagram
    participant S as Simulator
    participant D as MongoDB
    participant E as Event Bus
    participant W as WebSocket Hub
    participant C as Connected Clients

    S->>D: Persist delivery and match state
    D-->>S: Transaction committed
    S->>E: Publish ball event
    E->>W: Forward event
    W-->>C: Broadcast delivery
    C->>C: Validate sequence and update UI
```

### Reconnection and Replay

Each client maintains its latest processed sequence.

When a connection is interrupted, the client reconnects
using exponential backoff and provides its last sequence.

The server retrieves missed deliveries from persistent
storage and replays them in ascending sequence order.

```mermaid
sequenceDiagram
    participant C as Client
    participant W as WebSocket Hub
    participant D as MongoDB

    Note over C: Last processed sequence = 100
    Note over C,W: Connection interrupted
    Note over D: Deliveries 101-105 persisted

    C->>W: Reconnect with since=100
    W->>D: Fetch missed deliveries
    D-->>W: Deliveries 101-105
    W-->>C: Replay deliveries in order
    W-->>C: Continue live delivery stream
```

### Reliability Measures

- Monotonically increasing delivery sequences.
- Duplicate delivery prevention.
- Sequence gap detection.
- Batched database replay.
- Shared concurrent database queries.
- Heartbeat monitoring.
- Slow-client backpressure protection.
- Incoming payload size limits.
- Browser origin validation.

The current replay mechanism is specifically designed
for cricket delivery events. Other interface state can
be refreshed through REST endpoints.

## 9. Prediction Architecture

Predictions are submitted for an upcoming over.

The server validates the user's role, match state,
selected over and prediction bucket.

### Prediction Lifecycle

```mermaid
flowchart TD
    A[Fan Submits Prediction]
    B[Validate Authentication and Role]
    C[Validate Prediction Window]
    D[Check Prediction Uniqueness]
    E[Store Pending Prediction]
    F[Over Completes]
    G[Calculate Actual Over Runs]
    H[Calculate Prediction Points]
    I[Settle Prediction]
    J[Update Leaderboard]

    A --> B --> C --> D --> E --> F --> G --> H --> I --> J
```

### Scoring Rules

| Prediction Result | Points |
|-------------------|--------|
| Correct bucket | 10 |
| Adjacent bucket | 3 |
| Other incorrect bucket | 0 |

Prediction buckets:

- 0-5 runs.
- 6-10 runs.
- 11 or more runs.

Prediction windows close when the selected over begins.

Database uniqueness constraints and transactional
operations help prevent duplicate submissions and
prediction-window race conditions.

Incomplete overs can result in cancelled predictions.

Leaderboard rankings are calculated using settled
prediction results.

## 10. AI Architecture

The application integrates three AI capabilities
through the Groq API.

### 10.1 Hybrid Commentary

```mermaid
flowchart TD
    A[New Delivery]
    B[Generate Deterministic Commentary]
    C[Persist and Broadcast Delivery]
    D{Eligible Important Event?}
    E{AI Budget Available?}
    F[Asynchronous AI Request]
    G{Valid Response?}
    H[Update Stored Commentary]
    I[Broadcast Commentary Update]
    J[Retain Deterministic Commentary]

    A --> B --> C --> D
    D -->|No| J
    D -->|Yes| E
    E -->|No| J
    E -->|Yes| F --> G
    G -->|No| J
    G -->|Yes| H --> I
```

Every delivery receives immediate deterministic
commentary generated from recorded delivery facts.

Selected wickets and sixes are eligible for asynchronous
LLM-generated commentary.

AI processing does not block the live delivery stream.

The service includes:

- A bounded request queue.
- A daily request budget.
- Minimum request intervals.
- Error cooldowns.
- Response length validation.
- Deterministic fallback commentary.

The current commentary budget is 60 AI requests within
a rolling 24-hour window per running backend process.

### 10.2 Ask the Match

The AI assistant uses structured match context retrieved
from MongoDB.

```text
User Question
      |
      v
Request Validation and Rate Limiting
      |
      v
Retrieve Current Match Context
      |
      v
Construct Grounded Prompt
      |
      v
Groq AI Inference
      |
      v
Return Answer
```

The supplied context includes current score, wickets,
overs, run rate, recent deliveries, target and available
innings information.

The assistant is instructed to refuse questions when
the requested information is not available.

### Hallucination Mitigation

- Use structured database-derived facts.
- Restrict prompts to available match information.
- Avoid inventing player statistics or match events.
- Include explicit refusal instructions.
- Limit commentary response length.
- Preserve deterministic commentary on AI failure.

Prompt grounding reduces hallucination risk but does
not guarantee complete factual accuracy.

### 10.3 AI Chat Moderation

```mermaid
flowchart TD
    A[Incoming Chat Message]
    B[Authenticate User]
    C[Apply Rate Limit]
    D[Validate Message]
    E[Keyword Filtering]
    F[Contextual AI Moderation]
    G{Approved?}
    H[Store Message]
    I[Broadcast Message]
    J[Reject Message]

    A --> B --> C --> D --> E --> F --> G
    G -->|Yes| H --> I
    G -->|No| J
```

Messages containing inappropriate content are rejected.

Rejected messages are not published to other fans.

If contextual moderation is unavailable, messages
requiring moderation are not published.

The rate limiter allows up to five message attempts
per user within a rolling ten-second window.

## 11. Authentication and Security

### Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant A as Express API
    participant D as MongoDB

    U->>A: Login credentials
    A->>D: Find user by email
    D-->>A: User and password hash
    A->>A: Verify password using bcrypt
    A-->>U: JWT and user information
    U->>A: Protected request with Bearer token
    A->>A: Verify JWT
    A->>D: Retrieve current user and role
    A-->>U: Authorized response
```

### Security Measures

- bcrypt password hashing with 12 rounds.
- JWT verification using HS256.
- Seven-day token expiration.
- Server-side role-based authorization.
- Public registration restricted to fan accounts.
- Admin-only manual simulation.
- Request validation using Zod.
- Authentication and AI request rate limiting.
- Sliding-window chat rate limiting.
- Helmet HTTP security middleware.
- Configurable CORS origins.
- WebSocket browser origin validation.
- Environment variable validation.
- Secrets excluded from version control.

The public live match feed intentionally allows
unauthenticated spectators.

## 12. Deployment Architecture

```mermaid
flowchart LR
    U[User Browser]
    V[Vercel Frontend]
    R[Render Backend]
    M[MongoDB Atlas]
    G[Groq API]
    H[GitHub Repository]

    H --> V
    H --> R
    U <-->|HTTPS| V
    U <-->|HTTPS and WSS| R
    R <--> M
    R <--> G
```

### Production Services

| Component | Platform |
|-----------|----------|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| AI inference | Groq |
| Source code | GitHub |

### Production URLs

Frontend:

https://krikbuzz-live-six-dusky.vercel.app/

Backend health endpoint:

https://krikbuzz-live-api-s37z.onrender.com/api/health

The frontend uses environment variables to configure
the production REST API and WebSocket endpoints.

The backend restricts browser origins using its
CLIENT_URL environment configuration.

Database credentials, JWT secrets and AI API keys
remain on the backend.

## 13. Performance and Testing

### Local WebSocket Load Test

A successful local test used 50 concurrent WebSocket
clients across five consecutive deliveries.

| Metric | Result |
|--------|--------|
| Concurrent clients | 50 |
| Deliveries per client | 5 |
| Expected total deliveries | 250 |
| Successful deliveries | 250 |
| Average end-to-end latency | 275.2 ms |
| Maximum end-to-end latency | 458 ms |
| Average broadcast latency | 4 ms |
| Maximum broadcast latency | 6 ms |
| Failed deliveries | 0 |

Earlier test runs experienced intermittent latency
spikes. These measurements represent a successful
local test run, not a guaranteed production SLA.

### Reconnection Test

A client disconnected for approximately 15 seconds
successfully recovered five missed deliveries in order
before continuing with the live stream.

### Automated Unit Tests

Seven automated unit tests passed.

The tests cover cricket utility functions and
delivery generation.

### Production Build

The frontend production build completed successfully.

Both frontend and backend production dependency audits
reported zero known vulnerabilities at the time of
the final local audit.

## 14. Engineering Trade-offs

| Decision | Benefit | Limitation |
|----------|---------|------------|
| Single backend instance | Simpler deployment | Limited horizontal scalability |
| Native WebSockets | Lightweight real-time communication | Manual connection and replay management |
| MongoDB transactions | Improved data consistency | Additional database latency |
| Persistent ball history | Reliable replay and historical access | Growing storage requirements |
| Hybrid commentary | Low latency and reduced AI usage | Not every delivery receives fresh LLM output |
| In-memory rate limiting | Simple and fast | State resets after restart |
| In-memory AI budget | No additional infrastructure | Budget is not shared across instances |
| JWT authentication | Stateless authentication | Requires careful token management |
| Browser token storage | Simple authentication persistence | Increased exposure if an XSS vulnerability exists |
| Free hosting | Zero hosting expenditure | Cold starts and limited resources |

These decisions prioritize functionality, reliability,
development time and infrastructure cost for the
assessment prototype.

## 15. Scalability Plan

The current system is designed as a functional
single-instance prototype.

Supporting 100,000 concurrent fans would require
architectural changes.

```mermaid
flowchart TD
    U[Concurrent Fans]
    L[Load Balancer]
    A[WebSocket Gateway 1]
    B[WebSocket Gateway 2]
    C[WebSocket Gateway N]
    R[Redis Pub/Sub or Streams]
    S[Dedicated Simulation Worker]
    D[MongoDB Cluster]
    Q[AI Job Queue]
    W[AI Workers]

    U --> L
    L --> A
    L --> B
    L --> C

    R --> A
    R --> B
    R --> C

    S --> D
    S --> R
    S --> Q
    Q --> W
    W --> D
    W --> R
```

### Proposed Improvements

1. Separate the cricket simulator into a dedicated worker.
2. Use distributed locking to prevent duplicate simulation.
3. Introduce Redis for cross-instance event distribution.
4. Horizontally scale WebSocket gateways.
5. Use shared distributed rate limiting.
6. Persist AI request budgets.
7. Introduce durable AI job queues.
8. Add database query optimization and caching.
9. Implement delivery history archival and pagination.
10. Add connection limits and resource monitoring.
11. Introduce production load testing and observability.
12. Use hosting that supports continuous operation.

Redis Pub/Sub could distribute live events, while
MongoDB or a durable event stream would support replay.

The proposed architecture is a future design and
has not been implemented in the current version.

## 16. Known Limitations

- Render free hosting may suspend inactive instances.
- Continuous 24/7 simulation is not guaranteed.
- Cold starts can delay initial API requests.
- Free AI quotas prevent fresh LLM commentary for every ball.
- AI-generated responses may contain inaccuracies.
- AI budgets and rate limits are process-local.
- Persistent delivery history requires storage management.
- Large REST history requests are not paginated.
- The backend currently runs as a single instance.
- Production-scale concurrency has not been tested.
- Ten non-blocking frontend lint warnings remain.
- Four moderate development dependency vulnerabilities remain in the PWA build tooling.

## 17. Conclusion

Krikbuzz Live demonstrates an event-driven full-stack
application combining persistent cricket simulation,
real-time communication, authentication, predictions
and AI-assisted fan engagement.

The architecture emphasizes database consistency,
recoverable delivery streams, modular business logic
and non-blocking AI integration.

The current implementation provides a functional
assessment prototype with a documented path toward
distributed and production-scale infrastructure.

## Progressive Web App and Offline Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[REST API and WebSocket]
    B --> C[Live Match State]
    C --> D[Live Scoreboard]
    C --> E[LocalStorage Score Snapshot]
    F[Service Worker] --> G[Cached Application Shell]
    G --> A
    E --> H[Offline Scorecard]
    I[Connectivity Restored] --> B
```

The service worker precaches the frontend application shell.
The latest match snapshot is stored separately in localStorage.

When connectivity is unavailable, the application displays
the cached score with its timestamp instead of presenting
stale information as live data.

Authenticated API responses, chat messages and AI responses
are not intentionally cached by the service worker.

## Voice Input Architecture

```mermaid
flowchart LR
    A[Microphone] --> B[Browser Speech Recognition]
    B --> C[Question Input]
    C --> D[User Confirmation]
    D --> E[Existing Ask API]
    E --> F[Grounded AI Response]
```

Voice recognition is implemented at the browser level.
The existing backend API and match-context grounding
mechanism remain unchanged.

Manual confirmation prevents incorrectly recognized
questions from being submitted automatically.

## Additional Architectural Trade-offs

- LocalStorage provides lightweight offline score persistence.
- Service worker precaching supports offline application loading.
- Browser speech recognition avoids additional paid API services.
- Voice recognition availability varies across browsers.
- Wicket push notifications were deferred to prioritize
  application stability and the submission deadline.

## Author

Nusrath Begum

B.Tech Computer Science and Engineering
(Artificial Intelligence and Machine Learning)