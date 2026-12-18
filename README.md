# KitchenAI

A responsive AI cooking assistant website with a secure Gemini API backend.

## Run locally

1. Install Node.js 20 or newer.
2. Extract this project folder.
3. In a terminal, enter the project folder and run:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env`.
5. Open `.env` and replace the placeholder with your **new private** Gemini API key:

   ```env
   GEMINI_API_KEY=your_private_key_here
   PORT=3000
   ```

6. Start the website:

   ```bash
   npm start
   ```

7. Open `http://localhost:3000`.

## Features

- Responsive KitchenAI frontend.
- Add/remove ingredients manually.
- Upload a food/ingredient photo.
- Server-side Gemini request for image ingredient recognition and recipe generation.
- API key stays on the server; it is never sent to the browser.
- Upload limit: 8 MB.

## Deploy

Deploy this as a Node.js web service on a host that supports persistent Node servers. Set `GEMINI_API_KEY` in the host's private environment/secrets settings. Do not commit `.env` or paste the key into `public/index.html`.

The free tier and availability of any hosting provider can change. Gemini API usage may also have quotas or charges; check the current Google AI Studio terms and usage limits.

## Security notes

- The previously shared API key should remain revoked.
- Use only a newly generated key.
- Restrict the key in Google Cloud / AI Studio where available, monitor usage, and rotate it if exposed.
