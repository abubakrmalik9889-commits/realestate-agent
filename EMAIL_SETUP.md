# 📧 EMAIL ALERTS - SETUP GUIDE (5 minutes)

Your system is **READY** to send admin alerts via email!

---

## ✅ What's Installed

Email service has been integrated into your system. Now you just need to:
1. Get Gmail app password (3 minutes)
2. Update `.env` file (1 minute)
3. Test it! (1 minute)

---

## Step 1: Get Gmail App Password

### 1.1 Go to Google Account
Open browser and go to: **https://myaccount.google.com/**

### 1.2 Enable 2-Step Verification (if not done)
1. Left menu → **Security**
2. Scroll down to **2-Step Verification**
3. If not enabled, click **Enable 2-Step Verification**
4. Follow steps with your phone

### 1.3 Create App Password
1. Go to: **https://myaccount.google.com/apppasswords**
2. You should see a dropdown menu
3. Select:
   - **Mail** (dropdown)
   - **Windows Computer** (dropdown)
4. Click **Generate**
5. You'll see a **16-character password**
6. **COPY THIS PASSWORD** ← (You'll need it next)

**Example output:**
```
gkml jqwc fjop rewf
```

---

## Step 2: Update .env File

### 2.1 Open .env file
File location: `c:\Users\Shahab Computers\Music\chat afent\.env`

### 2.2 Find Email Section
Look for:
```env
# Email Configuration (Gmail SMTP) - FREE
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
ADMIN_EMAIL=your-email@gmail.com
```

### 2.3 Update with YOUR information

**Replace:**
- `your-email@gmail.com` → Your ACTUAL Gmail (e.g., `myname@gmail.com`)
- `your-16-char-app-password` → The password from Step 1.3 (remove spaces)

**Example:**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=john.smith@gmail.com
SMTP_PASS=gkmlqwcfjoprawef
ADMIN_EMAIL=john.smith@gmail.com
```

### 2.4 Save the file
Press `Ctrl+S` to save

---

## Step 3: Restart Server

### 3.1 Stop current server
```powershell
Stop-Process -Name node -Force -ErrorAction SilentlyContinue
```

### 3.2 Start fresh
```powershell
npm start
```

**Server should start** with no errors.

---

## Step 4: Test Email Alerts

### 4.1 Submit a Test Lead
Go to: **http://localhost:3000**

1. Click blue **chat button** (bottom-right)
2. Type: "I want to buy a house"
3. Wait for green **lead form** to appear
4. Fill in:
   - Name: `Test User`
   - Email: `test@email.com`
   - Phone: `+1234567890`
5. Click **Submit**

### 4.2 Check Your Email

**You should receive 2 emails:**

1. **Admin Alert Email** (to your admin email)
   - Shows: Name, Email, Phone, Intent Type
   - Subject: 🔔 NEW LEAD ALERT - Test User
   - ⏱️ Arrives in ~5-10 seconds

2. **Customer Confirmation Email** (to test@email.com)
   - Shows: Welcome message, next steps
   - Subject: Thank you for your inquiry - Real Estate Agency
   - ⏱️ Arrives in ~5-10 seconds

### 4.3 If Email Didn't Arrive

**Check:**
1. Is `.env` properly saved?
2. Check **Spam/Promotions tab** (sometimes emails go there)
3. Check **server logs** in terminal for errors

---

## Full Test Checklist

```
[ ] Gmail account ready
[ ] 2-Step Verification enabled
[ ] App password generated (16 chars)
[ ] .env file updated with:
    - SMTP_USER: your gmail
    - SMTP_PASS: app password
    - ADMIN_EMAIL: your gmail
[ ] Server restarted (npm start)
[ ] Test lead submitted
[ ] Admin alert email received
[ ] Customer confirmation email received
```

---

## Email Features

When a lead is submitted, the admin receives:

### Admin Alert Email
✅ Beautiful formatted HTML email
✅ Lead name, email, phone clickable
✅ Intent type (Buyer/Seller/Investor)
✅ Timestamp of submission
✅ Call-to-action button

### Customer Confirmation Email
✅ Professional welcome message
✅ What happens next (timeline)
✅ Call to action for questions
✅ Agency branding

---

## Troubleshooting

### ❌ "App Passwords option not showing"
**Solution:**
- Make sure 2-Step Verification is enabled
- Wait a few minutes for system to update
- Try in incognito/private mode

### ❌ "Gmail says password is wrong"
**Solution:**
- Copy password WITHOUT SPACES
- Example: `gkml jqwc fjop rewf` → `gkmlqwcfjoprawef`
- Regenerate a new app password

### ❌ "Email sending is in mock mode"
**Solution:**
- Check .env has all 5 email variables set
- No blank values
- Server needs restart after .env change

### ❌ "Email goes to Spam"
**Solution:**
- Check Spam folder first
- Gmail sometimes marks automated emails as spam
- Add sender email to contacts

---

## Success Indicators

**When working properly, server logs will show:**
```
[EMAIL] ✅ Alert sent to john@gmail.com
[EMAIL] ✅ Confirmation sent to customer@email.com
```

---

## Cost

**Email via Gmail:**
- ✅ FREE forever
- ✅ No limits
- ✅ No credit card needed
- ✅ Works with any Gmail account

---

## Next Steps

Once email is working:

1. ✅ Admin gets lead alerts instantly
2. ✅ Customer gets confirmation email
3. ✅ Optional: Add Telegram alerts (even faster!)
4. ✅ Optional: Add Discord alerts (for team)

---

## Quick Reference

**Gmail Setup (1-2 min):**
1. https://myaccount.google.com/apppasswords
2. Select Mail + Windows Computer
3. Generate password
4. Copy 16 characters

**Update .env (1 min):**
1. Open `.env` file
2. Paste your Gmail in `SMTP_USER`
3. Paste app password in `SMTP_PASS`
4. Save file

**Test (1 min):**
1. npm start
2. Submit test lead
3. Check email

---

**Questions?** Check server logs or test again with correct credentials! 🚀

