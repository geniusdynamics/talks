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

# Hardening the VPS Stack

<div v-motion :initial="{ opacity: 0, y: 50 }" :enter="{ opacity: 1, y: 0, transition: { duration: 500 } }">

**Docker Security & DevOps Workflows for Standard VPS**

</div>

<div v-motion :initial="{ opacity: 0 }" :enter="{ opacity: 1, transition: { delay: 300, duration: 500 } }">

MMU DevOps Meetup | March 2026

</div>

<div v-motion :initial="{ opacity: 0 }" :enter="{ opacity: 1, transition: { delay: 400, duration: 500 } }">
Presentation By: Kemboi Elvis
</div>
---

# Agenda

<div v-motion :initial="{ opacity: 0, x: -50 }" :enter="{ opacity: 1, x: 0, transition: { stagger: 150 } }">

<v-clicks>

- Phase 1: Initial VPS Hardening (The Host Layer)
- Phase 2: Docker/Podman Infrastructure Security
- Phase 3: DevOps and CI/CD Workflows
- Phase 4: Observability and Monitoring

</v-clicks>

</div>

---
layout: section
---
# Delineating Security "of" and "in" the Cloud
---

**Understanding Cloud Security Boundaries**
| **Cloud Component**                   | **Provider Responsibility** | **Customer Responsibility** |
|-----------------------------------------|-------------------------|-------------------------|
| Physical Data Center Security           | Always                  | Never                   |
| Hardware and Infrastructure             | Always                  | Never                   |
| Virtualization Layer / Hypervisor       | Always                  | Never                   |
| Guest Operating System & Patching       | No (in IaaS)            | Yes (in IaaS)           |
| Application Logic & Code                | Never                   | Always                  |
| Identity & Access Management (IAM)      | Provides Framework      | Configures & Manages    |
| Customer Data & Encryption              | Never                   | Always                  |
| Network Traffic (Security Groups)       | Provides Infrastructure | Configures Rules        |


---
layout: section
---
# Phase 1

<div v-motion :initial="{ opacity: 0, y: 30 }" :enter="{ opacity: 1, y: 0, transition: { duration: 400 } }">

## Initial VPS Hardening (The Host Layer)

</div>

---

# The Vulnerable First Minutes

**When deploying a VPS :**

<v-clicks>

- Initial setup is the most vulnerable period
- Network DDoS protection is provided (if available)
- **User is entirely responsible for internal OS security**

</v-clicks>

**Common Attack Vectors:**

<v-clicks>

- Port 22 constantly scanned
- Default root passwords exploited
- Unpatched vulnerabilities exposed

</v-clicks>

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

<div class="overflow-y-auto max-h-[400px]">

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
---
# Phase 2

<div v-motion :initial="{ opacity: 0, y: 30 }" :enter="{ opacity: 1, y: 0, transition: { duration: 400 } }">

## Docker Infrastructure Security

</div>

---

# Securing Docker Images

**The security of a container is only as strong as its base image.**

## Key Principles:

<v-clicks>

1. **Minimal Base Images** - alpine, distroless, or scratch
2. **Pin Versions** - Never use `:latest` tag
3. **Multi-Stage Builds** - Build tools stay out of production
4. **Non-Root Users** - Never run as root inside containers

</v-clicks>

---

# Vulnerable vs Hardened Dockerfile

<div class="grid grid-cols-2 gap-4">

<div class="overflow-y-auto max-h-[420px]">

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

<div class="overflow-y-auto max-h-[420px]">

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

**Key Insight:** Moving to containers shifts more responsibility to you - securing the container runtime, images, and orchestration is now your job.
---

# Rootless Containers & Runtime Security

## Docker Rootless Mode

<div class="overflow-y-auto max-h-[280px]">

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

</div>
---

## Podman - Native Rootless Container Engine

**Podman** is a drop-in Docker replacement that runs rootless by default - no daemon required!

<div class="overflow-y-auto max-h-[200px]">

```bash
# Install Podman (available in most distros)
sudo apt install podman -y

# Run rootless by default (no special setup needed)
podman run -d --read-only --user node myapp:latest

# Or run as a service (systemd)
sudo podman system generate systemd --name app > /etc/systemd/system/app.service
```



