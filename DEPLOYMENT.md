# 🚀 Deployment Guide

Complete instructions for deploying the Real Estate AI Chat Agent to production.

---

## Quick Start: DigitalOcean (Recommended for $6-12/month)

### 1. Create DigitalOcean Account
- Go to [digitalocean.com](https://digitalocean.com)
- Sign up and verify email

### 2. Create App Platform

1. Click "Create" → "Apps"
2. Connect your GitHub repo
3. Click "Next"

### 3. Configure App

**Resource:** Node.js
**Build:** `npm install`
**Run:** `npm start`

### 4. Set Environment Variables

In DigitalOcean dashboard, add these:

```
PORT=3000
NODE_ENV=production
OPENAI_API_KEY=sk-your-key-here
DEFAULT_AGENCY_NAME=Your Agency
DEFAULT_AGENCY_EMAIL=support@agency.com
AGENT_NAME=Sarah Chen
AGENT_TITLE=Virtual Real Estate Consultant
```

### 5. Deploy

- Click "Create Resources"
- Wait 5-10 minutes for deployment
- Get your live URL: `https://your-app.ondigitalocean.app`

**Cost:** $6-12/month (pay as you go)

---

## Heroku Deployment ($7-25/month)

### 1. Install Heroku CLI

```bash
# macOS
brew install heroku

# Windows - Download from heroku.com/download
```

### 2. Login

```bash
heroku login
```

Follow the browser prompt to authenticate.

### 3. Create App

```bash
heroku create your-app-name
```

This gives you: `https://your-app-name.herokuapp.com`

### 4. Set Environment Variables

```bash
heroku config:set OPENAI_API_KEY=sk-your-key
heroku config:set NODE_ENV=production
heroku config:set DEFAULT_AGENCY_NAME="Your Agency"
```

### 5. Deploy Code

```bash
# If using Git
git push heroku main

# View logs
heroku logs --tail

# Restart app
heroku restart
```

**Cost:** Free tier (limited), $7-25/month for production

---

## AWS Elastic Beanstalk ($10-50/month)

### 1. Install AWS CLI

```bash
# macOS
brew install awscli

# Windows - Download installer
```

### 2. Configure AWS

```bash
aws configure
# Enter: Access Key ID
# Enter: Secret Access Key
# Region: us-east-1
# Output: json
```

### 3. Initialize Elastic Beanstalk

```bash
eb init -p "Node.js 18 running on 64bit Amazon Linux 2" --region us-east-1
```

### 4. Create Environment

```bash
eb create realestate-ai-prod
```

### 5. Set Environment Variables

```bash
eb setenv OPENAI_API_KEY=sk-your-key NODE_ENV=production
```

### 6. Deploy

```bash
eb deploy
```

Get your URL:
```bash
eb open
```

**Cost:** $10-50/month depending on traffic

**Advantages:**
- Auto-scaling
- Load balancing
- RDS database integration
- CloudFront CDN

---

## Docker + Kubernetes (Enterprise)

### 1. Create Dockerfile

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["node", "src/server.js"]
```

### 2. Build Image

```bash
docker build -t realestate-ai-chat:1.0 .
```

### 3. Test Locally

```bash
docker run -p 3000:3000 \
  -e OPENAI_API_KEY=sk-your-key \
  -e NODE_ENV=production \
  realestate-ai-chat:1.0
```

### 4. Push to Registry

```bash
# Docker Hub
docker tag realestate-ai-chat:1.0 username/realestate-ai-chat:1.0
docker login
docker push username/realestate-ai-chat:1.0

# Or AWS ECR, Google Container Registry, etc.
```

### 5. Deploy with Kubernetes

Create `deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: realestate-ai-chat
spec:
  replicas: 3
  selector:
    matchLabels:
      app: realestate-ai-chat
  template:
    metadata:
      labels:
        app: realestate-ai-chat
    spec:
      containers:
      - name: app
        image: username/realestate-ai-chat:1.0
        ports:
        - containerPort: 3000
        env:
        - name: OPENAI_API_KEY
          valueFrom:
            secretKeyRef:
              name: api-secrets
              key: openai-key
        - name: NODE_ENV
          value: production
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: realestate-ai-chat-service
spec:
  selector:
    app: realestate-ai-chat
  ports:
  - port: 80
    targetPort: 3000
  type: LoadBalancer
```

Deploy:
```bash
kubectl apply -f deployment.yaml
```

**Cost:** $50-500+/month depending on traffic

---

## Production Checklist

Before going live, ensure:

### Security
- [ ] Environment variables in secrets manager (not in code)
- [ ] HTTPS/SSL enabled (automatic with most platforms)
- [ ] Rate limiting configured
- [ ] CORS restricted to your domains
- [ ] Input validation on all endpoints
- [ ] No sensitive data in logs

### Performance
- [ ] Cache responses where applicable
- [ ] Database indexes for common queries
- [ ] CDN for static files (widget.js)
- [ ] Monitor response times
- [ ] Set up auto-scaling

### Monitoring
- [ ] Error tracking (Sentry, DataDog)
- [ ] Uptime monitoring (StatusPage)
- [ ] Performance monitoring (Newrelic)
- [ ] Log aggregation (CloudWatch, Loggly)
- [ ] Alert on failures

### Database
- [ ] Migrate to MongoDB or PostgreSQL
- [ ] Set up daily backups
- [ ] Test restore procedure
- [ ] Monitor storage usage
- [ ] Enable encryption at rest

### Compliance
- [ ] Privacy policy updated
- [ ] Terms of service
- [ ] GDPR compliance (if EU agencies)
- [ ] CCPA compliance (if CA agencies)
- [ ] Data retention policies

---

## Monitoring & Logging

### Set Up Sentry for Error Tracking

```javascript
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: "https://your-sentry-dsn",
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1
});

