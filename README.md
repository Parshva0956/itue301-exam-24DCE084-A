# SwiftParcel Courier Booking & Tracking System

ITUE301 · Set A · 24DCE084 · Batch A

## Run locally

Use Node.js 22 or newer, npm, and a running MongoDB server. Open two terminals at the project root. In the first, run:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Put that generated value in the local `.env` as `JWT_SECRET`. Set `MONGO_URI` to your MongoDB URI and `PORT` to the API port (default 4000). The seed inserts Anand, Surat and Rajkot hubs. Rajkot initially has service suspended. Existing hubs keep their operational status.

```powershell
npm run seed
npm start
```

In the second terminal:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL. Register a customer, book a parcel, then check My parcels. For a production build use `npm run build` followed by `npm run preview`. Vite reads `VITE_API_URL` at build time. Include the full prefix ending in `/api/v1`.

To create an agent, register a separate account, then run the following in mongosh on the same database. Sign in again so the new one-hour token carries the agent role.

```javascript
use swiftparcel
db.Customer.updateOne({email:"agent@example.test"}, {$set:{role:"agent"}})
```

## API and database

Import `SwiftParcel.postman_collection.json` into Postman. Set the collection variables for your test credentials locally. Login requests save tokens. List hubs saves an operational hub ID, and booking saves the parcel ID. Toggle an operational hub twice to restore it before booking. Book another parcel to test cancellation after advancing the first.

| Method | Resource under /api/v1 | Access |
|---|---|---|
| POST | /auth/register, /auth/login | Public |
| GET | /hubs | Public |
| PATCH | /hubs/:id | Agent |
| POST | /parcels | Customer |
| GET | /parcels/my | Customer |
| PATCH | /parcels/:id/cancel | Owner |
| PATCH | /parcels/:id/status | Agent |

Richardson level 2. The API exposes distinct hub and parcel resources and uses HTTP methods and status codes for their operations. Responses contain resource data without hypermedia controls for discovering the next action.

All three collections use their specified singular, capitalized names and timestamps. The parcel index supports customer-specific listing in descending creation order. Status transitions include the expected prior status in the update predicate so concurrent requests cannot overwrite an intervening transition. For 2 kg express the server computes (50 + 20 × 2) × 1.5 = ₹135.

## Production bundle measurement

Measured with Vite 6.4.6 using the same frontend and API URL for both builds. Only the AgentPanel import changed.

| Import | Main JS bytes | Main gzip kB | AgentPanel chunk bytes |
|---|---:|---:|---:|
| Static | 170,894 | 55.88 | Included in main |
| React.lazy | 171,871 | 56.37 | 300 |

The main bundle grew by 977 bytes. With this small panel, dynamic import support costs more than the code removed from the initial bundle. Agent tools can now download on navigation.

## Three backend instances

Each process has an independent cache. A toggle on one instance can leave the other two serving stale hub lists for up to 60 seconds.  
Use a shared Redis cache and invalidate the shared hub key after an update.  
An in-process event disappears on a crash and cannot be consumed by a worker on another instance.  
Persist booking events in a transactional outbox and deliver them through a durable queue to workers that deduplicate by tracking ID. This keeps request handlers stateless across replicas.

## Hub cache and notification measurements

Postman Runtime recorded the client timings below against local Express and MongoDB. Each pair followed an authenticated hub toggle. Both reads returned the updated operational state.

| GET /hubs | Trial 1 (ms) | Trial 2 (ms) | Trial 3 (ms) | Average (ms) |
|---|---:|---:|---:|---:|
| X-Cache MISS | 4 | 4 | 3 | 3.67 |
| X-Cache HIT | 2 | 2 | 2 | 2.00 |

Across these three pairs, reading from memory saved 1.67 ms on average. This small localhost sample measures the test setup only.

The booking logger recorded HTTP 201 in 14.67 ms at 07:54:29.451 UTC. The same booking's notification finished at 07:54:31.454 UTC. Chrome network events under throttling showed only the entry JS and CSS on the initial page and a separate AgentPanel JS request when the agent link was opened.
