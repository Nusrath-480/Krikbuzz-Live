# Krikbuzz Live

A real-time, AI-powered cricket match centre built using
the MERN stack and WebSockets.

Krikbuzz Live provides an interactive cricket viewing
experience through live scores, ball-by-ball commentary,
over predictions, leaderboards, moderated fan conversations,
and an AI-powered match assistant.

## Live Demo

- [Live Application](https://krikbuzz-live-six-dusky.vercel.app/)
- [Backend API](https://krikbuzz-live-api-s37z.onrender.com/api/health)
- [GitHub Repository](https://github.com/Nusrath-480/Krikbuzz-Live)

### Deployment Platforms

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas
- AI Services: Groq

Note: The backend uses Render's free hosting tier.
The initial request may take 50 seconds or more
after a period of inactivity.

## Features

- Real-time cricket scoreboard
- Continuous cricket match simulation
- Ball-by-ball delivery history
- WebSocket-based live updates
- Automatic reconnection and missed delivery recovery
- User authentication and role-based authorization
- Over-based predictions
- Automatic prediction settlement
- Live fan leaderboard
- Real-time fan chat
- AI-powered chat moderation
- Hybrid AI commentary
- Context-aware AI match assistant
- Responsive mobile-first interface
- Admin-controlled manual simulation

## Technology Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Real-time Communication | WebSockets (ws) |
| Authentication | JWT, bcrypt |
| AI Integration | Groq API |
| Validation | Zod |
| Security | Helmet, CORS, Express Rate Limit |
| Testing | Vitest, WebSocket testing scripts |
| Version Control | Git, GitHub |
| Progressive Web App | Vite PWA, Workbox |
| Voice Recognition | Web Speech API |
| Offline Storage | localStorage, Service Worker Cache |

## System Architecture

```text
                 React Frontend
                       |
             REST API / WebSocket
                       |
              Node.js + Express
                       |
        +--------------+--------------+
        |              |              |
   Controllers    WebSocket Hub   Simulator
        |              |              |
        +---------- Services ---------+
                       |
                MongoDB Atlas
                       |
              Persistent Match Data

        AI Services ------ Groq API
```

The backend acts as the authoritative source of match
state. The frontend receives initial data through REST
APIs and subsequent live updates through WebSockets.

## Project Structure

```text
Krikbuzz-Live/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── services/
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── services/
│   │   ├── simulator/
│   │   ├── tests/
│   │   ├── utils/
│   │   ├── websocket/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── docs/
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Compatible Node.js runtime
- npm
- MongoDB Atlas account
- Groq API key for AI features
- Git

### Backend Setup

```bash
cd server
npm ci
```

Create a `.env` file using `.env.example` as a reference.

```env
PORT=5000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret

CLIENT_URL=http://localhost:5173

ADMIN_NAME=Krikbuzz Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_secure_password

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b
GROQ_COMMENTARY_MODEL=openai/gpt-oss-20b
GROQ_ASK_MODEL=qwen/qwen3.8-27b
GROQ_MODERATION_MODEL=openai/gpt-oss-safeguard-20b

AI_ENABLED=true
AI_COMMENTARY_ENABLED=true
```

The JWT secret must contain at least 32 characters.
Use a securely generated random value.

Start the development server:

```bash
npm run dev
```

Start the production server:

```bash
npm start
```

The backend runs at `http://localhost:5000`.

### Frontend Setup

Open another terminal:

```bash
cd client
npm ci
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
VITE_WS_URL=ws://localhost:5000/ws
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173`.

### Admin Account

Configure the admin credentials in the backend environment
file and run:

```bash
cd server
node src/scripts/createAdmin.js
```

Public registration creates fan accounts only.

## REST API Documentation

### Authentication

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/signup` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |

Protected endpoints require:

```text
Authorization: Bearer <JWT_TOKEN>
```

### Match Operations

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/health` | Public |
| GET | `/api/matches` | Public |
| GET | `/api/matches/:id/balls?since=0` | Public |
| POST | `/api/matches/:id/simulate` | Admin |
| POST | `/api/matches/:id/predictions` | Fan |
| GET | `/api/matches/:id/leaderboard` | Public |
| GET | `/api/matches/:id/chat` | Public |
| POST | `/api/matches/:id/chat` | Authenticated |
| POST | `/api/matches/:id/ask` | Public |

### Health Check

```http
GET /api/health
```

Response:

```json
{
  "status": "ok"
}
```

### Prediction Request

```json
{
  "innings": 1,
  "over": 5,
  "bucket": "6-10"
}
```

Over indices are zero-based.

### Chat Request

```json
{
  "text": "India are playing well today!"
}
```

### Ask the Match Request

```json
{
  "question": "What is the current score and run rate?"
}
```

The AI assistant responds using the available match data.

## Real-Time WebSocket Architecture

Connect using:

```text
ws://localhost:5000/ws?matchId=demo&since=0
```

Each delivery contains a monotonically increasing
sequence number.

### Reconnection and Replay

1. The client stores the latest processed sequence number.
2. If the connection is interrupted, the client reconnects
   using exponential backoff.
3. The last processed sequence is sent to the server.
4. The server retrieves missed deliveries from MongoDB.
5. Missed deliveries are replayed in sequence order.
6. The connection resumes receiving live deliveries.

Duplicate deliveries are ignored, and sequence gaps
trigger recovery.

### WebSocket Optimizations

- Shared concurrent database queries
- Batched replay of up to 500 deliveries per query
- Single serialization for live broadcasts
- Heartbeat-based connection monitoring
- Slow-client backpressure protection
- Incoming payload size limits
- Browser origin validation
- Match-specific event broadcasting

### Supported Events

| Event | Purpose |
|-------|---------|
| `ball` | New cricket delivery |
| `chat` | Approved fan message |
| `leaderboard_updated` | Leaderboard refresh |
| `commentary_updated` | Generated AI commentary |

## Cricket Simulation

The backend runs a continuous simulated cricket match.

The simulator attempts to generate a delivery every
three seconds while the server is running.

Supported outcomes include:

- Dot ball
- Single
- Double
- Triple
- Four
- Six
- Wicket
- Wide
- No-ball

The simulation handles legal deliveries, extras, wickets,
strike rotation, innings transitions, target chasing,
and repeated match cycles.

Match state and delivery history are persisted in MongoDB.

MongoDB transactions help maintain consistency between
delivery records, match state and prediction settlement.

## Prediction System

Fans predict the total runs scored in an upcoming over.

Available prediction buckets:

| Bucket | Predicted Runs |
|--------|----------------|
| 0-5 | Zero to five |
| 6-10 | Six to ten |
| 11+ | Eleven or more |

### Scoring

| Result | Points |
|--------|--------|
| Correct bucket | 10 |
| Adjacent bucket | 3 |
| Incorrect non-adjacent bucket | 0 |

Predictions are locked when the selected over begins.

The backend prevents duplicate predictions for the same
user, match cycle, innings and over.

Completed overs trigger automatic settlement and
leaderboard updates. Predictions for unfinished overs
are cancelled when applicable.

## AI Integration

Krikbuzz Live integrates three AI-powered capabilities.

### 1. Hybrid Ball Commentary

Every delivery receives immediate deterministic commentary
based on its recorded event data.

Selected important events, such as wickets and sixes,
are eligible for asynchronous AI-generated commentary.

This approach keeps live delivery broadcasting independent
of AI response latency.

The AI commentary service includes:

- Request budgeting
- Bounded processing queue
- Request cooldowns
- Timeout handling
- Deterministic fallback commentary
- Commentary length validation

### 2. Ask the Match

The match assistant answers questions using a structured
snapshot of stored match information.

Available context includes:

- Current score
- Wickets
- Overs
- Run rate
- Target
- Required run rate
- Recent deliveries
- Innings information

The assistant is instructed to use supplied match facts
and refuse questions when the requested information is
unavailable.

Grounding reduces hallucination risk but does not
guarantee factual accuracy in every generated response.

### 3. AI Chat Moderation

Fan messages pass through keyword filtering and
AI-powered contextual moderation before publication.

Rejected messages return HTTP 422 and are not broadcast
to other users.

The chat system also enforces a sliding-window limit
of five message attempts per ten seconds per user.

When contextual moderation is unavailable, messages
requiring moderation are not published.

## Database Design

| Collection | Responsibility |
|------------|----------------|
| Users | Authentication and user roles |
| Matches | Current match state |
| Balls | Persistent delivery history |
| Predictions | User predictions and settlement |
| ChatMessages | Approved fan messages |

Database indexes support unique delivery sequences,
prediction uniqueness and efficient match history queries.

## Security

Implemented security measures include:

- JWT authentication with HS256 verification
- Seven-day token expiration
- bcrypt password hashing with 12 rounds
- Server-side role-based authorization
- Public signup restricted to fan accounts
- Zod request validation
- Authentication rate limiting
- Chat and AI request rate limiting
- Helmet security middleware
- Configurable CORS origins
- WebSocket browser origin validation
- Environment variable validation
- Environment files excluded from version control

The public match feed intentionally supports
unauthenticated spectators.

## Testing

Run backend unit tests:

```bash
cd server
npm test
```

### Unit Test Results

| Test Suite | Result |
|------------|--------|
| Cricket utilities | 6 passed |
| Delivery generation | 1 passed |
| Total | 7 passed |

### WebSocket Load Testing

A local test was performed using 50 concurrent
WebSocket clients across five consecutive deliveries.

| Metric | Observed Result |
|--------|-----------------|
| Concurrent clients | 50 |
| Deliveries tested | 5 |
| Expected client deliveries | 250 |
| Successful client deliveries | 250 |
| Average end-to-end latency | 275.2 ms |
| Maximum end-to-end latency | 458 ms |
| Average broadcast latency | 4 ms |
| Maximum broadcast latency | 6 ms |
| Failed deliveries | 0 |

All deliveries in this successful local test run were
received within one second.

Earlier runs exhibited intermittent latency spikes.
These results are local measurements and do not
constitute a production latency guarantee.

### Reconnection Testing

A client was disconnected for approximately 15 seconds.

Five missed deliveries were subsequently recovered in
sequence order, followed by a new live delivery.

### Additional Testing Scripts

```text
server/src/scripts/
├── testAI.js
├── testLiveEvents.js
├── testReconnect.js
├── testWebSocket.js
└── testWebSocketLoad.js
```

### Frontend Production Build

```bash
cd client
npm run build
```

The latest local production build completed successfully.

### Dependency Security Audit

```bash
npm audit --omit=dev
```

Both frontend and backend reported zero known production
dependency vulnerabilities during the final local audit.

## Deployment

The application uses separate frontend and backend
deployment configurations.

Frontend environment variables:

```env
VITE_API_URL=https://your-backend-domain/api
VITE_WS_URL=wss://your-backend-domain/ws
```

Backend production configuration:

```env
NODE_ENV=production
CLIENT_URL=https://your-frontend-domain
```

The backend requires a hosting environment that supports
persistent WebSocket connections and continuous processes.

The frontend includes SPA routing configuration for
Vercel deployment.

## Known Limitations

- Free AI API quotas restrict the number of deliveries
  that can receive fresh LLM-generated commentary.
- Deterministic commentary is used for other deliveries.
- The AI request budget and rate limiters are maintained
  in memory and reset when the server restarts.
- Free hosting services may suspend inactive instances,
  interrupting continuous match simulation.
- Persistent delivery history grows over time and requires
  additional storage planning for long-term operation.
- The current architecture uses a single backend instance.
- Production-scale load testing has not been completed.
- Ten non-blocking frontend lint warnings remain.

## Future Improvements

- Redis-based distributed event broadcasting
- Distributed rate limiting and AI request budgeting
- Horizontal scaling across backend instances
- Persistent AI request accounting
- AI-generated innings summaries
- Push notifications for important match events
- Long-term delivery history archival
- Additional automated integration tests

## Author

**Nusrath Begum**

B.Tech - Computer Science and Engineering
(Artificial Intelligence and Machine Learning)

Developed as part of a full-stack development assessment,
with a focus on real-time communication, reliable backend
architecture, AI integration and responsive user experience.

## Feature Implementation Status

| Feature | Status | Implementation Details |
|---------|--------|------------------------|
| User registration and login | Implemented | JWT authentication and bcrypt password hashing |
| Role-based authorization | Implemented | Server-side fan and admin permissions |
| Live cricket simulation | Implemented | Continuous delivery generation while server is active |
| Persistent match data | Implemented | MongoDB Atlas with transactional updates |
| Live scoreboard | Implemented | Real-time WebSocket updates |
| Ball-by-ball commentary | Implemented | Immediate deterministic commentary |
| LLM-generated commentary | Partially implemented | Asynchronous AI commentary for selected important deliveries |
| WebSocket broadcasting | Implemented | Event-driven delivery distribution |
| Automatic reconnection | Implemented | Exponential backoff and sequence-based recovery |
| Missed delivery replay | Implemented | Ordered replay from persistent storage |
| Over predictions | Implemented | Server-side validation and prediction locking |
| Prediction scoring | Implemented | Correct and adjacent bucket scoring |
| Live leaderboard | Implemented | Aggregated settled prediction points |
| Fan chat | Implemented | Persistent messages and real-time updates |
| AI chat moderation | Implemented | Keyword filtering and contextual AI moderation |
| Chat rate limiting | Implemented | Five attempts per rolling ten-second window |
| Ask the Match | Implemented | AI answers grounded in stored match data |
| Responsive interface | Implemented | Mobile-friendly React interface |
| Loading and error states | Implemented | Reusable frontend components |
| Automated unit tests | Implemented | Seven passing unit tests |
| WebSocket load testing | Tested locally | Successful test with 50 concurrent clients |
| Production deployment | Implemented | Vercel, Render and MongoDB Atlas |
| Continuous 24/7 availability | Limited | Subject to free hosting restrictions |
| Redis-based scaling | Not implemented | Proposed future improvement |
| Offline PWA support | Implemented | Service worker precaching and cached offline scorecard |
| Voice-based AI questions | Implemented | Browser speech recognition with manual submission |
| Push notifications | Not implemented | Future enhancement |

## Evaluator Access

The live match, scoreboard and commentary can be
viewed without creating an account.

Authentication is required for interactive fan
features such as predictions and chat.

Evaluators can create a free fan account using
the Sign Up page.

### Demo Fan Account

- Email: testfan@example.com
- Password: TestFan@123
- Role: Fan

This account is intended exclusively for demonstration
and assessment testing.

Administrative credentials are not publicly shared.

## AI Usage Log

AI assistance was used during the development of
Krikbuzz Live for planning, implementation,
debugging, testing and documentation.

### Development-Time AI Assistance

| Development Area | AI Assistance |
|------------------|---------------|
| Project planning | Breaking requirements into development phases |
| System architecture | Designing modular frontend and backend layers |
| Database design | Schema structure, indexes and relationships |
| Backend development | Generating and refining Express and Mongoose code |
| Authentication | JWT authentication and authorization implementation |
| Cricket simulation | Delivery generation and score calculation logic |
| WebSocket implementation | Broadcasting, replay and reconnection logic |
| Prediction system | Validation, scoring and settlement logic |
| Frontend development | React components, responsive layouts and styling |
| Debugging | Investigating database, API and WebSocket errors |
| Performance optimization | Improving replay queries and broadcast efficiency |
| Security review | Reviewing validation, authorization and secret handling |
| Testing | Generating test cases and interpreting test results |
| Deployment | Render and Vercel configuration guidance |
| Documentation | README and architecture documentation assistance |
| Voice input | Speech recognition integration, error handling and browser testing |
| Offline PWA | Service worker configuration, score caching, offline UI and installation testing |

### Runtime AI Integration

| AI Feature | Model | Purpose |
|------------|-------|---------|
| Commentary | openai/gpt-oss-20b | Generate commentary for selected wickets and sixes |
| Ask the Match | qwen/qwen3.8-27b | Answer questions using structured match context |
| Chat moderation | openai/gpt-oss-safeguard-20b | Identify inappropriate fan messages |

### AI Reliability Measures

- Database-derived match context.
- Explicit factual grounding instructions.
- Refusal instructions for unavailable information.
- Asynchronous commentary generation.
- Deterministic fallback commentary.
- Request timeouts and controlled retries.
- Bounded commentary queues.
- AI request budgets and cooldowns.
- Fail-closed contextual chat moderation.

### AI Limitations

Free inference quotas restrict the number of
LLM-generated commentary requests.

Every delivery receives deterministic commentary,
while selected important deliveries may receive
AI-generated commentary.

Prompt grounding reduces hallucination risk but
does not guarantee completely accurate AI responses.

AI-assisted development involved generated code,
implementation guidance, iterative debugging and
documentation support. The developer configured,
integrated, executed and tested the application
with AI assistance.

This usage log is a summary of development activities,
not a complete transcript of individual AI prompts.


## Bonus Features

### Voice-Based Ask the Match

- Browser-based speech recognition using the Web Speech API.
- Microphone input with listening indicators.
- Recognized questions can be reviewed before submission.
- Existing grounded AI match assistant handles the questions.
- Microphone permission and recognition errors are handled.
- Manual text input remains available.

### Offline PWA Scorecard

- Installable Progressive Web App (PWA).
- Service worker generated using Vite PWA and Workbox.
- Application shell precaching.
- Latest match score stored in localStorage.
- Offline scorecard with last-updated timestamp.
- Clear distinction between cached and live scores.
- Automatic reconnection when connectivity returns.
- Predictions, chat and AI assistance require connectivity.

### Bonus Feature Status

| Feature | Status |
|---|---|
| Voice-Based Ask the Match | Implemented |
| Offline PWA Scorecard | Implemented |
| Wicket Push Notifications | Not implemented |

### Additional Testing

- Voice recognition and AI response tested in Microsoft Edge.
- Offline scorecard and reconnection tested.
- Service worker activation verified.
- Offline reload tested using browser DevTools.
- Standalone desktop PWA installation verified.
- Clean dependency installation and production build passed.
- Production dependency audit reported zero vulnerabilities.

### Additional Limitations

- Voice recognition depends on browser support and permissions.
- Offline access requires an initial successful online visit.
- Cached scores do not update without connectivity.
- Four moderate development dependency vulnerabilities remain
  in the PWA build tooling.
- Frontend lint reports 10 warnings and zero errors.

## Architecture Documentation

Detailed system architecture, data models, diagrams,
WebSocket internals, security decisions, engineering
trade-offs and future scalability plans are available in:

[ARCHITECTURE.md](./ARCHITECTURE.md)