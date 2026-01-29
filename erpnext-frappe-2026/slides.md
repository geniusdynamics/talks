---
theme: 'seriph'
class: 'text-center'
highlighter: 'shiki'
lineNumbers: false
info: |
  ## ERPNext on NethServer 8
  The Most Agile ERP on the Planet
draw:
  -
    type: 'line'
    x1: 300
    y1: 500
    x2: 660
    y2: 500
    color: '#42b983'
    width: 3
---

# ERPNext on NethServer 8

### The Most Agile ERP on the Planet

**Presented by: GeniusDynamics**

**January 2026**

---
layout: two-cols
---

## Introduction

### What is NethServer 8?

- An open-source, modular business platform.
- Focuses on security, simplicity, and interoperability.
- Built on the robust and secure foundation of Red Hat Enterprise Linux.
- Provides a unified interface for managing various services.

::right::

### What is ERPNext?

- A powerful, 100% open-source ERP system.
- Built on the flexible and extensible Frappe Framework.
- Offers a wide range of modules to manage all aspects of a business.
- Trusted by thousands of companies worldwide.

---
layout: default
---

## The "Why": Motivation & Goals

### The Challenge
Traditional ERP deployments can be complex, time-consuming, and require specialized expertise. This can be a significant barrier for small and medium-sized businesses.

### The Solution
Integrate ERPNext with NethServer 8 to provide a **simple, secure, and scalable** ERP solution that can be deployed and managed with ease.

### Our Goal
Make ERPNext accessible to the wider NethServer community and provide a best-in-class, integrated experience.

---
layout: two-cols
---

## Architecture Overview

The integration is designed to be **native to the NethServer 8 environment**, leveraging its core strengths.

### Key Architectural Principles

- **Containerized:** ERPNext runs in isolated `podman` containers.
- **Modular:** A NethServer 8 module for easy installation and configuration.
- **Service-Oriented:** Broken down into `systemd` services for better management.
- **Automated:** The entire lifecycle is automated, from installation to updates.

::right::

<div class="h-80 overflow-auto">

```mermaid
graph LR
    A[UI] --> B{Module};
    B --> C{Actions};
    C --> D[Podman];
    D --> E(Pod);
    subgraph ERPNext Pod
        direction LR
        E --> F[frappe];
        E --> G[gunicorn];
        E --> H[redis];
        E --> I[mariadb];
    end

    style F fill:#f9f,stroke:#333,stroke-width:2px
    style G fill:#f9f,stroke:#333,stroke-width:2px
    style H fill:#f9f,stroke:#333,stroke-width:2px
    style I fill:#f9f,stroke:#333,stroke-width:2px
```
</div>
*A simplified diagram of the architecture.*

---

## Key Feature: The Dynamic Docker Image

This is the cornerstone of our integration, providing unparalleled flexibility.

### What is it?
A system that dynamically builds a custom ERPNext Docker image with any combination of Frappe apps.

### How it works?
Users simply define the apps in a `apps.json` file. The module then automatically:
1.  Fetches the latest ERPNext base image.
2.  Builds a new image with the specified apps.
3.  Tags it as a drop-in replacement.

### Why it's a game-changer:
- **Ultimate Flexibility:** Install any app from the vast Frappe ecosystem.
- **Always Up-to-date:** Get the latest features and security fixes.
- **Reproducible Builds:** Ensure consistent and reliable deployments.

## Deep Dive: The Dynamic Build Process

A closer look at how the magic happens.

### 1. Configuration
The user specifies the desired apps in the NethServer 8 UI, which generates an `apps.json` file.
```json
[
  {
    "name": "my-custom-app",
    "url": "https://github.com/my-org/my-custom-app.git"
  }
]
```

### 2. Build Trigger
The `configure-module` action is triggered, which starts the build process.

### 3. The Build Script
A bash script (`30build_docker_image`) orchestrates the build, using `podman build` to create the new image.

