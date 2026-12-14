# Nesar Uddin Ifaj — 3D Studio & Developer Portfolio

Interactive 3D developer workspace built with Next.js App Router, Three.js, TypeScript, and Tailwind CSS, featuring a classic 2D reading mode and printable `/cv` resume.

- **Live Portfolio:** https://ifaj-portfolio.vercel.app
- **Printable CV:** https://ifaj-portfolio.vercel.app/cv

## Highlights

- **3D Interactive Room (`Three.js`):** Orbit and zoom around a desk setup, glowing project display rack, wall certificate gallery, framed portrait, and foreground clickable signpost with Day Studio & Night lighting modes.
- **IfajOS Monitor Overlay:** Click the monitor or signpost hotspots to inspect **ZenSpace**, **FixMate**, **Dev Stack Builder**, **Fit-Log**, **Frame Production**, **Bazar-Dor**, and **FoodSwifts**, view the engineering stack, or open certificates.
- **Classic 2D Editorial View & `/cv`:** Toggle seamlessly to a Warm Paper editorial view with interactive cursor dot-field, magnetic buttons, expandable education accordion, and a single-page print-ready resume.

## Structure

```text
src/
├── app/
│   ├── cv/page.tsx               # Printable resume route
│   ├── globals.css               # Paper/Dark theme tokens & animations
│   ├── layout.tsx                # Geist + Instrument Serif fonts & metadata
│   └── page.tsx                  # PortfolioWorkspace entry
├── components/
│   ├── room/
│   │   ├── buildStudioScene.ts   # Procedural Three.js desk, signpost, rack & gallery
│   │   ├── IfajOsOverlay.tsx     # Interactive monitor showcase window
│   │   └── StudioCanvas.tsx      # WebGL renderer, OrbitControls & camera tweening
│   ├── PortfolioWorkspace.tsx    # 3D Studio / Classic 2D switcher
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
