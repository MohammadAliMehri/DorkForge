# DorkForge 🛠️

**DorkForge** is a modern, client-side, zero-trust Google Dork (Advanced Search Query) Generator helper engineered for bug bounty hunters and cybersecurity researchers. It helps security professionals quickly construct sophisticated, nested search parameters without memorizing complex Google Search operators.

![DorkForge Custom Builder Preview](dorkforge-preview.png)

---

## 🚀 Key Features

*   **Global Target Constraints**: Instantly binds target domains (e.g. `example.com`) and supports quick subdomain exclusions (e.g., `-site:www.example.com`).
*   **Modular Custom Query Builder**: A visual query construction pipeline.
    *   Add custom parameter rows with operators: `site:`, `filetype:`, `inurl:`, `intitle:`, `intext:`, or plain keywords.
    *   Per-parameter logical toggles: **Include (+)** and **Exclude (-)** (e.g. compiling `-inurl:admin`).
    *   Global operators: **Match All (AND)** or **Match Any (OR)** logic chaining.
*   **Real-time Compilation**: Provides instantaneous visual preview of raw custom expressions and final Google Search syntax queries.
*   **Multi-Category Preset Library**: Six preconfigured security dork libraries covering:
    1.  *Log & Config Files* (e.g., `.env`, `.git`, packages)
    2.  *Exposed Database & Backups* (e.g., `.sql`, dumps, database portals)
    3.  *Publicly Exposed Documents* (e.g., confidential PDFs, sheets)
    4.  *Login & Admin Panels* (e.g., Keycloak servers, CI consoles)
    5.  *Directory Indexing* (e.g., root indexes, open status pages)
    6.  *Cloud & SaaS Exposure* (e.g., Amazon S3 buckets, public Trello boards)
*   **Workspace persistence**: Custom-built query structures can be named and saved into the active session database alongside presets.
*   **Actionable Flow**: Quick single-click and batch-click buttons for query copying and tab launching.
*   **Modern Developer Aesthetics**: Vibrant neon colors, dark backgrounds, and smooth interactive state transitions.

---

## 🛠️ Technology Stack

*   **Framework**: [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
*   **Build Tool**: [Vite](https://vite.dev/)
*   **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
*   **Icons**: [Lucide React](https://lucide.dev/)

---

## 💻 Getting Started & Installation

Follow these steps to run the application locally on your machine.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 1. Install Dependencies
Run the package installer from the project's root folder:
```bash
npm install
```

### 2. Launch Development Server
Start the local Vite development server:
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:5173/` (or the port specified in your console).

### 3. Build for Production
To package the app into optimized static files (`/dist` folder):
```bash
npm run build
```

---

## 🔒 Security & Privacy

*   **100% Client-Side**: All inputs, custom chains, and generated queries are compiled strictly inside your browser.
*   **Zero-Trust / No Logs**: The application does not send data to third-party endpoints or backend databases.
