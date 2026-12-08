# Rosé Reverie — Asset & License Audit

> **Audit Principle:** No media file is assumed commercially licensed merely because it is present in the repository. Where original provenance or license terms cannot be independently verified from repository metadata, the asset is explicitly marked **`UNVERIFIED`** and flagged for buyer replacement prior to commercial launch.

---

## 1. Visual & Media Assets (`public/`)

| Asset Path | Usage Status | Source / Provenance | License / Terms | Commercial Redistribution | Attribution Required | Buyer Action Required |
|---|---|---|---|---|---|---|
| `public/logo/logo1.png` (155 KB) | **Active** (`Navbar`) | Project-provided brand graphic | **UNVERIFIED** (no source/license file in repo) | Unverified | Unknown | **Replace** with buyer's own salon logo (prefer SVG) |
| `public/logo/logo.png` (1.13 MB) | Unused (`siteConfig.logo.emblem`) | Project-provided brand graphic | **UNVERIFIED** | Unverified | Unknown | **Replace** or remove before launch |
| `public/images/Pink&White/woman-2593366.jpg` (2.85 MB) | **Active** (`Hero`, `Services`, `OG`) | Filename pattern suggests Pixabay stock ID `2593366` (**UNVERIFIED**) | **UNVERIFIED** (no license receipt in repo) | Unverified | Unknown | **Replace** with buyer's licensed or original salon photography |
| `public/images/Pink&White/girl-2189247.jpg` (2.25 MB) | **Active** (`Services`, `Video` poster) | Filename pattern suggests Pixabay stock ID `2189247` (**UNVERIFIED**) | **UNVERIFIED** | Unverified | Unknown | **Replace** with buyer's licensed or original photography |
| `public/images/Pink&White/pink-hair-1450045.jpg` (1.60 MB) | **Active** (`About`, `Services`, `Video` poster) | Filename pattern suggests Pixabay stock ID `1450045` (**UNVERIFIED**) | **UNVERIFIED** | Unverified | Unknown | **Replace** with buyer's licensed or original photography |
| `public/images/Pink&White/5a199921-7783-4d04-890c-8ee34c032a99.jpg` (1.12 MB) | **Active** (`About`, `Video` poster) | Unknown (UUID filename) | **UNVERIFIED** | Unverified | Unknown | **Replace** with buyer's licensed or original salon photography |
| `public/images/Pink&White/OurTeam.jpg` (3.28 MB) | Unused | Unknown | **UNVERIFIED** | Unverified | Unknown | **Replace** with real team photo or remove |
| `public/images/Pink&White/OurTeamMobile.jpg` (1.28 MB) | Unused | Unknown | **UNVERIFIED** | Unverified | Unknown | **Replace** with real team photo or remove |
| `public/images/TikTok.jpeg` (141 KB) | Unused | Unknown | **UNVERIFIED** | Unverified | Unknown | **Remove** (leftover from removed modal) |
| `public/videos/video1.mp4` (1.81 MB) | **Active** (`VideoSection`) | Unknown | **UNVERIFIED** (no provenance/release forms in repo) | Unverified | Unknown | **Replace** with buyer's original salon reels (with model consent) |
| `public/videos/video2.mp4` (3.05 MB) | **Active** (`VideoSection`) | Unknown | **UNVERIFIED** | Unverified | Unknown | **Replace** with buyer's original salon reels |
| `public/videos/video3.mp4` (3.55 MB) | **Active** (`VideoSection`) | Unknown | **UNVERIFIED** | Unverified | Unknown | **Replace** with buyer's original salon reels |
| `public/{file,globe,next,vercel,window}.svg` | Unused | Next.js `create-next-app` starter scaffold | MIT (Next.js) / Vercel trademark (`vercel.svg`, `next.svg`) | Do not redistribute Vercel trademarks as salon assets | N/A | **Remove** unused starter SVGs before launch |
| `src/app/favicon.ico` | **Active** | Project-provided icon | **UNVERIFIED** | Unverified | Unknown | **Replace** with buyer's salon favicon |

---

## 2. Fonts & Icon Libraries

| Resource | Source | Verifiable License | Commercial Use Permitted | Attribution Required | Notes |
|---|---|---|---|---|---|
| **Cormorant Garamond** | Google Fonts (`next/font/google`) | SIL Open Font License 1.1 (OFL-1.1) | **Yes** | Not required for website display (retain OFL notice if redistributing font files) | Verified open-source typeface |
| **DM Sans** | Google Fonts (`next/font/google`) | SIL Open Font License 1.1 (OFL-1.1) | **Yes** | Not required for website display | Verified open-source typeface |
| **`lucide-react`** (`^0.475.0`) | npm (`lucide-icons/lucide`) | ISC License | **Yes** | Retain license notice in source redistributions | Used in Booking & Admin UI |
| **`react-icons`** (`^5.4.0`) | npm (Font Awesome 5 Free subset `react-icons/fa`) | Package: MIT; FA5 Free Icons: CC BY 4.0 | **Yes** | Font Awesome Free icons use CC BY 4.0 (attribution in source/package) | Only imported in `Footer.tsx` for social links |

---

## 3. Third-Party Runtime & Development Dependencies (`package.json`)

| Package | Version | License (Standard npm) | Commercial Redistribution | Notes |
|---|---|---|---|---|
| `next` | `^16.2.10` | MIT | Yes | Core framework |
| `react` / `react-dom` | `^19.2.7` | MIT | Yes | UI runtime |
| `framer-motion` | `^12.4.4` | MIT | Yes | Animations & transitions |
| `tailwindcss` | `^3.4.1` | MIT | Yes | Utility CSS framework |
| `postcss` | `^8` | MIT | Yes | CSS tooling |
| `typescript` | `^5` | Apache-2.0 | Yes | Type checking |
| `eslint` / `eslint-config-next` | `^9` / `^16.2.10` | MIT | Yes | Linting |

---

## 4. Unresolved Licensing Concerns for Commercial Transfer

1. **Unverified Media Rights (High Priority):** None of the `.jpg`, `.jpeg`, `.png`, or `.mp4` files in `public/` have attached license receipts, creator attributions, or model release forms in the repository. **Before selling or launching commercially**, either replace all media with verified buyer-owned/properly licensed assets or transfer the repository with an explicit clause stating demo media is placeholder-only and excluded from commercial licensing.
2. **File Path Hygiene:** The legacy folder `public/images/Pink&White/` contains an `&` character; rename to a URL-safe folder (e.g. `public/images/salon/`) when replacing demo photography.
