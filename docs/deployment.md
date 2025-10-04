# Ethical Gift Tracking App - Deployment Guide

## Overview
This guide provides step-by-step instructions for deploying the Ethical Gift Tracking App to production.

## Prerequisites
- Node.js 18+ and npm/yarn
- Deno runtime
- Turso database account
- Stripe account (for payments)
- Domain name and SSL certificate
- Git repository

## Deployment Options

### 1. Deno Deploy (Recommended)
Deno Deploy is the official edge runtime for Deno applications.

#### Setup Steps:
1. **Create Deno Deploy Account**
   - Visit https://deno.com/deploy
   - Sign in with GitHub

2. **Prepare Your Project**
   ```bash
   # Install dependencies
   npm install
   
   # Build the frontend
   npm run build
   
   # Test the build locally
   deno run --allow-all main.ts
   ```

3. **Deploy to Deno Deploy**
   - Connect your GitHub repository
   - Set environment variables in Deno Deploy dashboard
   - Configure build settings:
     - Entry point: `main.ts`
     - Install command: `npm install`
     - Build command: `npm run build`

4. **Configure Custom Domain**
   - Add your domain in Deno Deploy dashboard
   - Update DNS records to point to Deno Deploy

### 2. Vercel (Alternative)
Vercel provides excellent support for frontend applications.

#### Setup Steps:
1. **Create Vercel Account**
   - Visit https://vercel.com
   - Connect your GitHub account

2. **Deploy Frontend**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Deploy
   vercel --prod
   ```

3. **Deploy Backend Separately**
   - Use Deno Deploy for the API
   - Configure frontend to use the API URL

### 3. Docker Deployment

#### Dockerfile:
```dockerfile
FROM denoland/deno:1.40.0

WORKDIR /app

# Copy files
COPY package.json package-lock.json ./
COPY deno.json ./
COPY main.ts ./
COPY api/ ./api/
COPY dist/ ./dist/

# Install dependencies
RUN npm ci --only=production

# Expose port
EXPOSE 8000

# Start the application
CMD ["deno", "run", "--allow-all", "main.ts"]
```

#### Docker Compose:
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY}
    depends_on:
      - redis
  
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
```

## Environment Configuration

### Required Environment Variables
```bash
# Database
DATABASE_URL="libsql://your-database.turso.io"
DATABASE_AUTH_TOKEN="your-auth-token"

# Authentication
JWT_SECRET="your-super-secret-jwt-key"
SESSION_SECRET="your-session-secret"

# Stripe
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# App Settings
APP_URL="https://yourdomain.com"
NODE_ENV="production"
```

### Optional Environment Variables
```bash
# AI Services
ANTHROPIC_API_KEY="sk-ant-..."
OPENAI_API_KEY="sk-..."

# Email
RESEND_API_KEY="re_..."

# Monitoring
SENTRY_DSN="https://..."
POSTHOG_API_KEY="phc_..."
```

## Database Setup

### 1. Turso Database
1. Create account at https://turso.tech
2. Create new database
3. Get database URL and auth token
4. Run migrations:
   ```bash
   npm run db:push
   ```

### 2. Schema Migration
```bash
# Generate migration
npm run db:generate

# Apply migration
npm run db:push
```

## SSL Certificate Setup

### 1. Let's Encrypt (Free)
```bash
# Install certbot
sudo apt install certbot

# Generate certificate
sudo certbot certonly --standalone -d yourdomain.com
```

### 2. Cloudflare SSL
1. Set up Cloudflare account
2. Add your domain
3. Configure SSL/TLS mode
4. Update nameservers

## CDN Configuration

### 1. Cloudflare Setup
1. Add domain to Cloudflare
2. Configure DNS records
3. Enable proxy for A records
4. Configure SSL/TLS settings

### 2. Image Optimization
```javascript
// Configure image optimization in vite.config.js
export default defineConfig({
  plugins: [
    viteImageOptimizer({
      png: {
        quality: 80,
      },
      jpeg: {
        quality: 80,
      },
    }),
  ],
});
```

