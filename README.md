# Call on Demand — Web App (`callondemand-web`)

Standalone frontend web application for **Call on Demand** (Customer, Operator, and Admin portals), decoupled from `callondemand-backend`.

## Quick Start

1. Make sure the backend API (`callondemand-backend`) is running on `http://localhost:3000`.
2. Start the web app:

```bash
npm start
```

3. Open **http://localhost:5173** in your browser.

## Configuration

Create a `.env` file (see `.env.example`) to customize the web port or point to a deployed backend API:

```env
PORT=5173
API_BASE_URL=http://localhost:3000
```
# callondemand-web
