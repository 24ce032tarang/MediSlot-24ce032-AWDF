# MediSlot Clinic Appointment Booking System

A starter implementation for the ITUE301 Set B practical using React (Vite), Express, Mongoose and MongoDB Atlas.

## Project structure
- `frontend/` React application
- `backend/` Express REST API
- `.env.example` environment variable template

## Requirements
- Node.js LTS and npm
- Git
- MongoDB Atlas account

## MongoDB Atlas setup
1. Create an Atlas project and cluster.
2. Create a database user with read/write access.
3. Configure Network Access for your development IP.
4. Copy the Node.js connection string and place it in `backend/.env`.
5. Replace the placeholders in `backend/.env` with your own credentials. Never commit this file.

## Backend setup
```bash
cd backend
npm install
npm run seed
npm run dev
```
The API runs at `http://localhost:5000`.

## Frontend setup
In another terminal:
```bash
cd frontend
npm install
npm run dev
```
The frontend runs at the Vite URL, usually `http://localhost:5173`.

## Environment
Copy the values from `.env.example` into `backend/.env` and `frontend/.env` as appropriate. Set a strong random `JWT_SECRET`.

## API endpoints
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/doctors` | Public |
| PATCH | `/api/v1/doctors/:id` | Doctor |
| POST | `/api/v1/appointments` | Patient |
| GET | `/api/v1/appointments/my` | Patient |
| PATCH | `/api/v1/appointments/:id/cancel` | Owner |
| PATCH | `/api/v1/appointments/:id/status` | Doctor |

## Important setup notes
- Register creates patient accounts only.
- To test doctor-only endpoints, create a user with `role: "doctor"` directly in MongoDB. Store a bcrypt hash in its password field.
- The seed script clears the Doctor collection before inserting three sample doctors. Run it only when you intend to reset those sample records.
- This is an educational starter. For production-grade prevention of simultaneous double bookings, implement an atomic database constraint/transaction strategy and test race conditions.

## Richardson Maturity Model
This project exposes resource-oriented REST endpoints and uses HTTP methods and status codes. It is broadly Level 2; it does not implement hypermedia controls required for Level 3.

## Lazy loading measurements
| Build | Main JS bundle size |
|---|---|
| Before lazy loading | Record your actual measurement |
| After lazy loading | Record your actual measurement |

## Cache response-time measurements
| Request | 1 | 2 | 3 | Average |
|---|---:|---:|---:|---:|
| MISS (ms) | | | | |
| HIT (ms) | | | | |

Fill this table using actual Postman measurements. The doctors route returns `X-Cache: MISS` or `HIT`.

## Scaling analysis
With three backend instances, in-memory node-cache values are not shared; use Redis as a shared cache. An in-process EventEmitter only reaches listeners in its own process; use a shared message broker or job queue for distributed background work. A read-then-insert slot check can race across instances; use a database-enforced atomic booking strategy, such as a suitable unique constraint and/or transaction. Stateless API instances should keep shared state in external services rather than local process memory.

## Evidence to collect
Add your own screenshots to the required PDF report: successful booking (201), duplicate slot (409), appointment cards and filters, lazy-loaded DoctorPanel chunk and Network request, cache MISS/HIT headers, asynchronous reminder logs, and saved Appointment document in Atlas.
