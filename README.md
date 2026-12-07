# Rosé Reverie

An editorial, luxury hair & beauty salon web application built with Next.js 16, React 19, TypeScript, Tailwind CSS, and Framer Motion.

> **Note:** Rosé Reverie is a portfolio demonstration brand. Business contact details, location, and social links are centralized in `src/config/site.ts` for easy customization.

## Features

- **Editorial Visual Identity:** Dark pine-slate (`#182526`) and dusty rose (`#A66565`) palette paired with Cormorant Garamond and DM Sans typography.
- **Multilingual Support (`FR` / `EN` / `ES`):** Instant client-side localization with persistent locale preference and synchronized document language metadata.
- **Interactive Booking Flow:** Multi-step service, date, time, and contact request wizard with service preselection directly from the service showcase.
- **Responsive & Accessible:** Touch-friendly carousels, keyboard-navigable controls, visible focus states, and `prefers-reduced-motion` support.
- **SEO Foundation:** Server-rendered initial HTML, Open Graph & Twitter metadata, `robots.ts`, `sitemap.ts`, and configurable JSON-LD structured data.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Scripts

- `npm run dev` — Start the Next.js development server.
- `npm run build` — Build the production bundle.
- `npm run start` — Start the production server.
- `npm run lint` — Run ESLint 9 with the Next.js 16 flat configuration.
- `npx tsc --noEmit` — Run TypeScript type checking.
