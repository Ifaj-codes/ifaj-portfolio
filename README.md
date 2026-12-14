# Nesar Uddin Ifaj — Developer Portfolio

Personal portfolio built with Next.js App Router, TypeScript, and Tailwind CSS. Showcases my full-stack web projects, technical stack, BAIUST education record, certificates, and printable `/cv` page.

- **Live Portfolio:** https://ifaj-portfolio.vercel.app
- **Printable CV:** https://ifaj-portfolio.vercel.app/cv

## Structure

```text
src/
├── app/
│   ├── cv/page.tsx         # Single-page printable resume
│   ├── globals.css         # Theme variables (paper / dark) and print styles
│   ├── layout.tsx          # Fonts and metadata
│   └── page.tsx            # Main portfolio layout
├── components/
│   ├── BrandIcons.tsx      # GitHub and LinkedIn SVGs
│   ├── CertModal.tsx       # Lightbox for marathon certificates
│   ├── PrintCvButton.tsx   # Trigger browser print dialog
│   ├── ProjectModal.tsx    # Project architecture and repo details dialog
│   └── Sidebar.tsx         # Desktop left navigation rail and mobile drawer
├── data/
│   └── portfolio.ts        # Profile, projects, skills, education, certificates
└── sections/
    ├── AboutSection.tsx
    ├── CertificatesSection.tsx
    ├── ContactFooter.tsx
    ├── EducationSection.tsx
    ├── HeroSection.tsx
    ├── ProjectsSection.tsx
    ├── ServicesSection.tsx
    └── StackSection.tsx
```

## Run Locally

```bash
git clone https://github.com/Ifaj-codes/ifaj-portfolio.git
cd ifaj-portfolio
npm install
npm run dev
```
