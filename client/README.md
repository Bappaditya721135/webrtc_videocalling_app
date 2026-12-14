# Meetly client

Vite + React + TypeScript client for the meeting API.

## Run locally

1. Start the Rust API on `127.0.0.1:3000`.
2. From this directory, run `npm install` and `npm run dev`.
3. Open the URL Vite prints (usually `http://localhost:5173`).

The Vite development server proxies `/api` to the local Rust API. Set
`VITE_API_BASE_URL` in a local `.env` file to use a different API base URL.

The client stores access and refresh tokens in local storage. Authenticated
requests include the access token as a Bearer token. On a 401 response, the
client exchanges the refresh token at `/auth/refresh-token` and retries the
request. Network failures and server errors are retried up to two times.
