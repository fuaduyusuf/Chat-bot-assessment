# Restaurant ChatBot

A device-based restaurant ordering chat app. Customers can browse a menu, choose meal options and quantities, check their cart and order history, cancel an unpaid order, and pay through Paystack.

## Features

- Chat-style interface with the welcome menu shown when a device first visits.
- Device sessions and chat history persisted in MongoDB without customer accounts.
- Number-based ordering, with quantity, message, and email validation.
- `99` places the cart as an order and starts checkout; an empty cart responds with “No order to place.”
- `98` shows order history, `97` shows the current cart or unpaid order, and `0` cancels a cart or unpaid order.
- Paystack transactions are verified server-side; successful payment is shown in chat and the menu is offered again.
- Optional scheduling is not implemented.

## Requirements

- Node.js 20.19+ or 22.12+ and npm
- MongoDB (local or MongoDB Atlas)
- A Paystack test-mode secret key for checkout testing

## Run locally

1. In `server/`, install dependencies and create a local environment file:

   ```sh
   cd server
   npm ci
   cp .env.example .env
   ```

   Set `MONGO_URI` to your MongoDB connection string and `PAYSTACK_SECRET_KEY` to a Paystack **test** secret key. Keep the key private.

2. In `client/`, install dependencies and create its environment file:

   ```sh
   cd ../client
   npm ci
   cp .env.example .env
   ```

   The example points the browser to the local API at `http://localhost:5000`.

3. Start the server and client in separate terminals:

   ```sh
   cd server
   npm run dev
   ```

   ```sh
   cd client
   npm run dev
   ```

   Open the Vite URL printed in the client terminal (normally `http://localhost:5173`). The server health endpoint is `http://localhost:5000/api/health`.

4. To test payment return locally, use `http://localhost:5173/payment/callback` for `PAYSTACK_CALLBACK_URL`. Set `CLIENT_URL` to `http://localhost:5173`.

## Chat commands

| Input | Action |
| --- | --- |
| `1` | Browse menu and select a meal |
| Item/option number | Choose the displayed meal or option |
| Quantity | Add the selected meal to the current cart |
| `99` | Place the cart as an order and continue to payment |
| `98` | View recent orders |
| `97` | View the current cart or unpaid order |
| `0` | Cancel the cart or latest unpaid order |

Checkout requests an email address before creating the Paystack payment link. The browser returns to `/payment/callback`; the API verifies the transaction directly with Paystack before confirming the order.

## Build and lint

Run these commands from their respective package directories:

```sh
npm run build
npm run lint  # client only
```

The server build runs TypeScript compilation. The client build runs type-checking and creates the Vite production bundle in `client/dist`.

## Deployment

The client and API are separate services; MongoDB and Paystack credentials must be configured before deployment.

### API service

Deploy `server/` as a Node web service (for example, on Render):

- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Configure `MONGO_URI`, `PAYSTACK_SECRET_KEY`, `PAYSTACK_CALLBACK_URL`, and `CLIENT_URL`.
- Set `PAYSTACK_CALLBACK_URL` to `https://<your-client-domain>/payment/callback`.
- Set `CLIENT_URL` to the exact client origin, without a trailing slash.
- Configure the Paystack webhook URL as `https://<your-api-domain>/api/payments/webhook`.

### Client

Deploy `client/` as a Vite static site (for example, on Vercel):

- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_BASE_URL` to `https://<your-api-domain>` (no trailing slash).

The included Vercel rewrite supports the callback route. Use a Paystack test key for test transactions and never expose the secret key in client-side environment variables or commit it to Git.

## GitHub submission

Create an empty repository on GitHub, then add it as this checkout's remote and push:

```sh
git remote add origin https://github.com/<your-username>/<repository-name>.git
git push -u origin main
```

This checkout currently has two commits by one author; GitHub derives contributor attribution from commit authorship, not from the former clone URL. Preserve attribution for any work by others. Add the GitHub repository URL and deployed client URL to your submission.