## Monitoring Setup

### 1. Sentry Error Tracking
```javascript
// Initialize Sentry
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  integrations: [
    new Sentry.BrowserTracing(),
    new Sentry.Replay(),
  ],
  tracesSampleRate: 0.1,
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
});
```

### 2. PostHog Analytics
```javascript
// Initialize PostHog
import posthog from 'posthog-js';

posthog.init(process.env.POSTHOG_API_KEY, {
  api_host: 'https://app.posthog.com',
});
```

## Performance Optimization

### 1. Frontend Optimization
- Enable compression
- Optimize images
- Minify CSS/JS
- Use CDN for static assets

### 2. Backend Optimization
- Enable response caching
- Use Redis for session storage
- Optimize database queries
- Enable HTTP/2

### 3. Database Optimization
- Add proper indexes
- Use connection pooling
- Enable query caching
- Regular maintenance

## Security Configuration

### 1. Security Headers
```javascript
// Add security headers in middleware
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Content-Security-Policy', "default-src 'self'");
  next();
});
```

### 2. Rate Limiting
```javascript
import { rateLimiter } from './middleware/rateLimiter.ts';

app.use('/api/', rateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
}));
```

### 3. CORS Configuration
```javascript
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
  credentials: true,
}));
```

## Backup Strategy

### 1. Database Backups
```bash
# Set up automated backups
crontab -e

# Add backup job
0 2 * * * turso db backup create your-database-name
```

### 2. File Backups
```bash
# Backup uploaded files
aws s3 sync /app/uploads s3://your-backup-bucket/uploads
```

## Scaling Considerations

### 1. Horizontal Scaling
- Use load balancer
- Deploy multiple instances
- Share session storage (Redis)
- Use database read replicas

### 2. Vertical Scaling
- Increase server resources
- Optimize application performance
- Use caching strategies
- Monitor resource usage

### 3. Auto-scaling
```yaml
# Kubernetes auto-scaling
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: app-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: app
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

## Post-Deployment Checklist

### 1. Functionality Testing
- [ ] User registration/login
- [ ] Gift creation/editing
- [ ] Recipient management
- [ ] Payment processing
- [ ] Email notifications
- [ ] AI recommendations

### 2. Performance Testing
- [ ] Page load times
- [ ] API response times
- [ ] Database query performance
- [ ] Image loading speed
- [ ] Mobile responsiveness

### 3. Security Testing
- [ ] SSL certificate validation
- [ ] Security headers check
- [ ] Rate limiting test
- [ ] Input validation test
- [ ] Authentication test

### 4. Monitoring Setup
- [ ] Error tracking active
- [ ] Performance monitoring
- [ ] Uptime monitoring
- [ ] Alert configuration
- [ ] Backup verification

## Troubleshooting

### Common Issues
1. **Database Connection**
   - Check DATABASE_URL format
   - Verify network connectivity
   - Check authentication token

2. **SSL Certificate**
   - Verify certificate validity
   - Check domain configuration
   - Update certificate if expired

3. **Performance Issues**
   - Check server resources
   - Optimize database queries
   - Enable caching
   - Use CDN for static assets

4. **Authentication Issues**
   - Verify JWT secret
   - Check session configuration
   - Validate CORS settings

### Support Resources
- Documentation: https://docs.ethicalgifts.app
- Community: https://community.ethicalgifts.app
- Support: support@ethicalgifts.app
- Status: https://status.ethicalgifts.app

## Maintenance Schedule

### Daily
- Monitor error logs
- Check performance metrics
- Verify backups

### Weekly
- Update dependencies
- Review security alerts
- Optimize database

### Monthly
- Security audit
- Performance review
- Backup test
- Update documentation

### Quarterly
- Infrastructure review
- Capacity planning
- Security assessment
- Disaster recovery test