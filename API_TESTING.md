# 📝 API Testing Guide

Quick reference for testing the Real Estate AI Chat Agent API.

---

## Setup Postman (Recommended)

1. Download [Postman](https://www.postman.com/downloads/)
2. Create new Collection: "Real Estate AI Chat"
3. Set Base URL: `http://localhost:3000`

---

## Test Requests

### 1. Health Check

**GET** `/health`

```
Status: 200 OK
Response:
{
  "status": "OK",
  "timestamp": "2024-03-14T10:00:00.000Z"
}
```

---

### 2. Initialize Chat Session

**POST** `/api/chat/init`

```json
{
  "agencyId": "agency_001"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "sessionId": "uuid-here",
    "agencyId": "agency_001",
    "initialMessage": "Hi there! I'm Sarah Chen...",
    "timestamp": "2024-03-14T10:00:00.000Z"
  }
}
```

**Save `sessionId` for next requests!**

---

### 3. Send Chat Message

**POST** `/api/chat/message`

```json
{
  "message": "Hi, I'm looking to buy a house",
  "sessionId": "YOUR_SESSION_ID_HERE",
  "agencyId": "agency_001"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Great! Buying a home is exciting. What area are you most interested in?",
    "sessionId": "YOUR_SESSION_ID_HERE",
    "timestamp": "2024-03-14T10:01:00.000Z",
    "analysis": {
      "intent": "property_search",
      "hasLeadCapture": false,
      "hasBookingOffer": false,
      "hasPropertyInfo": true,
      "extractedData": {}
    }
  }
}
```

**Try these follow-ups:**
- "I need 3 bedrooms and a budget of $500k"
- "Downtown area"
- "I'm ready to move in 3 months"

---

### 4. Capture a Lead

**POST** `/api/leads`

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1-555-123-4567",
  "agencyId": "agency_001",
  "sessionId": "YOUR_SESSION_ID_HERE",
  "interest": "buyer",
  "budget": "500000"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "leadId": "lead_123",
    "message": "Lead captured successfully. Our specialist will contact you shortly."
  }
}
```

---

### 5. Get All Leads

**GET** `/api/leads/agency_001`

**Response:**
```json
{
  "success": true,
  "data": {
    "agencyId": "agency_001",
    "totalLeads": 5,
    "leads": [
      {
        "id": "lead_123",
        "name": "John Doe",
        "email": "john@example.com",
        "phone": "+1-555-123-4567",
        "status": "new",
        "createdAt": "2024-03-14T10:05:00.000Z"
      }
    ]
  }
}
```

---

### 6. Create Appointment

**POST** `/api/bookings`

```json
{
  "leadId": "lead_123",
  "properties": ["prop_001"],
  "date": "2024-03-20",
  "time": "14:00",
  "type": "property_visit",
  "agencyId": "agency_001"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "bookingId": "booking_789",
    "confirmationMessage": "Perfect! Your property visit is scheduled for 2024-03-20 at 14:00."
  }
}
```

**Note:** Date format is `YYYY-MM-DD`, time is `HH:MM` (24-hour)

---

### 7. Get Bookings for Agency

**GET** `/api/bookings/agency_001`

**Response:**
```json
{
  "success": true,
  "data": {
    "agencyId": "agency_001",
    "totalBookings": 3,
    "bookings": [
      {
        "id": "booking_789",
        "leadId": "lead_123",
        "date": "2024-03-20",
        "time": "14:00",
        "type": "property_visit",
        "status": "scheduled"
      }
    ]
  }
}
```

---

### 8. Update Lead Status

**PATCH** `/api/leads/lead_123`

```json
{
  "status": "qualified",
  "note": "Interested in downtown properties. Budget confirmed at $500k."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "lead_123",
    "name": "John Doe",
    "status": "qualified",
    "notes": [
      {
        "timestamp": "2024-03-14T10:10:00.000Z",
        "text": "Interested in downtown properties. Budget confirmed at $500k."
      }
    ]
  }
}
```

---

### 9. Get Agency Config

**GET** `/api/agencies/agency_001/config`

**Response:**
```json
{
  "success": true,
  "data": {
    "agencyId": "agency_001",
    "name": "Your Real Estate Agency",
    "email": "support@agency.com",
    "agentName": "Sarah Chen",
    "agentTitle": "Virtual Real Estate Consultant",
    "branding": {
      "primaryColor": "#1e40af",
      "secondaryColor": "#3b82f6"
    }
  }
}
```

---

### 10. Get Agency Properties

**GET** `/api/agencies/agency_001/properties`

**Response:**
```json
{
  "success": true,
  "data": {
    "agencyId": "agency_001",
    "properties": [
      {
        "id": "prop_001",
        "address": "123 Oak Street, Downtown",
        "price": 1200000,
        "bedrooms": 3,
        "bathrooms": 2,
        "sqft": 2100
      }
    ],
    "count": 3
  }
}
```

---

### 11. Get Agency Stats

**GET** `/api/agencies/agency_001/stats`

**Response:**
```json
{
  "success": true,
  "data": {
    "agencyId": "agency_001",
    "totalLeads": 45,
    "newLeads": 12,
    "convertedLeads": 8,
    "conversionRate": "17.8%",
    "leadConversionRate": "0.178"
  }
}
```

---

## Testing Workflow

### Full Customer Journey Test

1. **Initialize Session**
   ```bash
   POST /api/chat/init
   Store sessionId
   ```

2. **Send Multiple Messages** (simulate conversation)
   ```bash
   POST /api/chat/message "I'm looking to buy"
   POST /api/chat/message "Downtown area, 3 bedrooms"
   POST /api/chat/message "Budget around $500k"
   POST /api/chat/message "I'm ready in 3 months"
   ```

3. **Capture Lead**
   ```bash
   POST /api/leads
   With name, email, phone from conversation
   Store leadId
   ```

4. **Create Booking**
   ```bash
   POST /api/bookings
   With leadId, date (e.g., 2024-03-20), time (e.g., 14:00)
   Store bookingId
   ```

5. **Verify Everything**
   ```bash
   GET /api/leads/agency_001  # See new lead
   GET /api/bookings/agency_001  # See new booking
   ```

6. **Update Lead Status**
   ```bash
   PATCH /api/leads/lead_123
   status: "qualified"
   ```

---

## Common Test Data

### Sample Messages
```
"I'm looking to buy a house"
"What areas do you serve?"
"I need 3+ bedrooms"
"My budget is $750,000"
"Can I schedule a tour?"
"What about financing?"
"I'm ready to move next month"
```

### Valid Dates (for bookings)
```
2024-03-20
2024-03-21
2024-03-25
2024-04-01
```

### Valid Times (for bookings)
```
09:00  (9 AM)
10:00  (10 AM)
14:00  (2 PM)
15:30  (3:30 PM)
```

---

## Error Testing

### Test 400 Bad Request
```bash
# Missing required field
POST /api/leads
{
  "name": "John"
  # Missing email
}
```

Expected: 400 error "email is required"

### Test 404 Not Found
```bash
GET /api/leads/invalid-lead-id
```

Expected: 404 "Lead not found"

### Test Rate Limiting
```bash
# Send 150 requests in 15 minutes (limit is 100)
# Should get 429 "Too many requests"
```

---

## Using cURL (Command Line)

### Initialize Chat
```bash
curl -X POST http://localhost:3000/api/chat/init \
  -H "Content-Type: application/json" \
  -d '{"agencyId":"agency_001"}'
