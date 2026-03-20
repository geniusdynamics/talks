---
theme: bricks
background: https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1920&q=80
title: "Hardening the VPS Stack"
info: |
  Docker Security & DevOps Workflows for Standard VPS
  MMU DevOps Meetup - 21st March 2026
drawings:
  persist: false
transition: slide-left
duration: 45min
---

layout: cover

# Hardening the VPS Stack

**Docker Security & DevOps Workflows for Standard VPS**

MMU DevOps Meetup | March 2026

---

# Agenda

- Phase 1: Initial VPS Hardening (The Host Layer)
- Phase 2: Docker Infrastructure Security
- Phase 3: DevOps and CI/CD Workflows
- Phase 4: Observability and Monitoring

---

layout: section

# Phase 1

## Initial VPS Hardening (The Host Layer)

---

# The Vulnerable First Minutes

**When deploying a VPS (Contabo, Hetzner, DigitalOcean, etc.):**

- Initial setup is the most vulnerable period
- Network DDoS protection is provided (if available)
- **User is entirely responsible for internal OS security**

**Common Attack Vectors:**
- Port 22 constantly scanned
- Default root passwords exploited
- Unpatched vulnerabilities exposed

---

# SSH Hardening Checklist

<div class="grid grid-cols-2 gap-4">

<div>

```bash
# 1. Generate Ed25519 SSH key
ssh-keygen -t ed25519 -C "your_email@example.com"

# 2. Copy key to server
ssh-copy-id -i ~/.ssh/id_ed25519.pub -p 52231 user@server

# 3. Disable password authentication
sudo sed -i 's/PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config

# 4. Disable root login
sudo sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config

# 5. Change default port
sudo sed -i 's/#Port 22/Port 52231/' /etc/ssh/sshd_config

# 6. Restart SSH
sudo systemctl restart sshd
```

</div>

<div>

## Key SSH Settings

| Parameter | Value | Purpose |
|-----------|-------|---------|
| PermitRootLogin | no | Force sudo usage |
| PasswordAuthentication | no | Key-only access |
| Port | 52231 | Filter automated scanners |
| MaxAuthTries | 3 | Limit brute force |

</div>

</div>

---

# Network Defense with UFW

**"Default-Deny" Policy - The Security Baseline**

```bash
# Set default policies
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow essential ports only
sudo ufw allow 52231/tcp   # SSH (custom port)
sudo ufw allow 80/tcp      # HTTP
sudo ufw allow 443/tcp     # HTTPS

# Enable firewall
sudo ufw enable

# Verify configuration
sudo ufw status verbose
```

---

# Automated Intrusion Prevention with Fail2Ban

```bash
# Install Fail2Ban
sudo apt update && sudo apt install fail2ban -y

# Configure jail.local
sudo tee /etc/fail2ban/jail.local << EOF
[DEFAULT]
bantime  = 1h
findtime = 10m
maxretry = 3
ignoreip = 127.0.0.1/8

[sshd]
enabled  = true
port     = 52231
maxretry = 3
EOF

# Restart service
sudo systemctl enable fail2ban
sudo systemctl restart fail2ban
```

**Fail2Ban automatically bans IPs after failed login attempts.**

---

# Auto-Patching with Unattended-Upgrades

```bash
# Install unattended-upgrades
sudo apt install unattended-upgrades -y
sudo dpkg-reconfigure -plow unattended-upgrades
```

```bash
# /etc/apt/apt.conf.d/50unattended-upgrades
Unattended-Upgrade::Allowed-Origins {
    "${distro_id}:${distro_codename}-security";
};

# Auto-reboot for kernel updates
Unattended-Upgrade::Automatic-Reboot "true";
Unattended-Upgrade::Automatic-Reboot-Time "03:00";
```

**Schedule reboots at quiet times (e.g., 3 AM).**

---

layout: section

# Phase 2

## Docker Infrastructure Security

---

# Securing Docker Images

**The security of a container is only as strong as its base image.**

## Key Principles:

1. **Minimal Base Images** - alpine, distroless, or scratch
2. **Pin Versions** - Never use `:latest` tag
3. **Multi-Stage Builds** - Build tools stay out of production
4. **Non-Root Users** - Never run as root inside containers

---

# Vulnerable vs Hardened Dockerfile

<div class="grid grid-cols-2 gap-4">

<div>

## Vulnerable Dockerfile

```dockerfile
FROM ubuntu:latest
RUN apt-get update && apt-get install -y curl wget
USER root
COPY . /app
CMD ["bash"]
```

**Problems:**
- Large attack surface
- :latest tag unpredictable
- Running as root
- Build tools in production

</div>

<div>

## Hardened Dockerfile

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine
RUN addgroup -S app && adduser -S app -G app
WORKDIR /app
COPY --from=builder --chown=app:app /app .
USER app
CMD ["node", "index.js"]
```

</div>

</div>

---

# Rootless Containers & Runtime Security

```bash
# Install Docker in rootless mode
curl -fsSL https://get.docker.com/rootless | sh

