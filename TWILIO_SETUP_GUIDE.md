# 📱 TWILIO SETUP GUIDE - Enable Real WhatsApp Alerts

## Step 1: Create Twilio Account (Free Trial - $15 Credit)

**Go to:** https://www.twilio.com/try-twilio

### 1.1 Sign Up
- Click **"Sign Up"** button
- Enter:
  - Email address
  - Password
  - Full Name
  - Phone Number (verify with code)
- Click **"Create Account"**

### 1.2 Verify Phone Number
- Twilio will send a verification code to your phone
- Enter the code in the browser
- Your account is now ACTIVE ✅

---

## Step 2: Get Your Credentials

### 2.1 Find Account SID & Auth Token

1. Go to: https://www.twilio.com/console
2. Look for the **Account Info** section at the top
3. You'll see:
   ```
   Account SID: ACxxxxxxxxxxxxxxxxxxxxxxxx (long string)
   Auth Token: xxxxxxxxxxxxxxxxxxxxxxxx (looks like password)
   ```
4. **Copy both** - we'll need them soon

### 2.2 Save Your Credentials
Don't share these! They're like your bank password.

---

## Step 3: Set Up WhatsApp Number

### 3.1 Get a Twilio Phone Number

1. In Twilio Console, go to: **Phone Numbers → Manage → Buy A Number**
2. Select Country: **Pakistan** (or your country)
3. Select Type: **Any**
4. Click **"Search"** and buy a number (costs ~$1/month)
   - Example: +1234567890 (Twilio assigns one to you)
5. After purchase, note the phone number

### 3.2 Set Up WhatsApp (Important!)

1. In Twilio Console, go to: **Messaging → Services**
2. Create New Service called "WhatsApp Alerts"
3. Add WhatsApp as a Channel
4. Your WhatsApp Number = The Twilio number from Step 3.1
5. Save

---

## Step 4: Update Your .env File

### 4.1 Open the .env file

File path: `c:\Users\Shahab Computers\Music\chat afent\.env`

### 4.2 Find the WhatsApp Section

Look for:
```env
# WhatsApp Configuration (Optional - Twilio)
# Get these from: https://www.twilio.com/console
# TWILIO_ACCOUNT_SID=your_account_sid
# TWILIO_AUTH_TOKEN=your_auth_token
# TWILIO_WHATSAPP_NUMBER=+14155552671
```

### 4.3 Uncomment and Update

Change from:
```env
# TWILIO_ACCOUNT_SID=your_account_sid
# TWILIO_AUTH_TOKEN=your_auth_token
# TWILIO_WHATSAPP_NUMBER=+14155552671
```

To:
```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_WHATSAPP_NUMBER=+1234567890
```

### 4.4 Example (Replace with YOUR values):
```env
TWILIO_ACCOUNT_SID=ACf7d5c8b9e2a1d4f3c6e9b5a8d7f2c5e
TWILIO_AUTH_TOKEN=9a7b5c3d8e2f4a1b6c9d0e5f2a7b4c1d
TWILIO_WHATSAPP_NUMBER=+14155552671
ADMIN_WHATSAPP_NUMBER=+92-309-8709280
```

---

## Step 5: Verify Twilio WhatsApp Ready

### 5.1 In Twilio Console

1. Go to: **Messaging → Try It Out → Send a WhatsApp Message**
2. Send test message to verify your setup
3. If successful ✅, you're ready!

---

## Step 6: Restart Your Server

### 6.1 Stop Current Server

```powershell
Stop-Process -Name node -Force -ErrorAction SilentlyContinue
```

### 6.2 Start Fresh

```powershell
npm start
```

### 6.3 Verify Server Output

Should show:
```
[INFO] Twilio WhatsApp Service: ENABLED
[INFO] Server running on port 3000
```

---

## Step 7: Test WhatsApp Alert

### 7.1 Submit a Test Lead

Go to: http://localhost:3000

1. Click blue chat button
2. Type: "I want to buy a house"
3. Click the green lead form when it appears
4. Fill in:
   - Name: Your Name
   - Email: your@email.com
   - Phone: +92-1234567890
5. Click Submit

### 7.2 Check Your Phone

Within 10 seconds, you should get a WhatsApp message:

> **🔔 NEW LEAD ALERT!**
> 
> Name: Your Name  
> Phone: +92-1234567890  
> Email: your@email.com  
> Intent: buyer
> 
> IMMEDIATE ACTION REQUIRED! ⚡

---

## Troubleshooting

### ❌ "WhatsApp not working"

**Check 1:** Are credentials correct in .env?
```powershell
# Read .env file
Get-Content .env | Select-String "TWILIO"
```

**Check 2:** Is server restarted after .env update?
```powershell
npm start
```

**Check 3:** Check server logs for errors
```powershell
# Look for error messages in terminal
```

### ❌ "Free trial ran out of credits"

**Solution:** 
1. Add a credit card to Twilio account
2. You get $15 trial credit (renewed each month in some regions)
3. WhatsApp messages cost ~$0.05 each (very cheap!)

### ❌ "Twilio phone number not verified yet"

**Solution:**
1. Check Twilio Console for verification status
2. Complete any required verifications
3. Wait 5-10 minutes for approval

---

## Free Trial Coverage

**Free Tier Includes:**
- ✅ $15 trial credit per month
- ✅ Send/receive WhatsApp messages
- ✅ Enough for ~300 WhatsApp messages
- ✅ 1 phone number included

**Costs After Free Trial:**
- WhatsApp message: $0.0075 - $0.10 per message
- Phone number: $1/month
- **Total for 100 leads/month: ~$2-5** 💰

---

## Quick Links

| Resource | Link |
|----------|------|
| Twilio Sign Up | https://www.twilio.com/try-twilio |
| Twilio Console | https://www.twilio.com/console |
| WhatsApp Setup | https://www.twilio.com/console/sms/whatsapp |
| Purchase Number | https://www.twilio.com/console/phone-numbers |
| Pricing | https://www.twilio.com/pricing/messaging |

---

## Your .env Template (Ready to Fill)

```env
# Twilio WhatsApp Configuration
TWILIO_ACCOUNT_SID=_______________ACxxxxxxxx________
TWILIO_AUTH_TOKEN=_______________your_token________
TWILIO_WHATSAPP_NUMBER=_______________+14155552671________
ADMIN_WHATSAPP_NUMBER=+92-309-8709280
```

---

## Done? ✅

1. ✅ Twilio account created
2. ✅ Credentials copied
3. ✅ Phone number purchased
4. ✅ .env updated
5. ✅ Server restarted
6. ✅ Test lead submitted
7. ✅ Admin received WhatsApp alert!

**Congratulations! Your Real Estate AI Chat Agent now sends real WhatsApp notifications!** 🎉

---

**Questions?** Check Twilio documentation or contact their support at https://www.twilio.com/help

