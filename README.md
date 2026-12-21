# velodive.com

The website for [VeloDive](https://github.com/furqan4545/VeloDive), the free, open-source voice agent for macOS.

Vite + React 19 + TypeScript + Tailwind CSS v4, with [Liquid Glass UI](https://liquidglass.onemorethink.dev) components (installed verbatim in `src/components/liquid-glass`). Deployed on Vercel from `main`.

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # → dist/
```

- `src/sections/` one file per section of the page; `src/sections/Hero.tsx` is the talking desktop demo.
- `src/demo/` the hero's scripted requests and mock Mac apps.
- `public/media/` recordings and screenshots of the real app; `public/voice/` VeloDive's real Caramel-2 voice lines.
- `?s=SectionName` renders one section alone (development only).
