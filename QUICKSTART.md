# Quick Start Guide for Windows

## Prerequisites
- Node.js 14+ installed from https://nodejs.org/
- PowerShell (included with Windows)

## Setup & Run

### Step 1: Install Dependencies
```powershell
npm install
```

### Step 2: Create Environment File
```powershell
Copy-Item .env.example .env
```

### Step 3: Start Development Server
```powershell
npm start
```

### Step 4: Test the Site
Open your browser and visit: **http://localhost:3000**

### Step 5: Test Newsletter Subscription
1. Scroll to the newsletter signup section
2. Enter a test email: `test@example.com`
3. Click "Sign up"
4. Check the console - should see success message
5. Open `subscriptions.jsonl` file to verify entry was saved

## Troubleshooting

### Node.js not found
```powershell
# Verify Node.js installation
node --version
npm --version

# If not found, install from: https://nodejs.org/
```

### Port 3000 already in use
```powershell
# Find process using port 3000
Get-NetTCPConnection -LocalPort 3000

# Kill it (replace with actual PID)
Stop-Process -Id <PID> -Force
```

### Clear npm cache
```powershell
npm cache clean --force
rm package-lock.json
npm install
```

## Deployment

See **DEPLOYMENT_GUIDE.md** for complete deployment instructions to:
- Heroku
- Railway.app
- Render.com
- AWS EC2
- DigitalOcean
- Vercel

---

Ready to deploy? Follow DEPLOYMENT_GUIDE.md for your chosen platform!
