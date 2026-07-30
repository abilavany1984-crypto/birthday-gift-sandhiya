const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME)
    ? path.join('/tmp', 'birthday_db.json')
    : path.join(__dirname, 'birthday_db.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// ----------------------------------------------------------------------
// Permanent Database Management (JSON DB Engine)
// ----------------------------------------------------------------------
function getInitialData() {
    return {
        loveCounter: 19,
        wishes: [
            {
                id: 'wish-1',
                name: 'Abisheck',
                message: 'Happy 19th Birthday Sandhiya! May your year be filled with endless smiles, warmth, and laughter. You mean the world to me!',
                emoji: '💖',
                date: new Date('2026-08-09T00:00:00Z').toISOString()
            },
            {
                id: 'wish-2',
                name: 'With All My Heart',
                message: 'To the brightest star in my universe — Happy 19th Birthday Sandhiyalakshana! ✨',
                emoji: '🎂',
                date: new Date('2026-08-09T00:05:00Z').toISOString()
            }
        ]
    };
}

function loadDB() {
    try {
        if (!fs.existsSync(DB_FILE)) {
            const rootDbFile = path.join(__dirname, 'birthday_db.json');
            if (fs.existsSync(rootDbFile) && DB_FILE !== rootDbFile) {
                try {
                    const initialContent = fs.readFileSync(rootDbFile, 'utf8');
                    fs.writeFileSync(DB_FILE, initialContent, 'utf8');
                    return JSON.parse(initialContent);
                } catch (e) {
                    console.warn('Could not copy initial root DB to /tmp:', e);
                }
            }
            const initial = getInitialData();
            saveDB(initial);
            return initial;
        }
        const raw = fs.readFileSync(DB_FILE, 'utf8');
        return JSON.parse(raw);
    } catch (err) {
        console.error('Error reading DB file, resetting to default:', err);
        return getInitialData();
    }
}

function saveDB(data) {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    } catch (err) {
        console.error('Error writing DB file:', err);
    }
}

// ----------------------------------------------------------------------
// API Endpoints
// ----------------------------------------------------------------------

// GET /api/wishes - Fetch all permanent wishes
app.get('/api/wishes', (req, res) => {
    const db = loadDB();
    res.json({ success: true, wishes: db.wishes || [] });
});

// POST /api/wishes - Save a new permanent wish
app.post('/api/wishes', (req, res) => {
    const { name, message, emoji } = req.body;
    
    if (!name || !message) {
        return res.status(400).json({ success: false, error: 'Name and message are required.' });
    }

    const db = loadDB();
    const newWish = {
        id: 'wish-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
        name: name.trim(),
        message: message.trim(),
        emoji: emoji || '❤️',
        date: new Date().toISOString()
    };

    db.wishes = db.wishes || [];
    db.wishes.unshift(newWish);
    saveDB(db);

    res.status(201).json({ success: true, wish: newWish });
});

// GET /api/counter - Fetch global love counter
app.get('/api/counter', (req, res) => {
    const db = loadDB();
    res.json({ success: true, count: db.loveCounter || 0 });
});

// POST /api/counter/increment - Increment global love tap counter
app.post('/api/counter/increment', (req, res) => {
    const db = loadDB();
    db.loveCounter = (db.loveCounter || 0) + 1;
    saveDB(db);

    res.json({ success: true, count: db.loveCounter });
});

// Serve index.html for all other routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

function getLocalIP() {
    try {
        const interfaces = os.networkInterfaces();
        for (const name of Object.keys(interfaces)) {
            for (const iface of interfaces[name]) {
                if (iface.family === 'IPv4' && !iface.internal) {
                    return iface.address;
                }
            }
        }
    } catch (e) {}
    return '127.0.0.1';
}

// Start Server with dynamic port fallback
function startServer(portToUse) {
    const server = app.listen(portToUse, () => {
        loadDB();
        const localIp = getLocalIP();
        console.log(`====================================================`);
        console.log(` 🎂 Sandhiya Birthday Gift Server is LIVE!`);
        console.log(` 💻 On Laptop:        http://localhost:${portToUse}`);
        console.log(` 📱 On Phone (Wi-Fi): http://${localIp}:${portToUse}`);
        console.log(`====================================================`);
    });

    server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.warn(`[Port ${portToUse} is in use] Trying fallback port ${portToUse + 1}...`);
            startServer(portToUse + 1);
        } else {
            console.error('Server error:', err);
        }
    });
}

if (require.main === module) {
    startServer(PORT);
}

module.exports = app;


