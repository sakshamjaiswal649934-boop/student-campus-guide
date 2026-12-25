require('dotenv').config();
const http = require('http');
const fs = require('fs');
const path = require('path');
const {
  initDatabase,
  getLocations,
  logChatQuery,
  registerUser,
  loginUser,
  handleGoogleLogin,
  getUserByToken,
  deleteSession,
  logUserActivity,
  getUserActivities,
  getTimetable,
  getCurrentClass,
  getStudySpaces,
  getCanteens,
  getEvents,
  getBusRoutes,
  getEmergencyContacts
} = require('./db');

const PORT = process.env.PORT || 5173;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

// Helper: extract bearer token
function getBearerToken(req) {
  const auth = req.headers['authorization'] || '';
  if (auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return null;
}

// Helper: get client IP
function getClientIp(req) {
  return req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
}

// Helper: parse JSON request body
function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch (err) {
        reject(err);
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;
  const ip = getClientIp(req);

  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // 1. Route: Register with Email/Password
  if (req.method === 'POST' && pathname === '/api/auth/register') {
    try {
      const payload = await parseJsonBody(req);
      if (!payload.email || !payload.password) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: 'Email and password are required.' }));
        return;
      }
      const result = await registerUser(payload);
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, ...result }));
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // 2. Route: Login with Email/Password
  if (req.method === 'POST' && pathname === '/api/auth/login') {
    try {
      const payload = await parseJsonBody(req);
      if (!payload.email || !payload.password) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: 'Email and password are required.' }));
        return;
      }
      const result = await loginUser(payload.email, payload.password, ip);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, ...result }));
    } catch (err) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // 3. Route: Google Sign-in / Sign-up
  if (req.method === 'POST' && pathname === '/api/auth/google') {
    try {
      const payload = await parseJsonBody(req);
      if (!payload.email) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: 'Google email is required.' }));
        return;
      }
      const result = await handleGoogleLogin(payload, ip);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, ...result }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // 4. Route: Get Current User Profile (Me)
  if (req.method === 'GET' && pathname === '/api/auth/me') {
    const token = getBearerToken(req);
    const user = await getUserByToken(token);
    if (!user) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: 'Not authenticated or session expired.' }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, user }));
    return;
  }

  // 5. Route: Logout
  if (req.method === 'POST' && pathname === '/api/auth/logout') {
    const token = getBearerToken(req);
    await deleteSession(token);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, message: 'Logged out successfully.' }));
    return;
  }

  // 6. Route: Get User Activity History
  if (req.method === 'GET' && pathname === '/api/auth/activities') {
    const token = getBearerToken(req);
    const user = await getUserByToken(token);
    if (!user) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: 'Authentication required.' }));
      return;
    }
    const activities = await getUserActivities(user.id);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, data: activities }));
    return;
  }

  // 7. Route: Log Client-side User Activity
  if (req.method === 'POST' && pathname === '/api/activity') {
    try {
      const payload = await parseJsonBody(req);
      const token = getBearerToken(req);
      const user = await getUserByToken(token);
      await logUserActivity(user ? user.id : null, payload.type || 'interaction', payload.details || {}, ip);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // 8. Route: Campus Locations (from Neon DB)
  if (req.method === 'GET' && pathname === '/api/locations') {
    try {
      const locations = await getLocations();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, count: locations.length, data: locations }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // 9. Route: Log AI Chat Query
  if (req.method === 'POST' && pathname === '/api/chat-log') {
    try {
      const payload = await parseJsonBody(req);
      const token = getBearerToken(req);
      const user = await getUserByToken(token);
      await logChatQuery(user ? user.id : null, payload.query, payload.matchedId);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // 10. Route: Academic Timetable & "Where am I supposed to be?"
  if (req.method === 'GET' && pathname === '/api/timetable') {
    try {
      const branch = parsedUrl.searchParams.get('branch') || 'CSE';
      const year = parseInt(parsedUrl.searchParams.get('year') || '2', 10);
      const day = parsedUrl.searchParams.get('day') || 'Monday';
      const schedule = await getTimetable(branch, year, day);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, branch, year, day, data: schedule }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  if (req.method === 'GET' && pathname === '/api/timetable/now') {
    try {
      const branch = parsedUrl.searchParams.get('branch') || 'CSE';
      const year = parseInt(parsedUrl.searchParams.get('year') || '2', 10);
      const currentStatus = await getCurrentClass(branch, year);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, branch, year, ...currentStatus }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // 11. Route: Empty Study Spaces Finder
  if (req.method === 'GET' && pathname === '/api/study-spaces') {
    try {
      const spaces = await getStudySpaces();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, count: spaces.length, data: spaces }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // 12. Route: Canteens, Crowd Meters & Menus
  if (req.method === 'GET' && pathname === '/api/canteens') {
    try {
      const canteens = await getCanteens();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, count: canteens.length, data: canteens }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // 13. Route: Campus Events & Hackathon Board
  if (req.method === 'GET' && pathname === '/api/events') {
    try {
      const events = await getEvents();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, count: events.length, data: events }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // 14. Route: Transport & Bus Routes
  if (req.method === 'GET' && pathname === '/api/transport') {
    try {
      const routes = await getBusRoutes();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, count: routes.length, data: routes }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // 15. Route: Emergency & Quick Contacts
  if (req.method === 'GET' && pathname === '/api/emergency') {
    try {
      const contacts = await getEmergencyContacts();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, count: contacts.length, data: contacts }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // 16. Route: Health Check
  if (req.method === 'GET' && pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'healthy',
      database: 'Neon PostgreSQL (Connected)',
      auth: 'Enabled (Email/Password & Google)',
      activity_tracking: 'Active',
      modules: [
        'locations',
        'timetables_where_am_i',
        'empty_study_spaces',
        'canteen_crowd_meters',
        'campus_events_hackathons',
        'bus_transport_routes',
        'emergency_quick_contacts'
      ],
      timestamp: new Date().toISOString()
    }));
    return;
  }

  // Static File Serving
  let reqPath = pathname === '/' ? '/index.html' : pathname;
  if (reqPath === '/login') reqPath = '/login.html';

  let filePath = path.join(__dirname, reqPath);
  let ext = path.extname(filePath).toLowerCase();

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      filePath = path.join(__dirname, 'index.html');
      ext = '.html';
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('500 - Internal Server Error');
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(data);
    });
  });
});

initDatabase().then(() => {
  server.listen(PORT, () => {
    console.log(`🚀 KL University Campus Guide running with Neon PostgreSQL at http://localhost:${PORT}`);
    console.log(`✨ All 6 new campus features live via REST APIs!`);
  });
});
