# Habit Tracker

Track daily habits throughout the year. The dashboard opens to the current month in your local time zone. Use the arrows to browse months and **Today** to return.

## Using the tracker

1. Enter a username to open or create a profile. Anyone who knows the username can view and change that profile. Avoid storing sensitive information.
2. Choose **Manage habits** to create, edit or remove a habit.
3. Select a day to record a check-in. Select it again to undo it. You can fill in past dates and scroll horizontally on a small screen.

The activity chart shows the share of active habits completed each day. A streak counts consecutive days when you completed every applicable habit. Today stays open until midnight, and a streak can carry into January. Monthly rates exclude future dates and days before you added a habit, unless you recorded earlier check-ins.

## Local setup

Use Node.js 22.18 or later, npm and a separate Neon PostgreSQL database for development. The app uses Next.js, TypeScript, Tailwind CSS, Drizzle ORM and the Neon HTTP driver.

Set `DATABASE_URL` in your shell so both Next.js and the Drizzle CLI can read it. Keep credentials outside source control. Run migrations against the development database before starting the app.

```sh
npm ci
npm run db:migrate
npm run dev
```

Open [localhost:3000](http://localhost:3000).

## Tests and deployment

```sh
npm test
npm run build
npm start
```

The calendar tests run without a database. The production build and server require `DATABASE_URL`. Set it in the hosting environment and apply pending migrations before deploying. Existing profiles and progress use the same schema.

The health endpoint at `/api/health` returns HTTP 200 with `status` set to `ok` when the server responds. To point the scheduled GitHub Actions check at another deployment, set the repository variable `RENDER_HEALTH_URL` to the full HTTPS health endpoint.
