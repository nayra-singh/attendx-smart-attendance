# Deployment Guide — AttendX

This guide covers deploying AttendX to production environments.

---

## 1. Option A: Vercel (Recommended)

### Prerequisites
- Vercel account (vercel.com)
- GitHub repository with push access
- Managed PostgreSQL provider (Neon, Supabase, Aiven, etc.)

### Steps

1. **Push to GitHub:**
```bash
git remote add origin https://github.com/YOUR_USERNAME/attendx-smart-attendance.git
git push -u origin main
```

2. **Import to Vercel:**
   - Go to https://vercel.com/new
   - Import the GitHub repository
   - Framework preset: **Next.js**
   - Root directory: `./` (default)

3. **Set Environment Variables:**
   | Variable | Value | Notes |
   |----------|-------|-------|
   | `DATABASE_URL` | `postgresql://user:pass@host:5432/db?schema=public` | From managed PostgreSQL provider |
   | `AUTH_SECRET` | 64-char hex string | Generate with `openssl rand -hex 32` |
   | `NODE_ENV` | `production` | Set automatically by Vercel |

4. **Build Settings** (auto-detected):
   - Build command: `npm run build`
   - Output directory: `.next`
   - Install command: `npm ci`

5. **Database Migration:**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Run migration from local machine pointing to production DB
   DATABASE_URL="your-production-url" npx prisma migrate deploy
   DATABASE_URL="your-production-url" npx tsx prisma/seed.ts
   ```

6. **Deploy:**
   - Vercel auto-deploys on every push to `main`
   - Or trigger manually: `vercel --prod`

### Production Domain

- Custom domain: Settings → Domains → Add `attendx.youruniversity.edu`
- Automatic HTTPS via Vercel (Let's Encrypt)
- Default: `https://attendx-smart-attendance.vercel.app`

---

## 2. Option B: Self-Hosted (Docker)

### Prerequisites
- Linux server (Ubuntu 22.04+ recommended)
- Docker 24+ and Docker Compose v2+
- Domain name with DNS pointing to server IP
- Reverse proxy (Caddy, Nginx, or Traefik)

### 2.1 Server Preparation

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
# Log out and back in

# Install Docker Compose (if not bundled)
sudo apt install docker-compose-plugin

# Create project directory
mkdir -p /opt/attendx && cd /opt/attendx
```

### 2.2 Clone & Configure

```bash
git clone https://github.com/YOUR_USERNAME/attendx-smart-attendance.git .
cp .env.example .env

# Generate secure secret
echo "AUTH_SECRET=$(openssl rand -hex 32)" >> .env
echo "NODE_ENV=production" >> .env

# Edit .env with production database settings
nano .env
```

### 2.3 Production docker-compose.yml

Create `docker-compose.prod.yml`:

```yaml
version: "3.8"

services:
  postgres:
    image: postgres:17-alpine
    restart: unless-stopped
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      POSTGRES_USER: ${DB_USER:-attendx}
      POSTGRES_PASSWORD: ${DB_PASSWORD:?required}
      POSTGRES_DB: ${DB_NAME:-attendx_db}
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USER:-attendx}"]
      interval: 10s
      timeout: 5s
      retries: 5

  app:
    build:
      context: .
      dockerfile: Dockerfile
      args:
        - DATABASE_URL=postgresql://${DB_USER:-attendx}:${DB_PASSWORD:?required}@postgres:5432/${DB_NAME:-attendx_db}?schema=public
    restart: unless-stopped
    ports:
      - "127.0.0.1:3000:3000"
    environment:
      DATABASE_URL: postgresql://${DB_USER:-attendx}:${DB_PASSWORD:?required}@postgres:5432/${DB_NAME:-attendx_db}?schema=public
      AUTH_SECRET: ${AUTH_SECRET:?required}
      NODE_ENV: production
    depends_on:
      postgres:
        condition: service_healthy

  migrate:
    build:
      context: .
      dockerfile: Dockerfile
    entrypoint: ["npx", "prisma", "migrate", "deploy"]
    environment:
      DATABASE_URL: postgresql://${DB_USER:-attendx}:${DB_PASSWORD:?required}@postgres:5432/${DB_NAME:-attendx_db}?schema=public
    depends_on:
      postgres:
        condition: service_healthy

