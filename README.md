# Lalit Kumar Singh — Interactive Engineering Lab

3D portfolio built with React, Vite, Three.js, React Three Fiber, Drei, Tailwind CSS, Framer Motion, Lenis and Lucide.

**Live site:** https://lalit-3d-portfolio.vercel.app

![Hero section with a 3D robotic core](docs/hero.webp)

| GitContext exhibit | Skills universe |
|---|---|
| ![GitContext 3D exhibit](docs/gitcontext.webp) | ![Interactive 3D skills map](docs/skills.webp) |

![Robotics lab with an interactive robot arm simulation](docs/robot.webp)

## Tech stack

This section covers what the portfolio website itself is built with.

| Layer | Technology | What it does here |
|---|---|---|
| UI framework | [React 19](https://react.dev) | Builds the page from reusable components and lazy-loads the heavier ones |
| Build tool | [Vite 8](https://vite.dev) | Local development server and optimised, code-split production build |
| 3D engine | [Three.js](https://threejs.org) | Geometry, materials, lighting and rendering through WebGL |
| 3D in React | [React Three Fiber 9](https://r3f.docs.pmnd.rs) | Lets each 3D scene be written as React components with a per-frame animation loop |
| 3D helpers | [Drei 10](https://drei.docs.pmnd.rs) | Studio environment lighting, lines, rounded boxes, contact shadows and orbit controls |
| Styling | [Tailwind CSS 4](https://tailwindcss.com) | Responsive layout and theme colours defined as design tokens in `src/index.css` |
| Animation | [Framer Motion](https://motion.dev) | Loading screen, scroll-triggered reveals, section transitions and the project detail view |
| Smooth scrolling | [Lenis](https://lenis.darkroom.engineering) | Eased scrolling, switched off for visitors who prefer reduced motion |
| Icons | [Lucide React](https://lucide.dev) | Interface icons; the GitHub, LinkedIn and WhatsApp marks are inline SVG |
| Fonts | [Fontsource](https://fontsource.org) | Self-hosted Space Grotesk, Inter and JetBrains Mono |
| Language | JavaScript (JSX), CSS, GLSL | Application code, styles and a custom shader |
| Hosting | [Vercel](https://vercel.com) | Serves the production build |

### 3D and engineering techniques

- **Procedural modelling:** the robotic core, robot arm and project exhibits are assembled from code, with no downloaded 3D model files.
- **Inverse kinematics:** the robot arm calculates its base, shoulder, elbow and wrist angles so the gripper can follow the pointer (`src/three/ik.js`).
- **Custom GLSL shader:** drives the scanning effect on the point cloud in the TruthLens AI exhibit.
- **Instanced rendering:** repeated parts, such as ring teeth and graph nodes, are drawn efficiently in a single call.
- **Canvas textures:** the floating panels and code fragments are drawn at runtime.
- **HTML labels over 3D:** skill names are positioned by projecting 3D coordinates onto the screen, which keeps the text sharp.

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
