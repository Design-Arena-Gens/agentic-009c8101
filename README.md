## UltraLift 4K

UltraLift 4K is a browser-based photo enhancer that transforms any image into crisp 3840×2160 resolution instantly. Upscaling happens entirely on-device for privacy and speed.

### Local development

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`, drop any image into the enhancer, and download the 4K result.

### Available scripts

- `npm run dev` – start the local development server
- `npm run lint` – run ESLint against the project
- `npm run build` – create an optimized production build
- `npm run start` – serve the production build locally

### How it works

- accepts drag-and-drop or file dialog uploads for common image formats
- upscales on a GPU-accelerated canvas with high-quality smoothing
- preserves aspect ratio, filling the 4K frame with subtle letterboxing when needed
- keeps everything client-side—no uploads or external services required
