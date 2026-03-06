/**
 * Zoom Mosaic — Big Screen Grid Viewer
 *
 * Joins a regular Zoom meeting via the Meeting SDK (Component View)
 * and renders the gallery view fullscreen for a big screen display.
 *
 * Test user: jkgbafa@gmail.com
 */

import ZoomMtgEmbedded from '@zoom/meetingsdk/embedded';

// ── State ──
let client = null;

// ── DOM ──
const joinScreen = document.getElementById('join-screen');
const meetingScreen = document.getElementById('meeting-screen');
const meetingSDKElement = document.getElementById('meetingSDKElement');
const joinBtn = document.getElementById('join-btn');
const statusEl = document.getElementById('status');

// ── Event Listeners ──
joinBtn.addEventListener('click', joinMeeting);

// Enter key to join
document.querySelectorAll('#join-screen input').forEach((input) => {
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') joinMeeting();
  });
});

// Fullscreen button
document.getElementById('btn-fullscreen').addEventListener('click', toggleFullscreen);

// Leave button
document.getElementById('btn-leave').addEventListener('click', leaveMeeting);

// Keyboard shortcut: F for fullscreen
document.addEventListener('keydown', (e) => {
  if (e.key === 'f' || e.key === 'F') {
    toggleFullscreen();
  }
});

// ── Join Meeting ──
async function joinMeeting() {
  const meetingNumber = document.getElementById('meeting-number').value.replace(/\s+/g, '');
  const password = document.getElementById('meeting-password').value;
  const userName = document.getElementById('user-name').value || 'Big Screen';
  const userEmail = document.getElementById('user-email').value || '';

  if (!meetingNumber) {
    showStatus('Enter a meeting number', 'error');
    return;
  }

  joinBtn.disabled = true;
  showStatus('Requesting signature...', 'info');

  try {
    // 1. Get Meeting SDK signature from our API server
    const res = await fetch('/api/signature', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ meetingNumber, role: 0 }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to get signature');
    }

    const { signature, sdkKey } = await res.json();

    showStatus('Initializing Zoom SDK...', 'info');

    // 2. Create the embedded client
    client = ZoomMtgEmbedded.createClient();

    await client.init({
      zoomAppRoot: meetingSDKElement,
      language: 'en-US',
      patchJsMedia: true,
      leaveOnPageUnload: true,
      customize: {
        video: {
          isResizable: false,
          viewSizes: {
            default: {
              width: window.innerWidth,
              height: window.innerHeight,
            },
          },
        },
        meetingInfo: ['topic', 'host', 'participant'],
      },
    });

    showStatus('Joining meeting...', 'info');

    // 3. Join the meeting
    await client.join({
      sdkKey,
      signature,
      meetingNumber: parseInt(meetingNumber),
      password,
      userName,
      userEmail,
    });

    showStatus('Connected!', 'success');

    // 4. Switch to meeting view
    setTimeout(() => {
      joinScreen.style.display = 'none';
      meetingScreen.style.display = 'block';
      handleResize();
    }, 1000);

    // 5. Listen for resize
    window.addEventListener('resize', handleResize);

  } catch (err) {
    console.error('Join failed:', err);
    showStatus(`Failed: ${err.message}`, 'error');
    joinBtn.disabled = false;
  }
}

// ── Resize the SDK container to fill the screen ──
function handleResize() {
  if (!meetingSDKElement) return;
  meetingSDKElement.style.width = window.innerWidth + 'px';
  meetingSDKElement.style.height = window.innerHeight + 'px';
}

// ── Fullscreen ──
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch((err) => {
      console.warn('Fullscreen failed:', err);
    });
  } else {
    document.exitFullscreen();
  }
}

// ── Leave Meeting ──
async function leaveMeeting() {
  try {
    if (client) {
      await client.leave();
    }
  } catch (err) {
    console.warn('Leave error:', err);
  }

  meetingScreen.style.display = 'none';
  joinScreen.style.display = 'flex';
  joinBtn.disabled = false;
  showStatus('', 'info');
  client = null;
}

// ── Status Messages ──
function showStatus(msg, type = 'info') {
  statusEl.textContent = msg;
  statusEl.className = `status-msg ${type}`;
  statusEl.style.display = msg ? 'block' : 'none';
}
