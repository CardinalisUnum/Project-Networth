# NetWorth — Local Development Setup Guide

This guide walks you through converting NetWorth from design prototypes to a real, running website in Visual Studio Code.

## What You Have

- **NetWorth Mobile.html** — iPhone prototype (design reference)
- **NetWorth Desktop.html** — Desktop webapp (design reference)
- **Shared assets** — CSS, JSX components, mock data, icons

## Step 1: Set Up VSCode + Node.js

### 1a. Install VSCode
Download and install [Visual Studio Code](https://code.visualstudio.com/) if you don't have it.

### 1b. Install Node.js
Download and install [Node.js LTS](https://nodejs.org/) (includes npm, the package manager).

Verify in your terminal:
```bash
node --version    # should be v18+ or v20+
npm --version     # should be v9+
```

### 1c. Install VSCode Extensions (Optional but Recommended)
Open VSCode, go to **Extensions** (Cmd+Shift+X / Ctrl+Shift+X), and install:
- **ES7+ React/Redux/React-Native snippets** (dsznajder)
- **Prettier - Code formatter** (esbenp.prettier-vscode)
- **Thunder Client** or **REST Client** (for API testing later)

---

## Step 2: Create a Real Project Structure

### 2a. Create a New Folder
```bash
mkdir networth-web
cd networth-web
```

### 2b. Initialize npm + Git
```bash
npm init -y
git init
```

This creates `package.json` (your project manifest) and `.git/` (version control).

### 2c. Create Folders
```bash
mkdir -p src public/assets
```

You'll have:
```
networth-web/
├── src/              # React components
├── public/           # static files (HTML, images, favicons)
├── package.json
└── .git/
```

---

## Step 3: Install Dependencies

Add the libraries NetWorth needs:

```bash
npm install react react-dom
npm install --save-dev vite @vitejs/plugin-react
npm install axios                    # for API calls later
npm install zustand                  # for state management
```

### What These Do:
- **react** / **react-dom** — UI framework
- **vite** — ultra-fast dev server + bundler
- **axios** — HTTP client (for talking to a backend)
- **zustand** — lightweight state manager (better than passing props through 5 levels)

---

## Step 4: Create Vite Config

Create `vite.config.js`:

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,  // auto-open browser on npm run dev
  },
});
```

---

## Step 5: Create Entry Point

Create `index.html` in the **project root** (NOT in public/):

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NetWorth</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=DM+Serif+Display&family=DM+Sans:opsz,wght@9..40,400..700&display=swap" rel="stylesheet" />
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>
</html>
```

---

## Step 6: Create React Entry Point

Create `src/main.jsx`:

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

---

## Step 7: Migrate Your Styles

Copy the CSS from your prototypes and organize:

**src/index.css** — Global styles (merge nw-styles.css + nw-web.css):
- All color tokens
- Typography
- Base component styles
- Layout helpers

**src/components/Button.css**, **src/components/Card.css**, etc. — Per-component styles

Or better: use **CSS-in-JS** (emotion/styled-components) or **Tailwind CSS** for easier theming.

---

## Step 8: Create Component Files

Move your React components into separate `.jsx` files:

```
src/
├── components/
│   ├── Sidebar.jsx
│   ├── TopBar.jsx
│   ├── Dashboard.jsx
│   ├── Network.jsx
│   ├── Events.jsx
│   ├── ContactDrawer.jsx
│   ├── ScanModal.jsx
│   └── PreGameModal.jsx
├── hooks/
│   └── useTweaks.js        # state hook for theme tweaks
├── data/
│   └── contacts.js         # mock data (or fetch from API)
├── App.jsx                 # root component + routing
├── App.css
└── main.jsx
```

Example **src/components/Sidebar.jsx**:
```jsx
import React from 'react';
import '../styles/Sidebar.css';

export default function Sidebar({ route, go, onAdd }) {
  return (
    <aside className="nw-side">
      {/* your sidebar JSX */}
    </aside>
  );
}
```

---

## Step 9: Add Routing (React Router)

```bash
npm install react-router-dom
```

Create **src/App.jsx**:

