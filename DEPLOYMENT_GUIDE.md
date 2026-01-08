# 🚀 Deployment Guide for Tobiofweb3

## Project Overview
This is a responsive landing page for Tobiofweb3 with a working newsletter subscription endpoint. It uses Express.js for the backend and includes rate limiting for API protection.

## Prerequisites
- Node.js 14+ installed
- npm or yarn package manager
- A hosting platform (Heroku, Railway, Render, AWS EC2, DigitalOcean, etc.)

## Local Setup

### 1. Install Dependencies
```bash
npm install
```

This will install:
- **express** - Web framework
- **cors** - Cross-origin resource sharing
- **express-rate-limit** - API rate limiting
- **nodemailer** - Email notifications (optional)

### 2. Environment Configuration
Copy `.env.example` to `.env` and update values:
```bash
cp .env.example .env
```

Edit `.env` with your settings:
```
PORT=3000
NODE_ENV=development

# Optional: Email notifications
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password
OWNER_EMAIL=your-email@gmail.com
FROM_EMAIL=noreply@tobiofweb3.com
```

### 3. Run Locally
```bash
npm start
```

Visit `http://localhost:3000` to test the site.

### 4. Test Subscription
- Click "Sign up" button
- Enter a test email
- Check that `subscriptions.jsonl` is created with new entries
- Monitor the console for any errors

## Deployment Options

