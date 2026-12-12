# Nesar Uddin Ifaj — Developer Portfolio

Personal portfolio website built with Next.js App Router, TypeScript, and Tailwind CSS to showcase my full-stack web engineering projects, academic timeline, certificates, and printable resume.

- **Live Portfolio:** [https://ifaj-portfolio.vercel.app](https://ifaj-portfolio.vercel.app)
- **Printable CV:** [https://ifaj-portfolio.vercel.app/cv](https://ifaj-portfolio.vercel.app/cv)

---

## Key Features

- **Project Showcase & Architecture Modals:** Category filtering (`Full-Stack`, `Backend & Python`, `Frontend & Tools`), interactive system previews (including a live SVG architecture diagram for Frame Production), and direct links to live apps and GitHub repos.
- **Interactive Tech Stack & Dark/Cream Theme:** Switchable dark and warm ivory color modes persisted in `localStorage`, plus a `Ctrl/Cmd + K` command palette for quick navigation.
- **Verified Credentials & Education:** BAIUST CSE timeline, SSC/HSC results, downloadable competition/volunteer PDFs, and zoomable marathon certificates.
- **Print-Ready ATS Resume (`/cv`):** Single-page printable CV route formatted cleanly for PDF export.
- **JARVIS / FRIDAY AI Butler (`Ctrl/Cmd + J`):** Built-in interactive assistant supporting English, Bangla, Banglish, Hindi, and Urdu with:
  - Selectable `JARVIS` and `FRIDAY` speech output via `/api/tts`
  - Recursive-descent math evaluator (`src/lib/safeMath.ts`)
  - Live city weather lookup (Open-Meteo), GitHub repository status, and Wikipedia/DuckDuckGo/StackOverflow search
  - Visual artwork rendering via `/api/jarvis`
  - Optional BYOK or environment key support for Gemini, Claude, OpenAI, Groq, OpenRouter, and ElevenLabs

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **Audio & API Routes:** Next.js Route Handlers (`/api/jarvis`, `/api/tts`), `msedge-tts`
- **Deployment:** Vercel

---

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── jarvis/route.ts   # Assistant router, image generation, weather & GitHub lookups
│   │   └── tts/route.ts      # JARVIS / FRIDAY voice synthesis cascade
│   ├── cv/page.tsx           # Printable single-page CV
│   ├── globals.css           # Theme tokens, grid backdrop, and float keyframes
│   ├── layout.tsx            # Fonts, metadata, and JSON-LD schema
│   └── page.tsx              # Home page entry
├── components/
│   ├── BrandIcons.tsx
│   ├── CertModal.tsx
│   ├── CommandPalette.tsx
│   ├── FrameArchDiagram.tsx
│   ├── JarvisAssistant.tsx   # Interactive AI Butler drawer and audio player
│   ├── PortfolioApp.tsx      # Main layout, project showcase, timeline, and contact
│   ├── PrintCvButton.tsx
│   ├── ProjectModal.tsx
│   └── SpotlightCard.tsx
├── data/
│   └── portfolio.ts          # Projects, skills, education, certificates, and contact info
└── lib/
    ├── imageGen.ts           # SVG artwork fallback generator
    ├── jarvisEngine.ts       # Intent routing and response planner
    ├── jarvisKnowledge.ts    # Multilingual jokes, riddles, motivation, and DSA notes
    └── safeMath.ts           # Safe arithmetic, percentage, and quadratic solver
```

---

## Running Locally

```bash
git clone https://github.com/Ifaj-codes/ifaj-portfolio.git
cd ifaj-portfolio
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Optional Environment Variables

The portfolio and built-in assistant tools work out of the box without any keys. To enable cloud LLM chat or custom studio voices locally or on Vercel, add any of these in `.env.local`:

```env
GEMINI_API_KEY=
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GROQ_API_KEY=
OPENROUTER_API_KEY=
ELEVENLABS_API_KEY=
```

---

## Contact

- **Email:** nesaruddinifaj@gmail.com
- **GitHub:** [github.com/Ifaj-codes](https://github.com/Ifaj-codes)
- **LinkedIn:** [linkedin.com/in/nesar-uddin-ifaj-0a8567446](https://www.linkedin.com/in/nesar-uddin-ifaj-0a8567446)
- **Location:** Cumilla, Bangladesh