::right::

### 4. The Dockerfile
The `Dockerfile` uses a multi-stage build to install the apps and create a clean, production-ready image.
```dockerfile
# Snippet from the Dockerfile
ARG APPS_JSON_BASE64
RUN bench init --apps_path=/opt/frappe/apps.json ...
```

### 5. Seamless Replacement
The newly built image is tagged to match the original `frappe/erpnext` image, making it a transparent replacement.

---

## Seamless Installation & Configuration

A user-friendly experience is a top priority.

### "No-CLI" Deployment
The entire installation and configuration process is handled through the NethServer 8 web interface.

<ul>
  <li><strong>Wizard-like setup:</strong> Users are guided through the process with clear instructions.</li>
  <li><strong>No command-line expertise required:</strong> Anyone can deploy a fully functional ERPNext instance in minutes.</li>
  <li><strong>Automated configuration:</strong> The module handles all the complex configuration tasks automatically.</li>
</ul>

*(Suggestion: A screenshot of the NethServer 8 UI showing the ERPNext installation wizard would be very effective here.)*

---
layout: default
---

## A Look "Under the Hood"

For those who like to see how the engine works.

### The `imageroot` Directory
This is the heart of the integration, containing all the necessary files and scripts.

<ul>
  <li><strong>`actions/`</strong>: Scripts for module actions like `install`, `configure`, and `remove`.</li>
  <li><strong>`systemd/user/`</strong>: `systemd` service files for managing the ERPNext processes.</li>
  <li><strong>`bin/`</strong>: Helper scripts and executables.</li>
  <li><strong>`etc/`</strong>: Configuration file templates.</li>
  <li><strong>`events/`</strong>: Scripts that respond to system events.</li>
</ul>

This structure follows NethServer 8 best practices, ensuring a clean and maintainable integration.

---
layout: default
---

## Future Roadmap

We are committed to the long-term development of this integration.

### Planned Features

<ul>
  <li><strong>Internal Backup Services:</strong> A simple, one-click solution for backing up and restoring ERPNext data.</li>
  <li><strong>Standalone App Installations:</strong> The ability to install and manage Frappe apps as individual NethServer modules.</li>
  <li><strong>Enhanced UI:</strong> Further improvements to the user interface for a more intuitive experience.</li>
  <li><strong>Deeper Integration:</strong> Tighter integration with other NethServer modules like email and user authentication.</li>
</ul>

---
layout: two-cols
---

## Call to Action & Collaboration

We believe this project has the potential to bring ERPNext to a whole new audience, and we would love to work with the Frappe team to make it even better.

### We are seeking:
<ul>
  <li><strong>Feedback:</strong> Your thoughts and suggestions on our approach and implementation.</li>
  <li><strong>Collaboration:</strong> Opportunities to work together on development, documentation, and promotion.</li>
</ul>

::right::

### Opportunities for the Frappe Team:
<ul>
  <li><strong>Expand Your Reach:</strong> Introduce ERPNext to the established NethServer community.</li>
  <li><strong>Simplify Deployments:</strong> Offer a new, simplified deployment option for your users.</li>
  <li><strong>Official Support:</strong> Consider making this an officially supported deployment method.</li>
</ul>

---
layout: center
class: "text-center"
---

## Thank You & Questions

<div class="grid grid-cols-2 gap-4">
<div>

### Thank you for your time and consideration.

**Contact:**
*   **GeniusDynamics**
*   [geniusdynamics.com](https://geniusdynamics.com)

</div>
<div>

### Resources:

*   **GitHub Repository:**
    [github.com/geniusdynamics/ns8-erpnext](https://github.com/geniusdynamics/ns8-erpnext)
*   **Community Discussion:**
    [community.nethserver.org](https://community.nethserver.org/t/erpnext-the-most-agile-erp-on-the-planet-in-ns8/24240)

</div>
</div>