volumes:
  postgres_data:
```

### 2.4 Set Up Reverse Proxy (Caddy)

Create `Caddyfile`:

```
attendx.youruniversity.edu {
    reverse_proxy 127.0.0.1:3000

    header {
        Strict-Transport-Security "max-age=63072000; includeSubDomains; preload"
        X-Content-Type-Options "nosniff"
        X-Frame-Options "DENY"
        Referrer-Policy "strict-origin-when-cross-origin"
    }

    encode gzip

    log {
        output file /var/log/caddy/attendx.log
    }
}
```

Start Caddy:

```bash
docker run -d \
  --name caddy \
  --restart unless-stopped \
  -p 80:80 \
  -p 443:443 \
  -v $PWD/Caddyfile:/etc/caddy/Caddyfile \
  -v caddy_data:/data \
  -v caddy_config:/config \
  caddy:2
```

### 2.5 Deploy

```bash
# Pull latest code
git pull

# Run migrations
docker compose -f docker-compose.prod.yml run --rm migrate

# Seed (first time only)
docker compose -f docker-compose.prod.yml run --rm app npx tsx prisma/seed.ts

# Build and start
docker compose -f docker-compose.prod.yml up -d --build app

# Check logs
docker compose -f docker-compose.prod.yml logs -f app
```

### 2.6 Backup Strategy

```bash
# Backup database
docker exec attendx-postgres pg_dump -U attendx attendx_db > backup_$(date +%Y%m%d).sql

# Restore
cat backup_20260727.sql | docker exec -i attendx-postgres psql -U attendx attendx_db

# Automate with cron (daily)
0 2 * * * cd /opt/attendx && docker exec attendx-postgres pg_dump -U attendx attendx_db > backups/daily_$(date +\%Y\%m\%d).sql && find backups/ -type f -mtime +30 -delete
```

---

## 3. Option C: Cloud VM (Manual)

### 3.1 Provision

| Provider | Recommended Spec | Est. Cost |
|----------|-----------------|-----------|
| AWS t3.medium | 2 vCPU, 4GB RAM | ~$30/mo |
| DigitalOcean Basic | 2 vCPU, 4GB RAM | ~$24/mo |
| Hetzner CX22 | 2 vCPU, 4GB RAM | ~$8/mo |
| Oracle Cloud Free | 4 vCPU, 24GB RAM | Free (always-free tier) |

### 3.2 Install Stack

```bash
# Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt install -y nodejs

# PostgreSQL 17
sudo apt install -y postgresql postgresql-contrib

# PM2 (process manager)
npm install -g pm2

# Nginx
sudo apt install -y nginx certbot python3-certbot-nginx
```

### 3.3 Configure PostgreSQL

```bash
sudo -u postgres psql
CREATE USER attendx WITH PASSWORD 'strong-password';
CREATE DATABASE attendx_db OWNER attendx;
\q

# Allow password auth
sudo sed -i 's/local   all             all                                     peer/local   all             all                                     md5/' /etc/postgresql/17/main/pg_hba.conf
sudo systemctl restart postgresql
```

### 3.4 Deploy Application

```bash
cd /opt
git clone https://github.com/YOUR_USERNAME/attendx-smart-attendance.git
cd attendx-smart-attendance
npm ci
cp .env.example .env
nano .env  # Set DATABASE_URL and AUTH_SECRET
npx prisma generate
npx prisma migrate deploy
npm run build

