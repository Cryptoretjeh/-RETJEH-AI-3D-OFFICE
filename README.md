# RETJEH AI — Virtual Headquarters

Interactive 3D headquarters foundation built with React, React Three Fiber, and Three.js 0.186.

## Current foundation

- Procedural architectural cutaway with six physical rooms.
- Twelve workstation positions and a central security/patrol hub.
- Orbit camera with drag-to-rotate and scroll/pinch zoom.
- High and mobile rendering presets.
- Responsive information panel and room directory.
- Original procedural geometry; no third-party proprietary models or textures.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

## Controls

- Drag: orbit camera
- Scroll / pinch: zoom
- High: desktop visual preset
- Mobile: reduced pixel ratio and shadow cost
- Labels: show or hide room labels

## Important project status

This is **Foundation 0.1**, a visual and interaction prototype. It is not yet a complete office simulation and does not yet contain animated AI avatars, agent integrations, furniture editing, room expansion, persistence, or production telemetry.

## Architecture constraints

- Keep the approved Three.js 0.186 and React Three Fiber stack.
- Preserve the six physical rooms / thirteen logical work areas concept.
- Twelve seats plus a patrol arrangement.
- Prioritize realistic premium architectural language over cartoon or low-poly styling.
- Keep performance scalable for low-end Android.
- Do not integrate live agent actions or external services until their interfaces and authorization boundaries are defined.
