# 🎂 Happy 19th Birthday Sandhiyalakshana - Web App & Permanent Database

An interactive, dreamy birthday gift web application featuring ambient Web Audio synth chord progression, realistic toddler voice synthesis, custom canvas heart fireworks engine, glassmorphic 3D carousel cards, an interactive SVG cartoon cat mascot, and a **Permanent Database** for saving birthday wishes, love notes, and global love taps.

---

## ✨ Features & Architecture

- **Permanent Database Engine**: JSON/SQLite file DB (`birthday_db.json`) powered by Node.js Express server.
- **Birthday Wishes & Love Notes Vault**: Visitors can leave birthday messages that are saved permanently in the database.
- **Live Global Love Counter**: Persists all mascot clicks and firework taps globally across sessions.
- **Dreamy Web Audio Synthesizer**: Generates smooth floating chord arpeggios (Fmaj7, Cmaj7, Am9, G6) with delay feedback echoes.
- **Baby Voice Text-to-Speech**: Speech synthesis tuned for authentic toddler pitch & pacing.
- **Canvas Heart Fireworks Engine**: Physics particle system supporting exploding heart firework shapes.

---

## 🚀 How to Run Locally

1. Open your terminal in the project directory:
   ```bash
   cd "c:/Users/sabis/OneDrive/Desktop/birthday gift"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the permanent database server:
   ```bash
   npm start
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

---

## 🌐 Deploying to Production (Free Hosting Options)

### Option A: Render (Recommended for Full Backend + Database)
1. Push this project folder to a GitHub repository.
2. Sign up at [Render.com](https://render.com).
3. Click **New +** -> **Web Service**.
4. Connect your GitHub repository.
5. Set:
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
6. Click **Create Web Service**. Your app and permanent database will be live at `https://your-app.onrender.com`!

### Option B: Railway
1. Sign up at [Railway.app](https://railway.app).
2. Click **New Project** -> **Deploy from GitHub repo**.
3. Select your repository. Railway automatically detects `package.json` and `server.js` and deploys your site with persistent database storage.

### Option C: Vercel / Netlify / GitHub Pages (Static Hosting + Firebase Cloud DB)
If hosting statically on Vercel or Netlify:
1. Create a free project on [Firebase Console](https://console.firebase.google.com).
2. Add Firestore Database.
3. Replace the `/api/wishes` fetch calls in `app.js` with Firebase Firestore JS SDK methods (`addDoc`, `getDocs`).