# Run container with security options
docker run -d \
  --read-only \
  --user node \
  --security-opt=no-new-privileges \
  --cap-drop ALL \
  --tmpfs /tmp:rw,noexec,size=64m \
  myapp:latest
```

**Runtime Security Options:**
| Flag | Purpose |
|------|---------|
| `--read-only` | Prevent filesystem modifications |
| `--user node` | Run as non-root |
| `--cap-drop ALL` | Drop all Linux capabilities |
| `--security-opt=no-new-privileges` | Prevent privilege escalation |

---

# Vulnerability Scanning

**Trivy** - Comprehensive vulnerability scanner

```bash
# Install Trivy
curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh

# Scan an image
trivy image myapp:latest

# Scan for critical vulnerabilities only
trivy image --severity HIGH,CRITICAL myapp:latest
```

**Grype** - Fast SBOM-first scanner

```bash
# Install Grype
curl -sSfL https://raw.githubusercontent.com/anchore/grype/main/install.sh | sh

# Scan and generate SBOM
grype myapp:latest
```

---

layout: section

# Phase 3

## DevOps and CI/CD Workflows

---

# Zero-Touch Deployment with GitHub Actions

**Automate deployments on every push to main**

```yaml
# .github/workflows/deploy.yml
name: Deploy to VPS

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /opt/myapp
            docker compose pull
            docker compose up -d
```

---

# Securing Your CI/CD Pipeline

**GitHub Secrets** - Never hardcode sensitive data

| Secret | Purpose |
|--------|---------|
| VPS_HOST | Server IP address |
| VPS_USER | SSH username |
| SSH_PRIVATE_KEY | Key for authentication |

**Deploy Keys** - Read-only repository access

```bash
# Generate deploy key
ssh-keygen -t ed25519 -f deploy_key -N ""

# Add public key to GitHub repo (read-only)
# Store private key as GitHub Secret
```

**Principle:** Limit blast radius if server is compromised

---

# Docker Compose for Production

```yaml
# docker-compose.prod.yml
services:
  app:
    build:
      context: .
      dockerfile: Dockerfile.prod
    image: myapp:latest
    restart: unless-stopped
    user: "1000:1000"
    read_only: true
    security_opt:
      - no-new-privileges:true
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
    depends_on:
      - app
```

---

layout: section

# Phase 4

## Observability and Monitoring

---

# Real-Time Metrics with Netdata

**Feather-light, per-second metrics for VPS**

```bash
# Install Netdata
curl -fsSL https://get.netdata.cloud/kickstart.sh | sh
```

**What Netdata monitors:**
- CPU usage and per-core stats
- RAM and swap utilization
- Network traffic and bandwidth
- Disk I/O and space
- Docker container metrics
- Nginx/Apache statistics

**Access:** `http://your-vps:19999`

---

# Uptime Monitoring with Uptime Kuma

**Self-hosted status page with alerts**

```bash
# Install Uptime Kuma
docker run -d \
  --name uptime-kuma \
  -p 3001:3001 \
  -v uptime-kuma:/app/data \
  --restart unless-stopped \
  louislam/uptime-kuma:latest
```

**Features:**
- Status page for your services
- Alerts via Slack, Discord, Telegram, Email
- Heartbeat monitoring (SSL, HTTP, TCP, DNS)
- Multi-location checks

**Access:** `http://your-vps:3001`

---

# Complete Stack Overview

**Phase 1: VPS Hardening**
- UFW Firewall (Default Deny)
- Fail2Ban (Intrusion Prevention)
- Unattended-Upgrades (Auto-Patching)

**Phase 2: Docker Security**
- Minimal base images
- Rootless containers
- Trivy/Grype scanning

**Phase 3: CI/CD Pipeline**
- GitHub Actions
- SSH secrets
- Docker Compose

**Phase 4: Monitoring**
- Netdata (metrics)
- Uptime Kuma (status)

---
v
layout: section

---

layout: center
class: text-center

# Key Takeaways

1. **Host Layer:** UFW default-deny, Fail2Ban, auto-patching
2. **Container Security:** Minimal images, non-root users, vulnerability scanning
3. **CI/CD:** GitHub Actions with SSH secrets, deploy keys
4. **Monitoring:** Netdata + Uptime Kuma for full visibility

---

layout: quote

# "Security is not a product, but a process. It's not an add-on, but a foundation."

---

# Resources

**Learning:**
- Docker Security Best Practices
- OWASP Top 10

**Tools:**
- Trivy & Grype (scanning)
- Netdata (metrics)
- Uptime Kuma (monitoring)

**Implementation Checklist:**
- [ ] SSH key-only authentication
- [ ] UFW default-deny policy
- [ ] Fail2Ban configured
- [ ] Docker non-root containers
- [ ] Trivy in CI/CD pipeline
- [ ] Netdata deployment
- [ ] Uptime Kuma status page

---

layout: center
class: text-center

# Thank You