### Option 1: Heroku (Easiest)
1. Create a [Heroku](https://www.heroku.com/) account
2. Install Heroku CLI
3. Login: `heroku login`
4. Create app: `heroku create your-app-name`
5. Set environment variables:
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set SMTP_HOST=smtp.gmail.com
   # ... add other env vars
   ```
6. Deploy: `git push heroku main`
7. View logs: `heroku logs --tail`

**Note:** Heroku's free tier is retired. Consider Railway or Render for free alternatives.

### Option 2: Railway.app
1. Create account at [Railway.app](https://railway.app)
2. Connect your GitHub repository
3. Add environment variables in Railway dashboard
4. Deploy automatically on push
5. Get your deployment URL from Railway

### Option 3: Render
1. Create account at [Render.com](https://render.com)
2. Create new "Web Service"
3. Connect GitHub repository
4. Set build command: `npm install`
5. Set start command: `npm start`
6. Add environment variables
7. Deploy

### Option 4: AWS EC2
1. Launch an Ubuntu 22.04 instance
2. SSH into the instance
3. Install Node.js:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```
4. Clone your repository
5. Install dependencies: `npm install`
6. Use PM2 to manage the process:
   ```bash
   sudo npm install -g pm2
   pm2 start server.js --name "tobiofweb3"
   pm2 startup
   pm2 save
   ```
7. Set up Nginx as reverse proxy (optional)
8. Configure security groups to allow HTTP/HTTPS traffic

### Option 5: DigitalOcean App Platform
1. Create [DigitalOcean](https://www.digitalocean.com/) account
2. Create new "App" in App Platform
3. Connect GitHub repository
4. DigitalOcean detects `package.json` automatically
5. Configure environment variables
6. Deploy with automatic HTTPS

### Option 6: Vercel (For Static + Serverless)
1. Create account at [Vercel.com](https://vercel.com)
2. Import GitHub repository
3. Configure build settings:
   - Framework: **Other**
   - Build command: `npm install`
   - Start command: `npm start`
4. Set environment variables
5. Deploy

## Security Checklist

### ✅ Already Implemented
- Email validation with regex
- Rate limiting (5 requests per minute per IP)
- Request body size limits (1KB max)
- CORS protection
- Error handling and logging
- Secure headers

### ⚠️ Recommended for Production
- [ ] Use HTTPS/SSL certificates
- [ ] Enable proper CORS origins: `CORS_ORIGIN=https://yourdomain.com`
- [ ] Migrate `subscriptions.jsonl` to a database (MongoDB, PostgreSQL, etc.)
- [ ] Add CAPTCHA to subscription form (reCAPTCHA v3)
- [ ] Use environment variables for all secrets
- [ ] Set up log aggregation (Sentry, LogRocket, etc.)
- [ ] Regular backups of subscription data
- [ ] Monitor API usage and set alerts

## Email Setup (Optional)

### Gmail
1. Create app-specific password: [accounts.google.com/apppasswords](https://accounts.google.com/apppasswords)
2. In `.env` set:
   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   OWNER_EMAIL=your-email@gmail.com
   ```

### SendGrid
1. Get API key from SendGrid
2. In `.env` set:
   ```
   SMTP_HOST=smtp.sendgrid.net
   SMTP_PORT=587
   SMTP_USER=apikey
   SMTP_PASS=your-sendgrid-api-key
   ```

### Other Providers
Update `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASS` accordingly.

## File Structure
```
├── index.html              # Main landing page (fixed from webpage.html)
├── tobiofweb3.css         # Styling
├── script.js              # Frontend JavaScript
├── server.js              # Express server with API
├── package.json           # Dependencies & scripts
├── .env.example           # Environment template
├── .gitignore             # Git ignore rules
├── subscriptions.jsonl    # Generated: newsletter emails
├── assets/                # Images and resources
│   └── images/
│       ├── home/
│       ├── proof/
│       └── testimonials/
└── README.md              # Project info
```

## API Endpoints

### POST `/subscribe`
Subscribe to the newsletter.

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response Success (200):**
```json
{
  "ok": true,
  "message": "Successfully subscribed!",
  "email": "user@example.com"
}
```

**Response Error (400):**
```json
{
  "ok": false,
  "error": "Invalid email address"
}
```

### GET `/health`
Health check endpoint for monitoring.

**Response:**
```json
{
  "ok": true,
  "timestamp": "2026-01-08T12:00:00.000Z",
  "uptime": 3600.5
}
```

## Monitoring & Logs

### Local Development
```bash
npm start
```

Watch console for errors and subscription entries.

### Production (PM2)
```bash
pm2 logs tobiofweb3        # View logs
pm2 monit                  # Monitor CPU/memory
pm2 status                 # Check process status
```

### Heroku
```bash
heroku logs --tail
```

### Railway/Render
Use the web dashboard to view logs in real-time.

## Troubleshooting

### Port Already in Use
```bash
# Find process on port 3000
lsof -i :3000
# Kill process
kill -9 <PID>
```

### Dependencies Not Installing
```bash
rm package-lock.json
npm cache clean --force
npm install
```

### 404 on Subscription
Ensure `server.js` is running and serving the correct port. Check logs for errors.

### Email Not Sending
- Verify SMTP credentials in `.env`
- Check that the email address has app-specific password (Gmail)
- Look for SMTP errors in server logs
- Test with `curl`:
  ```bash
  curl -X POST http://localhost:3000/subscribe \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com"}'
  ```

## Performance Tips

1. **Enable Gzip Compression** (add to server.js if needed)
2. **Use CDN** for static assets (CloudFlare, AWS CloudFront)
3. **Optimize Images** in `assets/images/`
4. **Minimize CSS/JS** in production
5. **Use a Database** instead of `.jsonl` file for scaling

## Maintenance

### Regular Tasks
- Monitor subscription growth
- Review error logs weekly
- Update npm packages monthly: `npm update`
- Backup subscriptions data
- Test email notification delivery

### Scaling Options
- Switch from `.jsonl` to MongoDB/PostgreSQL
- Use Redis for caching
- Implement webhook notifications
- Add export functionality for subscription data

## Support

For issues with:
- **Express/Node.js**: Check [Express documentation](https://expressjs.com/)
- **Deployment**: Consult your platform's documentation
- **Email**: Review [Nodemailer docs](https://nodemailer.com/)

## License
MIT

---

**Last Updated:** January 8, 2026