app.use(Sentry.Handlers.requestHandler());
// ... your routes ...
app.use(Sentry.Handlers.errorHandler());
```

### CloudWatch Logs (AWS)

```javascript
const CloudWatchTransport = require('winston-cloudwatch');

const logger = winston.createLogger({
  transports: [
    new CloudWatchTransport({
      logGroupName: '/aws/elasticbeanstalk/realestate-ai',
      logStreamName: `${new Date().toISOString().split('T')[0]}`,
      awsRegion: 'us-east-1'
    })
  ]
});
```

---

## Scaling Considerations

As you grow from 10 → 100 → 1000+ agencies:

### Phase 1: Single Instance ($6-25/month)
- One Node.js instance
- In-memory data stores
- Sufficient for 10-50 agencies

### Phase 2: Database Backend ($30-80/month)
- Add MongoDB or PostgreSQL
- Multiple Node.js instances
- Load balancer
- Sufficient for 50-500 agencies

### Phase 3: Full Stack ($200+/month)
- Database replication (high availability)
- Redis for caching
- Message queue (RabbitMQ, SQS)
- CDN for widget.js
- Kubernetes orchestration
- Sufficient for 500+ agencies

---

## Custom Domain Setup

### 1. Register Domain
- Buy from GoDaddy, Namecheap, Route53, etc.
- Example: `realestate-ai.com`

### 2. Update DNS Records

Point to your deployment:

```
Type: CNAME
Name: @
Value: your-app.ondigitalocean.app (or heroku/aws equivalent)
TTL: 3600
```

### 3. Enable HTTPS

Most platforms do this automatically. Verify:
```bash
curl -I https://realestate-ai.com
```

Should return 200 OK with secure connection.

---

## Update & Maintenance

### Regular Deployments

```bash
# Git push triggers automatic redeploy
git add .
git commit -m "Fix: improve AI response"
git push origin main
# → Automatically deploys to production
```

### Update Dependencies

```bash
# Check for outdated packages
npm outdated

# Update safely
npm update

# Or update specific package
npm install express@latest

# Test, then deploy
npm start
git push origin main
```

### Database Maintenance

For production database:

```bash
# Backup
mongodump --uri="mongodb+srv://user:pass@cluster.mongodb.net/db" --out=backup/

# Restore
mongorestore --uri="mongodb+srv://user:pass@cluster.mongodb.net/db" backup/
```

---

## Troubleshooting

### App won't start

```bash
# Check Port
lsof -i :3000

# Check for errors
npm start 2>&1 | head -50

# Check Node version
node --version  # Should be 16+
```

### Memory issues

```bash
# Monitor memory usage
node --max-old-space-size=512 src/server.js

# Or in Dockerfile
ENV NODE_OPTIONS="--max-old-space-size=512"
```

### OpenAI API errors

```bash
# Verify API key
echo $OPENAI_API_KEY

# Test connection
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY"
```

### Widget not loading

```bash
# Check CORS
curl -i -X OPTIONS http://localhost:3000 \
  -H "Origin: https://example.com" \
  -H "Access-Control-Request-Method: GET"

# Should return 200 with CORS headers
```

---

## Cost Estimation

| Provider | Tier | Cost/Month | Agencies |
|----------|------|-----------|----------|
| DigitalOcean | Basic | $6-12 | 1-20 |
| Heroku | Hobby | $7 | 1-10 |
| Heroku | Standard | $25 | 10-50 |
| AWS EB | Single Instance | $10 | 1-20 |
| AWS EB | Load Balanced | $50+ | 20-200 |
| Kubernetes | Small | $200+ | 100+ |

**To break even at $299/month/agency:**
- Need 2-5 agencies (depending on your hosting costs)
- Profitable after 10+ agencies joined

---

## Going Live Checklist

- [ ] Domain registered and DNS configured
- [ ] SSL certificate active (HTTPS)
- [ ] Environment variables set correctly
- [ ] Rate limiting configured
- [ ] Error tracking enabled (Sentry)
- [ ] Monitoring dashboards set up
- [ ] Backups configured
- [ ] Staging environment matches production
- [ ] Load testing complete
- [ ] Documentation updated
- [ ] Team trained on deployment process
- [ ] Incident response plan documented
- [ ] First agency onboarded and tested

---

**Now you're

 ready to scale! 🚀**