```jsx
import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './pages/Dashboard';
import Network from './pages/Network';
import Events from './pages/Events';
import './App.css';

export default function App() {
  const [route, setRoute] = useState('dashboard');
  const [drawer, setDrawer] = useState(null);
  const [scan, setScan] = useState(false);

  return (
    <BrowserRouter>
      <div className="nw-web">
        <Sidebar route={route} go={setRoute} onAdd={() => setScan(true)} />
        <div className="nw-main">
          <TopBar />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/network" element={<Network />} />
            <Route path="/events" element={<Events />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}
```

---

## Step 10: Move to Real Data

Replace `nw-data.js` mock data with API calls.

Create **src/api/contacts.js**:

```javascript
import axios from 'axios';

const API_BASE = 'http://localhost:3000/api';  // your backend URL

export const fetchContacts = async () => {
  const res = await axios.get(`${API_BASE}/contacts`);
  return res.data;
};

export const addContact = async (contact) => {
  const res = await axios.post(`${API_BASE}/contacts`, contact);
  return res.data;
};

export const updateContact = async (id, updates) => {
  const res = await axios.patch(`${API_BASE}/contacts/${id}`, updates);
  return res.data;
};
```

In your components, use React hooks to fetch:

```jsx
import { useEffect, useState } from 'react';
import { fetchContacts } from '../api/contacts';

export default function Network() {
  const [contacts, setContacts] = useState([]);

  useEffect(() => {
    fetchContacts().then(setContacts);
  }, []);

  return (
    <div>
      {contacts.map(c => <ContactRow key={c.id} contact={c} />)}
    </div>
  );
}
```

---

## Step 11: Build a Backend (Node.js + Express)

Create a sibling folder for your API:

```bash
cd ..
mkdir networth-api
cd networth-api
npm init -y
npm install express cors dotenv sqlite3  # or use PostgreSQL, MongoDB, etc.
```

Create **server.js**:

```javascript
import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// Mock data (replace with real DB)
let contacts = [
  { id: 'sarah', name: 'Sarah Chen', role: 'Senior UX', company: 'Stripe', priority: 'vip', field: 'Design' },
  // ... more contacts
];

// Routes
app.get('/api/contacts', (req, res) => res.json(contacts));
app.post('/api/contacts', (req, res) => {
  const newContact = { id: Date.now(), ...req.body };
  contacts.push(newContact);
  res.json(newContact);
});

app.listen(3000, () => console.log('API running on :3000'));
```

Run it:
```bash
node server.js
```

---

## Step 12: Start the Dev Server

Back in your `networth-web/` folder:

```bash
npm run dev
```

Vite will open http://localhost:5173 automatically. Edit files → instant hot reload.

---

## Step 13: Build for Production

When ready to deploy:

```bash
npm run build
```

This creates a `dist/` folder with optimized, minified HTML/CSS/JS ready for hosting.

Deploy to:
- **Vercel** (easiest for React): `npm install -g vercel` → `vercel` → follow prompts
- **Netlify**: drag `dist/` folder into netlify.com
- **AWS S3 + CloudFront**, **GitHub Pages**, **your own server**, etc.

---

## Step 14: Environment Variables

Create `.env`:

```
VITE_API_BASE=http://localhost:3000/api
VITE_APP_NAME=NetWorth
```

Access in code:
```javascript
const apiUrl = import.meta.env.VITE_API_BASE;
```

For production, set these in your hosting platform (Vercel, Netlify, etc.).

---

## Quick Reference: Common Commands

```bash
npm install <package>           # add a package
npm install -D <package>        # add dev-only package
npm run dev                      # start dev server (hot reload)
npm run build                    # production build
npm run preview                  # preview production build locally
npm test                         # run tests (after adding Jest/Vitest)
git add .                        # stage changes
git commit -m "message"          # commit with message
```

---

## Next Steps

1. **Database**: Choose PostgreSQL, MongoDB, Firebase, or Supabase
2. **Auth**: Add login/signup (Firebase Auth, Auth0, or custom JWT)
3. **Deployment**: Deploy frontend to Vercel, backend to Render or Railway
4. **Styling**: Switch to Tailwind CSS for faster iteration
5. **Testing**: Add Jest + React Testing Library
6. **CI/CD**: GitHub Actions to auto-deploy on push

---

## Questions?

If you get stuck, check:
- **Vite docs**: https://vitejs.dev/
- **React docs**: https://react.dev/
- **React Router**: https://reactrouter.com/
- **Express**: https://expressjs.com/

Good luck! 🚀
