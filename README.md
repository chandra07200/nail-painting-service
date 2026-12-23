# Glow Nails - In-Person Nail Painting Service

A complete web-based booking app for an in-person nail painting service. Built with Node.js, Express, and SQLite.

## Features

- **Customer-facing booking page**: Browse services, select date/time, enter contact details, and book appointments.
- **Admin dashboard**: View all appointments, update status (Pending / Confirmed / Completed / Cancelled), search, filter, and delete.
- **SQLite database**: Zero-config, file-based database (no separate DB server needed).
- **Responsive design**: Works on desktop and mobile.

## Project Structure

```
nail-painting-service/
├── package.json
├── server.js          # Express backend + SQLite
├── appointments.db    # Auto-created SQLite database
├── public/
│   ├── index.html     # Frontend UI
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
└── README.md
```

## Run Locally

1. Open a terminal in the project folder:
   ```powershell
   cd c:\projects\nail-painting-service
   ```

2. Install dependencies:
   ```powershell
   npm install
   ```

3. Start the server:
   ```powershell
   npm start
   ```

4. Open your browser to: `http://localhost:3000`

## Deploy to Render (Free)

1. Push this folder to a GitHub repository.
2. Go to [Render](https://render.com) and create a new **Web Service**.
3. Connect your GitHub repo.
4. Use these settings:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Render will set the `PORT` environment variable automatically.
6. Your app will be live at a URL like `https://your-app.onrender.com`.

## Deploy to Railway

1. Push to GitHub.
2. Go to [Railway](https://railway.app) and deploy from your repo.
3. Add the repository and deploy — Railway auto-detects the `start` script.

## Deploy to Any Node.js Host

This app works on any platform that supports Node.js (Heroku, Fly.io, DigitalOcean App Platform, etc.). Just set the start command to `npm start`.

## Admin Access

The admin dashboard is on the same page — scroll to the **"Admin Dashboard"** section at the bottom of the site. There is no separate login; treat the admin section as staff-only and share the URL only with your team.