# Start with PM2
pm2 start npm --name "attendx" -- start
pm2 save
pm2 startup  # Follow prompts to enable on boot
```

### 3.5 Configure Nginx

```nginx
server {
    listen 80;
    server_name attendx.youruniversity.edu;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name attendx.youruniversity.edu;

    ssl_certificate /etc/letsencrypt/live/attendx.youruniversity.edu/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/attendx.youruniversity.edu/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Increase body size for CSV uploads
    client_max_body_size 10M;

    # Security headers
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    access_log /var/log/nginx/attendx.access.log;
    error_log /var/log/nginx/attendx.error.log;
}
```

Enable SSL:

```bash
sudo certbot --nginx -d attendx.youruniversity.edu
```

---

## 4. Environment Variable Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | ✅ Yes | — | PostgreSQL connection string |
| `AUTH_SECRET` | ✅ Yes | — | Random 64-char hex string for JWT signing |
| `NODE_ENV` | No | `development` | Set to `production` in production |
| `PORT` | No | `3000` | HTTP port for standalone mode |

> ⚠️ Generate `AUTH_SECRET` with:
> ```bash
> openssl rand -hex 32
> # Or in Node.js:
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

---

## 5. Database Providers (Managed PostgreSQL)

| Provider | Free Tier | Connection Pooling | Notes |
|----------|-----------|-------------------|-------|
| Neon | 0.5GB, always-free | Yes (PgBouncer) | Serverless, auto-pause |
| Supabase | 500MB, always-free | Yes (PgBouncer) | Includes dashboard |
| Aiven | 5GB, 30-day trial | Manual config | Full managed service |
| Railway | $5/mo | Yes | Simple deploy |
| Render | 1GB, $7/mo | No | Includes static IP |

**Recommended for Vercel:** Neon or Supabase (low latency, connection pooling)

---

## 6. Monitoring & Maintenance

### Health Check Endpoint

Configure your monitoring tool (UptimeRobot, Better Uptime, etc.) to check:

```
GET https://attendx.yourdomain.com/api/auth/me
```

Expected response (unauthenticated — confirms server is running):
```json
{ "success": false, "message": "Unauthorized" }
```

### Logging

| Platform | Tool | Configuration |
|----------|------|---------------|
| Vercel | Built-in | Logs in Vercel Dashboard |
| Docker | `docker logs` | `docker compose logs -f app` |
| Linux (PM2) | PM2 logs | `pm2 logs attendx` |
| Centralised | Loki + Promtail | Deploy as sidecar container |

### Alerts

Set up alerts for:

| Metric | Threshold | Action |
|--------|-----------|--------|
| HTTP 5xx rate | >1% of requests | Check server logs |
| DB connections | >80% of max | Increase pool or scale |
| Disk usage | >85% | Clean old backups or resize |
| SSL expiry | <30 days | Auto-renew certbot |

### Updating

```bash
# Vercel
git push  # Auto-deploys

# Docker
git pull
docker compose -f docker-compose.prod.yml down
docker compose -f docker-compose.prod.yml up -d --build

# PM2
git pull
npm ci
npx prisma generate
npx prisma migrate deploy
npm run build
pm2 restart attendx
```

---

## 7. Security Checklist for Production

- [ ] `AUTH_SECRET` is set to a long random value (not the default)
- [ ] PostgreSQL is not exposed to the internet (use private networking)
- [ ] HTTPS is enforced (certbot / Vercel auto-SSL)
- [ ] Database backups are configured and tested
- [ ] Rate limiting is active (login: 10 req/min per IP)
- [ ] Security headers verified: `curl -I https://yourdomain.com`
- [ ] All passwords changed from defaults
- [ ] ESP32 devices registered with unique API keys
- [ ] `.env` is excluded from version control
- [ ] `config.h` is excluded from version control (see `.gitignore`)
- [ ] CSP header is correct for your deployment (check `next.config.ts`)
- [ ] Regular dependency updates: `npm audit`
