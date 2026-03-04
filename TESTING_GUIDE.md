# 🧪 TESTING GUIDE - Validate Your System

## ✅ PRE-LAUNCH CHECKLIST

Run these tests before going live with customers.

---

## **TEST 1: Server Status** (2 min)

### ✅ Server Running?
```powershell
curl http://localhost:3000/health
```

**Expected Response:**
```json
{"status":"OK","timestamp":"..."}
```

### ✅ Widget Loading?
```
Visit: http://localhost:3000
Look for: Blue circular chat button (bottom-right)
```

### ✅ Admin Dashboard?
```
Visit: http://localhost:3000/admin.html
Look for: Dashboard with stats (should show 0 leads initially)
```

---

## **TEST 2: Chat Functionality** (5 min)

### Test A: Basic Chat
1. Click blue button
2. Type: **"Hello"**
3. Expected: AI responds within 30-60 seconds

### Test B: English Chat  
1. Type: **"I'm looking to buy a house"**
2. Expected: AI responds with questions
3. Watch for: No errors in browser console

### Test C: Urdu Chat
1. Type: **"میں ایک گھر خریدنا چاہتا ہوں"** (I want to buy a house)
2. Expected: AI responds in Urdu
3. Check: Messages appear correctly in dialog

---

## **TEST 3: Auto-Lead Capture** (10 min)

### Test A: Trigger Lead Form
1. In chat, send 2-3 messages about buying a property
   - Message 1: "I want to buy"
   - Message 2: "I need 3 bedrooms"
   - Message 3: "What's the price for DHA Lahore?"
2. Expected: Green form auto-appears after 2nd or 3rd message
3. Label: **"📝 سے کچھ تفصیلات دیجیے"** (Provide some details)

### Test B: Fill Lead Form
1. Fill in:
   - Name: "Ali Ahmed"
   - Email: "ali@example.com"
   - Phone: "+92-300-1234567"
2. Click: **"✓ جمع کریں"** (Submit)
3. Expected: Success message appears
   - Shows: "شکریہ! آپ کی درخواست موصول ہوگئی"
   - Mentions: WhatsApp notification will be sent

---

## **TEST 4: Admin Dashboard** (5 min)

### Test A: View New Lead
1. Go to: http://localhost:3000/admin.html
2. Check: **Leads Tab**
3. Expected: Your test lead "Ali Ahmed" appears
4. Should show:
   - Name: Ali Ahmed
   - Email: ali@example.com
   - Phone: +92-300-1234567
   - Type: Buyer (or Seller/Investor)

### Test B: Statistics Update
1. Check dashboard stats:
   - ✅ Total Leads: 1
   - ✅ Total Bookings: 0
   - ✅ Active Sessions: (should be 1 if chat open)
   - ✅ Conversion Rate: 100% (1 lead captured)

### Test C: CSV Export
1. Click: **"📥 Export Leads (CSV)"**
2. Expected: downloads "leads-YYYY-MM-DD.csv"
3. Open in Excel/Sheets and verify data

### Test D: Chat History
1. Go to **"Chats"** tab
2. Select session from dropdown
3. Expected: See all messages you sent/received

---

## **TEST 5: API Endpoints** (10 min)