```

### Send Message
```bash
curl -X POST http://localhost:3000/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "message": "I want to buy a house",
    "sessionId": "uuid-from-init",
    "agencyId": "agency_001"
  }'
```

### Create Lead
```bash
curl -X POST http://localhost:3000/api/leads \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane@example.com",
    "phone": "555-123-4567",
    "agencyId": "agency_001"
  }'
```

### Create Booking
```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "leadId": "lead_id_from_previous",
    "date": "2024-03-20",
    "time": "14:00",
    "type": "property_visit",
    "agencyId": "agency_001"
  }'
```

---

## Load Testing

### Test with Apache Bench
```bash
# Send 1000 requests with 100 concurrent
ab -n 1000 -c 100 http://localhost:3000/health

# Expected: Most should complete successfully
# Rate limiting kicks in at 100 requests/15 min
```

### Test with wrk
```bash
# Send requests for 30 seconds with 4 threads and 100 connections
wrk -t4 -c100 -d30s http://localhost:3000/health
```

---

## Monitoring During Testing

### Watch Server Logs
```bash
npm start 2>&1 | grep -E "POST|GET|Error"
```

### Check Memory Usage
```bash
# macOS
top -l 1 | grep node

# Windows
tasklist | findstr node
```

### Monitor Port Usage
```bash
lsof -i :3000
```

---

## Postman Collection (JSON)

Export this as `collection.json` and import into Postman:

```json
{
  "info": {
    "name": "Real Estate AI Chat API",
    "version": "1.0"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/health"
      }
    },
    {
      "name": "Initialize Chat",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/chat/init",
        "body": {
          "raw": "{\"agencyId\": \"agency_001\"}"
        }
      }
    },
    {
      "name": "Send Message",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/chat/message",
        "body": {
          "raw": "{\"message\": \"Hi there\", \"sessionId\": \"{{sessionId}}\", \"agencyId\": \"agency_001\"}"
        }
      }
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3000"
    },
    {
      "key": "sessionId",
      "value": ""
    }
  ]
}
```

---

## Pro Tips

1. **Save responses** - Copy sessionId and leadId for reuse
2. **Use variables** - Store `{{sessionId}}` and reuse in requests
3. **Test offline first** - Before deploying live
4. **Monitor logs** - Watch server output while testing
5. **Test errors** - What happens when API key is invalid?
6. **Load test** - Make sure it handles peaks
7. **Document results** - Keep testing records for clients

---

**Now you're ready to test the full API! 🧪**
