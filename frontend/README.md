# CampusBook frontend

React, TypeScript, and Vite frontend for CampusBook.

## Local development

1. Copy `.env.example` to `.env`.
2. Set `VITE_API_URL` to the backend API base URL, including `/api/v1` (for
   example, `https://your-backend.example.com/api/v1`).
3. Install dependencies and start the development server:

   ```sh
   npm install
   npm run dev
   ```

## Deploying to Vercel

1. Import the repository in Vercel and set **Root Directory** to `frontend`.
2. Use `npm run build` as the build command and `dist` as the output directory.
   Vercel can detect these values automatically for a Vite project.
3. Add `VITE_API_URL` to the Vercel project's Environment Variables for each
   environment. Its value must be the public backend URL ending in `/api/v1`.
   Vite embeds this value at build time, so redeploy after changing it.
4. Set the backend's `FRONTEND_URL` to the exact deployed frontend origin so its
   credentialed CORS configuration accepts requests from the frontend.

`vercel.json` rewrites application routes to `index.html`, so refreshing or
opening a nested React Router URL directly continues to work.

The frontend sends requests with credentials enabled. For Vercel and Render
default domains, configure the backend's `FRONTEND_URL` to the exact Vercel
origin and use `SameSite=None; Secure` for the refresh-token cookie in
production. Some browsers block third-party cookies regardless of this setting;
using frontend and backend custom domains under the same site is more reliable.