### Init Chat Session
```powershell
$body = @{agencyId="agency_001"} | ConvertTo-Json
Invoke-WebRequest -Uri "http://localhost:3000/api/chat/init" `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body $body | Select-Object -ExpandProperty Content
```

**Should return:**
```json
{
  "success": true,
  "data": {
    "sessionId": "...",
    "initialMessage": "Hi there! I'm Sarah Chen..."
  }
}
```

### Send Message
```powershell
$sessionId = "your-session-id"
$body = @{
  message="I want to buy a 3-bedroom house"
  sessionId=$sessionId
  agencyId="agency_001"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/api/chat/message" `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body $body -TimeoutSec 60 | Select-Object -ExpandProperty Content
```

**Should return:**
```json
{
  "success": true,
  "data": {
    "message": "...",
    "shouldShowLeadForm": false,  // or true after 2+ intent signals
    "intentType": "buyer",
    "leadQualified": true
  }
}
```

### Capture Lead
```powershell
$body = @{
  name="Test User"
  email="test@example.com"
  phone="+92-300-1234567"
  sessionId="your-session-id"
  agencyId="agency_001"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/api/chat/capture-lead" `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body $body | Select-Object -ExpandProperty Content
```

**Should return:**
```json
{
  "success": true,
  "data": {
    "success": true,
    "lead": {
      "id": "...",
      "name": "Test User",
      "email": "test@example.com",
      "phone": "+92-300-1234567",
      "type": "buyer",
      "status": "new"
    },
    "message": "Lead captured successfully!",
    "whatsAppSent": false
  }
}
```

### Get Statistics
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/api/admin/statistics" `
  -UseBasicParsing | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json
```

**Should show:**
```json
{
  "totalLeads": 1,
  "activeSessions": 0,
  "totalBookings": 0,
  "leads": [...],
  "bookings": [...]
}
```

---

## **TEST 6: Urdu Language** (5 min)

### Test Urdu Keywords
Send these in chat and verify AI responds in Urdu:

| Urdu | English | Expected |
|------|---------|----------|
| خریدنا | buy | AI detects buying intent |
| بیچنا | sell | AI detects selling intent |
| سرمایہ | invest | AI detects investment intent |
| قیمت کتنی ہے | what's the price | AI responds in Urdu |
| میری بجٹ ۵۰ لاکھ ہے | my budget is 5 million | AI responds in Urdu |

### Verify Urdu in Lead Form
When form appears:
- Label should be: **"📝 سے کچھ تفصیلات دیجیے"**
- Success message should include: **"شکریہ!"** (Thank you!)

---

## **TEST 7: Error Handling** (5 min)

### Test Empty Message
```
Type nothing and press Send
Expected: Nothing happens or error message
```

### Test Invalid Email
```
In lead form, enter: "notanemail"
Click submit
Expected: Browser validation error
```

### Test Missing Phone
```
Leave phone field empty
Click submit
Expected: Error message "Please fill all fields"
```

### Test Server Error (intentional)
```
Kill the Node.js process: Stop-Process -Name node
Try to chat
Expected: Connection error in browser
```

---

## **TEST 8: Performance** (10 min)

### Load Test
1. Open multiple browser tabs
2. Start 5 chats simultaneously
3. Send messages in all tabs at once
4. Expected: All respond within 30-60 seconds

### Response Time Tracking
Use DevTools (F12 → Network):
- Chat message POST should take 30-45 seconds (Ollama processing)
- Form submission should be instant (<1 second)
- Dashboard load should be instant (<1 second)

---

## **TEST 9: Cross-Browser** (5 min)

Test in:
- [x] Chrome
- [x] Firefox
- [x] Safari
- [x] Edge
- [x] Mobile Safari
- [x] Mobile Chrome

Expected: Widget appears and works in all browsers

---

## **TEST 10: Mobile Responsiveness** (5 min)

### Mobile Testing
1. Open on phone: http://YOUR-IP:3000
2. Expected: Chat window takes full screen on mobile
3. Check: 
   - Buttons are tappable (not too small)
   - Text is readable
   - No horizontal scrolling

### Device Sizes to Test
- iPhone 12 (390x844)
- iPhone 13 Pro (390x844)
- Samsung S21 (360x800)
- iPad Air (820x1180)

---

## **FINAL CHECKLIST**

Before launch:

- [ ] Server runs without errors
- [ ] Chat loads and responds
- [ ] Urdu messages work
- [ ] Lead form triggers after 2 messages
- [ ] Lead appears in admin dashboard
- [ ] Export to CSV works
- [ ] API endpoints respond correctly
- [ ] All error cases handled gracefully
- [ ] Works on mobile
- [ ] Works in all browsers
- [ ] Response times acceptable (<60 seconds)

---

## **COMMON ISSUES & FIXES**

### ❌ "Chat takes too long"
**Cause:** Ollama is slow  
**Fix:** 
- Check CPU: `Get-Process | Sort-Object CPU`
- Restart Ollama: `ollama serve`
- Use faster model or OpenAI

### ❌ "Lead form doesn't appear"
**Cause:** Intent detection threshold not met  
**Fix:**
- Send 2-3 clear intent messages
- Check browser console for errors
- Verify API returns `shouldShowLeadForm: true`

### ❌ "Dashboard shows 0 leads"
**Cause:** Lead data in different session  
**Fix:**
- Hard refresh dashboard: Ctrl+Shift+R
- Check API: curl http://localhost:3000/api/admin/statistics
- Verify lead submission succeeded

### ❌ "WhatsApp says configured but messages don't send"
**Cause:** Twilio credentials missing  
**Fix:**
- Get Twilio account ID & token
- Add to .env
- Restart server: npm start

---

## **SUCCESS! 🎉**

If all tests pass, you're ready to:
1. Customize branding
2. Embed on your website
3. Launch to real customers
4. Scale your business

---

**Questions?** Check COMPLETE_GUIDE.md or review the code in `/src` directory.
