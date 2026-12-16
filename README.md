# Nesar Uddin Ifaj — 3D Ramen Shop & Developer Portfolio

Interactive 3D developer showcase built with Next.js App Router, Three.js, TypeScript, and Tailwind CSS, featuring a classic 2D reading mode and printable `/cv` resume.

- **Live Portfolio:** https://ifaj-portfolio.vercel.app
- **Printable CV:** https://ifaj-portfolio.vercel.app/cv

## Highlights

- **3D Night & Morning Ramen Shop (`Three.js`):** Orbit and zoom around `IFAJ'S RAMEN` with `UnrealBloomPass` neon lighting, planar wet-street reflections, a grounded Project & Stack Drinks vending machine (`ZenSpace`, `FixMate`, Frontend & Backend stack cans), rooftop satellite dish, wall certificates, clickable signpost plaques, and a winter morning bird that flies, perches on the rooftop sign, and sings via Web Audio API.
- **Interactive Diners — Jarvis & Friday:** Click **Jarvis** or **Friday** eating steaming ramen at the counter (or the signpost plaque) to zoom in, chat in English or Bangla, solve quick math, and hear synchronized speech playback (`/api/chat` + `/api/voice`).
- **IfajOS Monitor Overlay:** Click the counter monitor, Projects Vending Machine, or signpost hotspots to inspect **ZenSpace**, **FixMate**, **Dev Stack Builder**, **Fit-Log**, **Frame Production**, **Bazar-Dor**, and **FoodSwifts**, or review credentials and certificates.
- **Classic 2D Editorial View & `/cv`:** Toggle seamlessly to a Warm Paper editorial view with interactive cursor dot-field, magnetic buttons, expandable education accordion, and a single-page print-ready resume.

## Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── chat/route.ts         # Multi-tier Stark AI assistant, math solver & image router
│   │   ├── image/route.ts        # Prompt-to-image proxy route for inline renders
│   │   └── voice/route.ts        # 96kbps UK/Irish Edge TTS & optional ElevenLabs route
│   ├── cv/page.tsx               # Printable resume route
│   ├── globals.css               # Paper/Dark theme tokens & animations
│   ├── layout.tsx                # Geist + Instrument Serif fonts & metadata
│   └── page.tsx                # PortfolioWorkspace entry
├── components/
│   ├── room/
│   │   ├── buildRamenScene.ts    # Ramen shop architecture, drink fridge, orbital satellite & diners
│   │   ├── DrinkFridgeModal.tsx  # Interactive chilled drink showcase jumping to 2D project/stack views
│   │   ├── horrorNight.ts        # Spooky midnight moon, drifting mist, sitting wolf & glowing-eyed owl
│   │   ├── winterBird.ts         # Animated morning winter bird with Web Audio chirp synthesis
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
