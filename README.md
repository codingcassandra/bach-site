# Bianca's Bach Trip

A destination guide and planner for Bianca Parks's bachelorette trip:
- An **Overview** with a destination guide, scorecard and "When to go" weekends (all need 1 day off at most).
- **Swipe tabs** for Activities, Restaurants, Shopping and Airbnb/Hotels. Swipe right to love, left to pass, ↺ to go back. Tap a card to open the place's website.
- **Optional accounts** so each girl's picks are saved and shared with the bride. Guests can swipe without signing up, but their picks stay on their own device.
- **Bride's Dashboard** (Bianca only): group metrics, removing someone's access, picking the destination and weekend, and the **itinerary builder**.
- An **Itinerary** tab that everyone can see once Bianca fills it in.

## How it's built

- `public/index.html` is the whole front end. It's generated from `src/` by `./build.sh`, so edit the files in `src/` and then run the script.
- `lib/app.js` is the API: sign up, log in, votes, admin actions and the itinerary. `lib/db.js` handles the Postgres connection.
- `server.js` runs the site as a normal server (Render, Railway, local).
- `api/index.js` and `vercel.json` run the same API as a Vercel serverless function.

## Environment variables

| Name | What it does |
|---|---|
| `DATABASE_URL` | Postgres connection string from **Neon** (free plan, no expiry). Copy it from the Neon console under Connect. |
| `SESSION_SECRET` | A long random string used to sign login cookies. |
| `ADMIN_USERNAME` | The bride's username (default `bianca`). Separate several with commas. |
| `ADMIN_PASSWORD` | The bride's password. Bianca uses it to sign up with the admin username, and nobody else can claim that username. |

## Database: Neon (free, keeps data indefinitely)

1. Sign up at neon.com (no credit card), create a project (pick a US East region), and copy the **connection string** from the Connect button. It starts with `postgresql://` and ends with `?sslmode=require`.
2. Use that string as `DATABASE_URL`. The site creates its tables on the first visit.

The free plan includes 1 GB of storage, which is far more than this site needs. The database sleeps after 5 minutes without traffic and wakes in under a second when someone visits. Data is never deleted for inactivity.

## Deploy on Render

1. Push this folder to a GitHub repo.
2. In Render, choose **New → Blueprint** and pick the repo. `render.yaml` creates the web service.
3. When asked, paste the Neon connection string as `DATABASE_URL` and enter Bianca's password as `ADMIN_PASSWORD`.
4. Open the site, have Bianca **sign up** with username `bianca` and that password, then share the link with the girls.

> On Render's free plan, the site sleeps after 15 minutes without visitors, and the first visit after that takes about 30 seconds to wake it. Nothing is lost: the picks live in Neon.

## Deploy on Vercel

1. Push this folder to GitHub, then choose **Add New → Project** in Vercel and import the repo. There's no framework and no build step.
2. Under **Storage**, add **Neon Postgres** (free). This sets `DATABASE_URL`/`POSTGRES_URL` for you. You can also paste your own Neon connection string as `DATABASE_URL`.
3. Add `SESSION_SECRET`, `ADMIN_USERNAME` and `ADMIN_PASSWORD` under Settings → Environment Variables, then redeploy.

## Run locally

```
npm install
npm run dev     # in-memory database; bride login: bianca / bride123
```
