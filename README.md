<div align="center">

<img src="docs/assets/banner.svg" alt="OS Browser — Ghana's AI-Powered Desktop Browser" width="100%" />

<br/>

[![Live Site](https://img.shields.io/badge/🌐_Live-osbrowser.askozzy.work-D4A017?style=for-the-badge&labelColor=050505)](https://osbrowser.askozzy.work/)

[![Version](https://img.shields.io/badge/OS_Browser-v1.0.0-D4A017?style=flat-square&labelColor=050505)](https://github.com/ghwmelite-dotcom/OS-Browser)
[![Platform](https://img.shields.io/badge/Platform-Windows-0078D6?style=flat-square&labelColor=050505&logo=windows&logoColor=white)](#-getting-started)
[![Electron 43](https://img.shields.io/badge/Built_with-Electron_43-47848F?style=flat-square&labelColor=050505&logo=electron&logoColor=white)](https://www.electronjs.org/)
[![Cloudflare Workers AI](https://img.shields.io/badge/AI_Powered-Cloudflare_Workers_AI-F38020?style=flat-square&labelColor=050505&logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/workers-ai/)
[![Made in Ghana](https://img.shields.io/badge/Made_in-Ghana_🇬🇭-006B3F?style=flat-square&labelColor=050505)](https://osbrowser.askozzy.work/)

**OS Browser Gov — internal alpha for Ghana's public service.**

</div>

OS Browser Gov is an internal-alpha desktop browser being evaluated for Ghana public-service workflows. The current build combines Chromium-based browsing, government portal shortcuts, local workspace tools, bandwidth monitoring, and optional AI assistance. It is not approved for classified information, production identity storage, or general public deployment.

> **Alpha notice:** Preview and disabled features have not passed the security, privacy, accessibility, or operational gates required for a managed government pilot. Online features send the data needed to fulfil a request to their configured service; review the deployment configuration before using them with sensitive material.

---

## ✨ Key Features

### 🇬🇭 Ghana-First Design
- **Ghana flag color palette** — Gold, Red, Green & Black woven into every surface
- **Pre-loaded government portals** — Ghana.gov, GIFMIS, CAGD, GRA, SSNIT, OHCS, E-SPAR and more
- **Bookman Old Style typography** — Classic, authoritative, distinguished
- **Atmospheric backgrounds** — Ghana colors as ambient lighting in dark & light modes

### 🤖 Built-in AI Assistant
- **6 AI models** — Llama 3.3 70B, DeepSeek R1, Mistral, Qwen 2.5, Gemma via Cloudflare Workers AI
- **AI Sidebar** — Optional online assistance for chat, summarization, and drafting
- **AskOzzy Integration** — One-click access to the configured AskOzzy service
- **Custom AI Agents** — Create specialized assistants with custom system prompts
- **Connectivity handling** — Availability and retention depend on the configured AI service

### 🛡️ Privacy & Security
- **Local browser state** — History, bookmarks, and settings are stored on the device; online features have separate data flows
- **Local application database** — Current alpha storage is not encrypted at rest; do not store sensitive identity data
- **Network-level content blocking** — Uses configured rules; it is not a substitute for endpoint protection
- **Government portal shortcuts** — Convenience links, not proof that a destination is authentic or safe
- **Certificate warnings remain authoritative** — Invalid certificates are blocked for every domain
- **Download protection** — Warns on executable downloads, blocks insecure sources
- **Private browsing** — Disabled in the internal alpha pending storage-isolation verification

### ⚡ Performance
- **Tab suspension** — Inactive tabs auto-suspend after 5 minutes to save memory
- **Max 10 concurrent tabs** — Prevents memory bloat on government PCs
- **Offline page capture** — Disabled in the internal alpha pending end-to-end verification
- **Delta auto-updates** — Small patches (~5-15MB) instead of full downloads

### 🏛️ Managed Deployment Target
- **MSI installer** — Deploy via Group Policy across government networks
- **Silent install** — `msiexec /i OS-Browser.msi /qn`
- **Configurable defaults** — Pre-set portals and selected browser settings
- **Bookmark import** — Import from Chrome, Edge, and Firefox

---

Packaging support does not by itself make this build enterprise-ready. Policy enforcement, update rollback, support operations, privacy review, and security acceptance remain pilot gates.

## 🔒 Local-first where verified

Core browser state is designed to remain on the device. AI prompts, requested page context, messaging, and other online actions can cross the network to configured services. Do not assume data residency or zero retention without verifying the deployed service configuration.

<div align="center">
<img src="docs/assets/local-first.svg" alt="Alpha data-flow diagram; online features send request data to configured services" width="100%" />
</div>

---

## 🏗️ Architecture

```mermaid
flowchart TB
    subgraph APP["🖥️ OS Browser — Electron"]
        subgraph MAIN["Main Process"]
            DB[("Local app data<br/><i>not encrypted in alpha</i>")]
            AD["🛡️ Ad Blocker"]
            TM["Tab Manager<br/><i>auto-suspend · max 10</i>"]
            PC["Page Cache"]
            CR["Credentials"]
        end
        subgraph REN["Renderer — React"]
            CHROME["Browser Chrome"]
            SIDE["⚡ AI Sidebar"]
            NTP["New Tab Page<br/><i>gov portals</i>"]
            SET["Settings & Panels"]
            ZS["Zustand Stores"]
        end
        MAIN <-.->|"IPC Bridge<br/>(contextBridge)"| REN
    end

    subgraph EDGE["☁️ Configured AI service"]
        W["Chat · Summarize<br/>Draft · Search<br/><i>deployment policy applies</i>"]
        AI["⚡ Workers AI<br/>6 models w/ fallback"]
        W --> AI
    end

    MAIN -->|"HTTPS — request data"| W

    style APP fill:#10130f,stroke:#006B3F,color:#e7eaf0
    style MAIN fill:#161a23,stroke:#4cc38a,color:#e7eaf0
    style REN fill:#161a23,stroke:#D4A017,color:#e7eaf0
    style EDGE fill:#1a180f,stroke:#FCD116,color:#e7eaf0
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Desktop Shell | Electron 43 (Chromium) |
| Frontend | React 18, Tailwind CSS 3, Zustand 5 |
| Backend AI | Cloudflare Workers AI (Hono) |
| Database | Local JSON store (internal alpha) |
| Tab Rendering | WebContentsView |
| Icons | Lucide React |
| Build | Vite 6, esbuild, electron-builder |
| Language | TypeScript 5 (strict) |

---

## 📁 Project Structure

```
os-browser/
├── packages/
│   ├── main/          # Electron main process
│   │   └── src/
│   │       ├── db/           # SQLite + migrations + seeds
│   │       ├── ipc/          # IPC handlers (tabs, history, bookmarks, AI, settings, agents, credentials)
│   │       ├── net/          # Cloudflare client + connectivity monitor
│   │       └── services/     # Ad blocking, page cache, downloads, tray, auto-update
│   │
│   ├── renderer/      # React UI (Vite)
│   │   └── src/
│   │       ├── components/   # Browser chrome, content, sidebar, panels
│   │       ├── store/        # Zustand state (9 stores)
│   │       ├── hooks/        # Keyboard shortcuts
│   │       └── styles/       # Ghana design system (CSS variables)
│   │
│   ├── preload/       # Secure IPC bridge (contextBridge)
│   └── shared/        # Types, models, constants, IPC channels
│
├── worker/            # Cloudflare AI microservice
│   └── src/
│       ├── routes/          # AI chat, summarize, translate, search, compare
│       ├── middleware/      # Device auth, rate limiting
│       └── services/        # Workers AI wrapper with model fallback
│
├── landing/           # osbrowser.askozzy.work landing page
└── docs/              # Design spec + implementation plan
    └── assets/        # README illustrations (SVG)
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm 9+
- Git

### Development

```bash
# Clone the repository
git clone https://github.com/ghwmelite-dotcom/OS-Browser.git
cd OS-Browser

# Install dependencies
npm install

# Build all packages
npm run build

# Start the renderer dev server
cd packages/renderer && npx vite

# In another terminal, launch Electron
cd OS-Browser
NODE_ENV=development npx electron packages/main/dist/main.js
```

### Deploy the AI Worker

```bash
# Update wrangler.toml with your Cloudflare resource IDs
cd worker
npx wrangler deploy
```

### Package for Distribution

```bash
# Build Windows .exe installer
npm run package:exe

# Build .msi for enterprise deployment
npm run package:msi
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+T` | New tab |
| `Ctrl+W` | Close tab |
| `Ctrl+Tab` | Next tab |
| `Ctrl+Shift+T` | Reopen closed tab |
| `Ctrl+L` | Focus address bar |
| `Ctrl+J` | Toggle AI sidebar |
| `Ctrl+Shift+O` | Open AskOzzy |
| `Ctrl+H` | History |
| `Ctrl+B` | Bookmarks |
| `Ctrl+D` | Bookmark page |
| `Ctrl+P` | Print |
| `F5` | Refresh |
| `F11` | Fullscreen |

---

## 🇬🇭 Government Portals (Pre-loaded)

| Portal | URL | Category |
|--------|-----|----------|
| Ghana.gov | ghana.gov.gh | General |
| GIFMIS | gifmis.finance.gov.gh | Finance |
| CAGD Payroll | cagd.gov.gh | Payroll |
| GRA Tax Portal | gra.gov.gh | Tax |
| SSNIT | ssnit.org.gh | Pensions |
| Public Services Commission | psc.gov.gh | HR |
| Ghana Health Service | ghs.gov.gh | Health |
| Ministry of Finance | mofep.gov.gh | Finance |
| OHCS Platform | ohcs.gov.gh | HR |
| E-SPAR Portal | ohcsgh.web.app | HR/Appraisal |

---

## 🔮 Roadmap

- [ ] **v1.1** — Cloud sync (bookmarks, tabs, settings via Cloudflare D1)
- [ ] **v1.1** — Ga and Ewe language translation
- [ ] **v1.2** — Dagbani, Hausa, Fante translation
- [ ] **v1.2** — Ghana NLP Khaya API integration for better Twi quality
- [ ] **v2.0** — macOS and Linux builds
- [ ] **v2.0** — Browser extension support

---

## 📄 License

Proprietary — Hodges & Co. Limited / ohwpstudios

---

<div align="center">
<strong>Built with ❤️ in Accra, Ghana</strong>
<br />
<sub>Hodges & Co. Limited / ohwpstudios</sub>
</div>
