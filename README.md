# Nesar Uddin Ifaj — 3D Ramen Shop & Developer Portfolio

Interactive 3D developer showcase built with Next.js App Router, Three.js, TypeScript, and Tailwind CSS, featuring a classic 2D reading mode and printable `/cv` resume.

- **Live Portfolio:** https://ifaj-portfolio.vercel.app
- **Printable CV:** https://ifaj-portfolio.vercel.app/cv

## Highlights

- **3D Night & Morning Ramen Shop (`Three.js`):** Orbit and zoom around `IFAJ'S RAMEN` with `UnrealBloomPass` lighting, planar wet-street reflections, starry sky with spiral galaxies & moving Starlink satellites at night, a winter morning bird that flies and perches on the rooftop sign in Day mode, 3D beverage vending machine, wall certificates, and clickable lamppost signage.
- **Interactive Diners — Jarvis & Friday:** Click **Jarvis** or **Friday** eating steaming ramen at the counter to zoom in, chat in English or Bangla, solve quick math, and hear synchronized speech playback (`/api/chat` + `/api/voice`).
- **IfajOS Monitor Overlay:** Click the counter monitor, Projects Vending Machine, or signpost hotspots to inspect **ZenSpace**, **FixMate**, **Dev Stack Builder**, **Fit-Log**, **Frame Production**, **Bazar-Dor**, and **FoodSwifts**, or review credentials and certificates.
- **Classic 2D Editorial View & `/cv`:** Toggle seamlessly to a Warm Paper editorial view with interactive cursor dot-field, magnetic buttons, expandable education accordion, and a single-page print-ready resume.

## Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── chat/route.ts         # Bilingual Q&A, portfolio facts & safe math route
│   │   └── voice/route.ts        # Edge TTS audio synthesis route (Jarvis & Friday)
│   ├── cv/page.tsx               # Printable resume route
│   ├── globals.css               # Paper/Dark theme tokens & animations
│   ├── layout.tsx                # Geist + Instrument Serif fonts & metadata
│   └── page.tsx                # PortfolioWorkspace entry
├── components/
│   ├── room/
│   │   ├── buildRamenScene.ts    # Ramen shop architecture, signage & vending showcase
│   │   ├── ramenDiners.ts        # Articulated Jarvis & Friday diners, bowls & steam
│   │   ├── skyLayer.ts           # Night stars, spiral galaxies, Starlink & winter bird
│   │   ├── RamenChatOverlay.tsx  # Portrait chat & voice panel for Jarvis & Friday
│   │   ├── IfajOsOverlay.tsx     # Interactive monitor showcase window
│   │   └── StudioCanvas.tsx      # EffectComposer bloom, OrbitControls & camera tweening
│   ├── PortfolioWorkspace.tsx    # 3D Ramen Shop / Classic 2D switcher
│   ├── InteractiveGrid.tsx       # Cursor-reactive canvas dot grid
│   ├── Magnetic.tsx              # Cursor-pull button wrapper
│   └── Sidebar.tsx               # Navigation rail for Classic 2D mode
├── data/portfolio.ts
└── sections/
```

## Run Locally

```bash
git clone https://github.com/Ifaj-codes/ifaj-portfolio.git
cd ifaj-portfolio
npm install
npm run dev
```
