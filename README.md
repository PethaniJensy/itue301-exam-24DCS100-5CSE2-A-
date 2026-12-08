# SwiftParcel - Courier Booking & Tracking System (ITUE301, Set A)

## Run steps

### MongoDB setup
1. Install MongoDB Community + Compass (or use a free Atlas cluster).
2. Make sure MongoDB is running on `mongodb://127.0.0.1:27017`.
3. Seed hubs and the agent account: `cd backend && npm run seed`
   (agent login: `agent@swiftparcel.com` / `agent123`)

### Backend
```
cd backend
npm install
copy .env.example .env      (Mac/Linux: cp .env.example .env)
npm start                   (or: node server.js)
```
Runs on http://localhost:5000

### Frontend
```
cd frontend
npm install
copy .env.example .env      (Mac/Linux: cp .env.example .env)
npm run dev
```
Runs on http://localhost:5173

## Richardson Maturity Model
Level 2. The API uses separate resource URLs (/parcels, /hubs) and proper HTTP verbs (GET, POST, PATCH) with correct status codes (200, 201, 400, 401, 403, 404, 409).
It does not return hypermedia links in responses, so it does not reach Level 3.

## Bundle size (npm run build)

| Version | Main JS bundle |
|---|---|
| Before lazy loading (AgentPanel imported normally) | 170.65 kB (gzip 55.48 kB) |
| After lazy loading (React.lazy + Suspense) | 171.58 kB (gzip 55.95 kB) + separate AgentPanel chunk 0.23 kB |

(Replace with your own numbers after running the build. The AgentPanel is tiny, so the main bundle does not shrink; the important evidence is the separate chunk that loads only on /agent.)

## Cache timing - GET /api/v1/hubs (Postman)

| Request | Header | Time (ms) |
|---|---|---|
| 1 | MISS | ___ |
| 2 | MISS | ___ |
| 3 | MISS | ___ |
| Average MISS | | ___ |
| 4 | HIT | ___ |
| 5 | HIT | ___ |
| 6 | HIT | ___ |
| Average HIT | | ___ |

Interpretation: HIT is faster because the data comes from memory and MongoDB is not queried.

(To get a MISS three times: call PATCH /hubs/:id as agent, then GET - or wait 60 seconds between calls.)

## Scaling analysis
With 3 instances behind a load balancer, each instance has its own node-cache, so one instance may serve stale hubs after an agent invalidates the cache on another instance. Replace node-cache with a shared cache such as Redis.
The EventEmitter works only inside one process: a parcel-booked event emitted on instance 1 is never seen by instances 2 and 3, and it is lost if that instance crashes. Replace it with a message queue / broker such as RabbitMQ, Kafka or BullMQ (Redis).
Stateless service design means an instance keeps no important state in its own memory, so any instance can handle any request. The JWT already keeps login state out of the server; cache and events must move out too.