</div>
---
canvasWidth: 1000
---

## Podman Advantages
- Runs rootless by default - no daemon overhead
- Pod-compatible with Kubernetes
- Full Docker CLI compatibility
- Better security posture (no privileged daemon)

---

## Runtime Security Options :

| **Flag** | **Purpose** |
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


---
layout: section
---
# Phase 3

<div v-motion :initial="{ opacity: 0, y: 30 }" :enter="{ opacity: 1, y: 0, transition: { duration: 400 } }">

## DevOps and CI/CD Workflows

</div>

---
canvasHeight: 400
---
# Zero-Touch Deployment with GitHub Actions

**Automate deployments on every push to main**
<div class="overflow-y-auto max-h-[300px]">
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
</div>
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

<div class="overflow-y-auto max-h-[400px]">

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

</div>

---
layout: section
---

# Phase 4

<div v-motion :initial="{ opacity: 0, y: 30 }" :enter="{ opacity: 1, y: 0, transition: { duration: 400 } }">

## Observability and Monitoring

</div>

---

# Real-Time Metrics with Netdata

**Feather-light, per-second metrics for VPS**

```bash
# Install Netdata
curl -fsSL https://get.netdata.cloud/kickstart.sh | sh
```

**What Netdata monitors:**

<v-clicks>

- CPU usage and per-core stats
- RAM and swap utilization
- Network traffic and bandwidth
- Disk I/O and space
- Docker container metrics
- Nginx/Apache statistics

</v-clicks>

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

<v-clicks>

- Status page for your services
- Alerts via Slack, Discord, Telegram, Email
- Heartbeat monitoring (SSL, HTTP, TCP, DNS)
- Multi-location checks

</v-clicks>

**Access:** `http://your-vps:3001`

---

# Complete Stack Overview

<div class="overflow-y-auto max-h-[400px]">

<v-clicks>

**Phase 1: VPS Hardening**
- UFW Firewall (Default Deny)
- Fail2Ban (Intrusion Prevention)
- Unattended-Upgrades (Auto-Patching)

**Phase 2: Docker/Podman Security**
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

</v-clicks>

</div>

---
layout: center
class: text-center
---

# Key Takeaways

<div v-motion :initial="{ opacity: 0, scale: 0.8 }" :enter="{ opacity: 1, scale: 1, transition: { stagger: 200 } }">

<v-clicks>

1. **Host Layer:** UFW default-deny, Fail2Ban, auto-patching
2. **Container Security:** Minimal images, non-root users, vulnerability scanning
3. **CI/CD:** GitHub Actions with SSH secrets, deploy keys
4. **Monitoring:** Netdata + Uptime Kuma for full visibility

</v-clicks>

</div>

---
layout: quote
---

<div v-motion :initial="{ opacity: 0, scale: 0.9 }" :enter="{ opacity: 1, scale: 1, transition: { duration: 600 } }">

# "Security is not a product, but a process. It's not an add-on, but a foundation."

</div>

---

# Resources

<div class="grid grid-cols-2 gap-4">

<div v-motion :initial="{ opacity: 0, x: -30 }" :enter="{ opacity: 1, x: 0, delay: 100 }">

**Learning:**
- Docker Security Best Practices
- OWASP Top 10
</div>

<div v-motion :initial="{ opacity: 0, x: 30 }" :enter="{ opacity: 1, x: 0, delay: 200 }">

**Tools:**
- Trivy & Grype (scanning)
- Netdata (metrics)
- Uptime Kuma (monitoring)

</div>

</div>

<v-click>

**Implementation Checklist:**
</v-click>

<v-clicks>

- [x] SSH key-only authentication
- [x] UFW default-deny policy
- [x] Fail2Ban configured
- [x] Docker/Podman non-root containers
- [x] Trivy in CI/CD pipeline
- [x] Netdata deployment
- [x] Uptime Kuma status page

</v-clicks>

---
layout: center
class: text-center
---
<div v-motion :initial="{ opacity: 0, scale: 0.5 }" :enter="{ opacity: 1, scale: 1, transition: { duration: 500 } }">

# Thank You

</div>


