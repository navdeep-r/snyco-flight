# Synco Flight Automation Backend

Backend-only service for flight search, ranking, booking handoff, manual booking capture, and Google Calendar sync.

## Run

1. Copy `.env.example` to `.env` and fill in credentials.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start in development:
   ```bash
   npm run dev
   ```

## API Endpoints

- `POST /v1/flights/search`
- `POST /v1/flights/rank`
- `POST /v1/flights/select`
- `POST /v1/bookings/capture`
- `POST /v1/calendar/sync`
- `GET /v1/search/{id}`
- `GET /v1/bookings/{id}`

OpenAPI docs: `http://localhost:4000/docs`

## Testing

```bash
npm test
```
