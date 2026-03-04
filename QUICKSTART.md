# 🚀 Quick Start Guide

Get the Real Estate AI Chat Agent running in **5 minutes**.

---

## Prerequisites

- **Node.js 16+** ([Download](https://nodejs.org))
- **OpenAI API Key** ([Get for free](https://platform.openai.com/account/api-keys))
- **VS Code** (recommended)

---

## Step 1: Navigate to Project

```bash
cd "c:\Users\Shahab Computers\Music\chat afent"
```

---

## Step 2: Install Dependencies

```bash
npm install
```

**Takes ~1-2 minutes** - installs Express, OpenAI, etc.

---

## Step 3: Create `.env` File

Copy the template:
```bash
copy .env.example .env
```

Edit `.env` with your OpenAI API key:

```env
OPENAI_API_KEY=sk-your-actual-key-here
DEFAULT_AGENCY_NAME=Your Real Estate Agency
AGENT_NAME=Sarah Chen
```

**Get your free API key:** https://platform.openai.com/account/api-keys

---

## Step 4: Start Server

```bash
npm start
```

You should see:
```
╔════════════════════════════════════════════════╗
║   REAL ESTATE AI CHAT AGENT - SERVER RUNNING   ║
║          Port: 3000                            ║
║          Environment: development              ║
╚════════════════════════════════════════════════╝
```

---

## Step 5: Test the Widget

Open in your browser:
```
http://localhost:3000
```

You'll see:
- ✅ Demo page with agency branding
- ✅ Chat widget in bottom-right corner
- ✅ Click to start talking to the AI

---

## 🎉 You're Live!

**Click the chat button and try:**
- "I'm looking to buy a house"
- "What's your budget?"
- "Can I schedule a tour?"

The AI will handle the entire sales funnel.

---

## Next Steps

### Option A: Customize for Your Agency
Edit `.env`:
```env
DEFAULT_AGENCY_NAME=Your Business Name
AGENT_NAME=Your Agent Name
```

Restart: `npm start`

### Option B: Deploy to Cloud
Follow [DEPLOYMENT.md](DEPLOYMENT.md) for:
- Heroku ($7/month)
- DigitalOcean ($6/month)
- AWS ($10/month)

### Option C: Embed on Your Website
Get the embed code:
```html
<script src="http://localhost:3000/widget.js" data-agency-id="agency_001"></script>
```

Add to any HTML page. Widget loads automatically.

---

## Common Commands

```bash
# Start server
npm start

# Start with auto-reload (development)
npm run dev

# Stop server
Ctrl + C

# Test API
curl http://localhost:3000/api/chat/init

# View logs
npm start 2>&1 | less
```

---

## Troubleshooting

**"npm install fails"**
```bash
# Clear cache and try again
npm cache clean --force
npm install
```

**"OPENAI_API_KEY not found"**
- Make sure `.env` file exists
- Make sure you added your actual API key
- NEVER commit `.env` to Git

**"Port 3000 already in use"**
```bash
# Change port in .env
PORT=3001

# Or kill process using port 3000
npx kill-port 3000
```

**"Chat not responding"**
- Check OpenAI API key is valid
- Check internet connection
- Check server logs for errors

---

## API Endpoints (For Testing)

### Test in Terminal

```bash
# Initialize chat
curl -X POST http://localhost:3000/api/chat/init \
  -H "Content-Type: application/json" \
  -d '{"agencyId":"agency_001"}'

# Send message
curl -X POST http://localhost:3000/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{"message":"Hi there","sessionId":"YOUR_SESSION_ID","agencyId":"agency_001"}'
```

---

## What's Happening Behind the Scenes?

```
You type in chat
    ↓
Widget sends to API (/api/chat/message)
    ↓
Server processes with OpenAI
    ↓
AI responds based on system prompt
    ↓
Response sent back to widget
    ↓
You see AI response in chat
```

**Every message is analyzed for:**
- Intent (buyer/seller/investor/etc.)
- Lead info (name, email, phone)
- Booking requests
- Property interests

---

## File Structure Explained

```
chat afent/
├── src/
│   ├── server.js          ← Main server (handles routes)
│   ├── services/aiService.js  ← Talks to OpenAI
│   └── routes/
│       ├── chat.js        ← /api/chat endpoints
│       ├── leads.js       ← /api/leads endpoints
│       └── bookings.js    ← /api/bookings endpoints
├── public/
│   ├── widget.js          ← Chat widget (copy to your website)
│   └── index.html         ← Demo page
└── .env                   ← Your secrets (DON'T COMMIT)
```

---

## Congrats! 🎉

You now have a **production-ready AI chat agent**.

**Next:**
- [ ] Customize branding
- [ ] Test with your properties
- [ ] Deploy to cloud
- [ ] Embed on live website
- [ ] Monitor leads coming in
- [ ] Sell to other agencies

---

**Questions?** Check [README.md](README.md) for full documentation.

**Ready to deploy?** Go to [DEPLOYMENT.md](DEPLOYMENT.md).

---

Happy selling! 🏠
