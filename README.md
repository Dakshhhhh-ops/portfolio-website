# Daksh Wadhwa · Portfolio

My portfolio: one page that plays as you scroll, plus a page for each featured project.

Built with React, TypeScript and Vite. The portrait is about 55,000 points drawn in raw WebGL; scrolling is GSAP ScrollTrigger with Lenis. Every page is prerendered to HTML, and visitors who prefer reduced motion get a plain, still version.

## Run it

```bash
npm install
npm run dev
npm run build
npm test        # browser checks against the build (needs Chrome)
```

Text and projects live in `src/content.ts`.
