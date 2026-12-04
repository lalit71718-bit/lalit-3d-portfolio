# Lalit Kumar Singh — Interactive Engineering Lab

3D portfolio built with React, Vite, Three.js, React Three Fiber, Drei, Tailwind CSS, Framer Motion, Lenis and Lucide.

**Live site:** https://lalit-3d-portfolio.vercel.app

![Hero section with a 3D robotic core](docs/hero.webp)

| GitContext exhibit | Skills universe |
|---|---|
| ![GitContext 3D exhibit](docs/gitcontext.webp) | ![Interactive 3D skills map](docs/skills.webp) |

![Robotics lab with an interactive robot arm simulation](docs/robot.webp)

## Run

```bash
npm install
npm run dev       # local development
npm run build     # production build in dist/
npm run preview   # serve the production build
```

Deploy `dist/` to any static host (Vercel and Netlify detect Vite automatically).

## Structure

```
src/
  data/        content.js (all text and links), robot.js (joint limits)
  sections/    Hero, Projects, About, Skills, RoboticsLab, Contact
  components/  Loader, Cursor, Nav, transitions, project modal, footer
  three/       SceneCanvas (performance wrapper), robotic core, skills map,
               robot arm + inverse kinematics, exhibits/ (one per project)
  hooks/       media queries, viewport detection, scroll control
```

## Editing content

Change text, links, skills or projects in `src/data/content.js`. The 3D project
exhibits are conceptual visualisations. Real screenshots of the public project
pages live in `public/shots/`.

## Performance and accessibility

- 3D scenes are code-split, mounted only near the viewport and paused off screen.
- Pixel density is capped, with lighter particle counts on mobile.
- A static graphic replaces 3D when WebGL is unavailable.
- Reduced-motion preference is respected; modal supports keyboard and focus.
- No external 3D models or HDR files: all geometry and lighting is procedural.
