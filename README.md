# Zoom Mosaic — Big Screen Grid Viewer

A web app that joins a **regular Zoom meeting** and displays the gallery view fullscreen on a big screen. People join the meeting normally with the Zoom app — this app runs separately on the display machine as a viewer participant.

---

## Complete Setup Guide (Start to Finish)

### STEP 1: Create a Zoom Account (if you don't have one)

1. Go to [zoom.us/signup](https://zoom.us/signup)
2. Sign up with `jkgbafa@gmail.com` (or your existing account)
3. Verify your email

### STEP 2: Create a Meeting SDK App on the Zoom Marketplace

1. Go to **[marketplace.zoom.us](https://marketplace.zoom.us/)**
2. Click **Sign In** (top right) — log in with your Zoom account
3. Click **"Develop"** in the top nav → **"Build App"**
4. You'll see a list of app types. Find **"Meeting SDK"** and click **"Create"**
5. Enter an app name: `Mosaic Viewer`
6. Click **"Create"**
7. You're now on the app's settings page. You'll see two values:
   - **Client ID** — this is your `ZOOM_SDK_KEY`
   - **Client Secret** — this is your `ZOOM_SDK_SECRET`
8. **Copy both of these values.** You'll need them in Step 4.
9. Under the **"Scopes"** tab, make sure these are enabled (they usually are by default):
   - `meeting:read`
   - `meeting:write`
10. Click **"Activate"** (or it may already be active)

### STEP 3: Install Node.js (if not installed)

1. Go to [nodejs.org](https://nodejs.org/)
2. Download the **LTS** version (20.x or newer)
3. Install it
4. Verify it works — open Terminal and run:
   ```bash
   node --version   # should show v20.x.x or higher
   npm --version    # should show 10.x.x or higher
   ```

### STEP 4: Clone and Configure the Project

```bash
# Clone the repo
git clone https://github.com/jkgbafa/Zoom-Mosiac-Screen.git
cd Zoom-Mosiac-Screen

# Install dependencies
npm install

# Edit the .env file with your Zoom credentials
```

Open `.env` in a text editor and replace the placeholder values:

```env
ZOOM_SDK_KEY=paste_your_client_id_here
ZOOM_SDK_SECRET=paste_your_client_secret_here
PORT=3001
```

**Important:** These are the Client ID and Client Secret from Step 2.

### STEP 5: Start the App

```bash
npm run dev
```

This starts two things:
- **API server** on `http://localhost:3001` (generates Zoom signatures)
- **Frontend** on `http://localhost:5173` (the app you'll open in Chrome)

You'll see output like:
```
[api]  Zoom Mosaic — API Server
[api]  Local:  http://localhost:3001
[api]  SDK:    Configured
[app]  VITE v5.x.x  ready in 500ms
[app]  Local:  http://localhost:5173/
```

### STEP 6: Create a Zoom Meeting (for testing)

1. Go to [zoom.us](https://zoom.us) and sign in
2. Click **"Schedule a Meeting"** (or start an instant meeting)
3. Note the **Meeting Number** (e.g., `123 456 7890`)
4. Note the **Passcode** (e.g., `abc123`)
5. **Join this meeting yourself** from your laptop/phone using the Zoom app

### STEP 7: Join from the Big Screen

1. On the big screen machine, open Chrome
2. Go to **`http://localhost:5173`**
3. Enter:
   - **Meeting Number**: the number from Step 6
   - **Meeting Passcode**: the passcode from Step 6
   - **Display Name**: `Big Screen` (or whatever you want others to see)
   - **Email**: `jkgbafa@gmail.com` (pre-filled)
4. Click **"Join Meeting"**
5. The app will join the meeting as a separate participant
6. You'll see the Zoom gallery view inside the browser

### STEP 8: Go Fullscreen

- Press **F** on the keyboard, or click the **Fullscreen** button (bottom-right, appears on hover)
- The Zoom gallery view will fill the entire screen
- The gallery automatically shows as many participants as can fit

### STEP 9: Switch to Gallery View (if not already)

- Once in the meeting, look for the **"View"** button in the Zoom SDK toolbar
- Select **"Gallery View"** to see the participant grid
- On a large display, Zoom can show up to **49 participants per page** (7x7)
- Use the arrow buttons to page through all 148 participants

---

## How It Works

```
Your Laptop                    Big Screen Machine
┌──────────────┐               ┌──────────────────────────┐
│ Zoom App     │               │ Chrome Browser           │
│ (you as host)│  same Zoom    │ ┌──────────────────────┐ │
│              │◄── meeting ──►│ │  Zoom Meeting SDK    │ │
│ jkgbafa@     │               │ │  (gallery view)      │ │
│ gmail.com    │               │ │  joins as "Big Screen"│ │
└──────────────┘               │ └──────────────────────┘ │
                               └──────────────────────────┘

Both are separate participants in the same Zoom meeting.
The big screen viewer doesn't need a Zoom login.
```

---

## For Production / Event Day

```bash
# Build for production (creates optimized dist/ folder)
npm run build

# Start production server
npm start
# → App available at http://localhost:3001
```

For the event machine, just open `http://localhost:3001` in Chrome.

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `F` | Toggle fullscreen |
| `Esc` | Exit fullscreen |

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "SDK credentials not configured" | Check `.env` has the right `ZOOM_SDK_KEY` and `ZOOM_SDK_SECRET` |
| "Meeting not found" or "Invalid meeting number" | Double-check the meeting number — remove any spaces |
| "Invalid signature" | Make sure your Client Secret in `.env` matches the one in the Zoom Marketplace |
| SDK loads but video is small/floating | The CSS overrides may need adjusting — try refreshing after entering fullscreen |
| "Waiting for host" message | The meeting host needs to start/join the meeting first |
| Gallery view only shows 25 people | Use a higher resolution display — Zoom shows up to 49 on larger screens |
| Can't see 148 at once | Zoom SDK gallery view pages through participants (25-49 per page). Use the page arrows. |

---

## Architecture

- **Express server** (`server.js`) — Generates Meeting SDK signatures using your credentials
- **Vite** — Dev server with hot reload, builds the frontend
- **@zoom/meetingsdk** — Official Zoom Meeting SDK for Web (Component View)
- **Component View** — The SDK renders the meeting UI inside your page (gallery, toolbar, etc.)

---

## Gallery View Limits

The Zoom Meeting SDK gallery view shows:
- **25 participants** per page (default)
- **Up to 49 participants** per page on high-resolution displays (4K)
- For 148 participants at 49/page = **3 pages** to cycle through

This is a Zoom platform limitation — all Zoom clients (desktop app, web, SDK) have the same gallery page size.
