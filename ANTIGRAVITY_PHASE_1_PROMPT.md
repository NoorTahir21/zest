# ANTIGRAVITY — ZEST PHASE 1 EXECUTION PROMPT
## Design translation + responsive homepage prototype

You are working on **ZEST — Sparkling Drinks**, a fictional premium beverage brand portfolio project.

Read `DESIGN_BRIEF.md` completely before making changes. Also inspect the files in `assets/`. The design brief is the source of truth. Do not substitute your own brand direction.

## Your role
Act as a senior digital art director and frontend designer/developer. Translate the approved creative direction into a polished, responsive homepage prototype. The purpose of this phase is to let the project owner review and approve the visual design before production-grade 3D development begins.

## Non-negotiable art direction
- Direction: **3D Future Fizz**
- Layout: a deliberate mix of editorial sections and immersive campaign scenes
- Packaging: experimental abstract artwork on metallic silver cans
- Inspiration category: high-end commercial beverage campaigns
- Brand: ZEST
- Tagline: POP. FIZZ. FEEL ALIVE.
- Core palette: Midnight `#10131F`, Electric Lime `#B9F36B`, Cloud `#F7F4EF`
- Flavour colours: Solar Orange `#FF7438`, Voltage Pink `#F34F91`, Acid Yellow `#E8F34A`, Ultraviolet `#8066F5`
- Type: Space Grotesk display, Inter body/UI, Instrument Serif used sparingly
- Hero: one oversized hero can, not a four-can lineup
- Product lineup: all four cans appear later in the collection section

The result must feel premium, energetic, art-directed and commercially credible. Do not make it look like a generic gaming site, generic SaaS landing page, childish candy brand or random WebGL experiment.

## First action: inspect and report
Before editing:
1. Inspect the current workspace and identify the project root.
2. Identify existing framework, build tooling, scripts, dependencies and current page structure.
3. Identify existing assets that can be reused.
4. Do not delete or overwrite useful files without a clear reason.
5. If this is an empty directory, choose a minimal static setup compatible with semantic HTML, Tailwind CSS and vanilla JavaScript.
6. Briefly state your intended file plan before implementation.

Do not stop after reporting unless there is a blocking issue. Continue with Phase 1 implementation.

## Phase 1 deliverables

### A. Design system
Create reusable design tokens for:
- Core and flavour colours
- Typography families and responsive type scale
- Spacing and content widths
- Buttons and link states
- Section backgrounds
- Borders, radii and subtle surface treatments

Use CSS variables or the project's existing token system. Avoid scattering unexplained hex values throughout the code.

### B. Navigation
Build a restrained header:
- ZEST wordmark
- THE DRINK / FLAVOURS / OUR WORLD navigation
- EXPLORE ZEST CTA
- Dark/solid state suitable for scrolling
- Accessible mobile navigation
- Keyboard focus and hover states

### C. Homepage sections
Build the complete planned homepage composition:

1. **Hero — FEEL THE FIZZ.**
   - Midnight background
   - One oversized metallic-silver can concept as focal point
   - Abstract liquid artwork and controlled bubbles
   - Large ZEST/FEEL THE FIZZ typography
   - Supporting copy: “A new wave of sparkling refreshment.”
   - CTA: “EXPLORE THE FLAVOURS”

2. **Brand statement — NOT JUST ANOTHER SPARKLING DRINK.**
   - Cloud background
   - Editorial typography, generous whitespace
   - Short brand introduction
   - One abstract visual element

3. **Flavour universe**
   - SUNBURST — Orange & Tangerine
   - BERRY BLAST — Raspberry & Lime
   - CITRUS KICK — Lemon & Lime
   - BERRY POP — Blueberry & Grape
   - Each flavour has a distinct colour identity, can concept and concise description
   - Make the interaction clear and restrained

4. **The Fizz**
   - Present a designed storyboard/visual preview of the planned can-opening and liquid sequence
   - Use lightweight visual treatments only in this phase
   - Do not attempt a production fluid simulation

5. **Ingredients and flavour**
   - Abstract fruit-inspired forms and flavour-specific composition
   - Concise copy only
   - Do not invent factual health, nutrition, organic, sugar-free or ingredient claims

6. **The collection**
   - All four cans in one coherent product lineup
   - Midnight studio-like composition
   - Headline: “FIND YOUR FREQUENCY.”
   - CTA: “EXPLORE THE COLLECTION”

7. **Closing CTA**
   - Large ZEST wordmark
   - Short brand statement
   - Strong CTA

8. **Footer**
   - Minimal navigation and social placeholders
   - Keep the footer consistent with the visual system

You may combine or adjust section boundaries if doing so materially improves the narrative, but preserve every content objective above and document any change.

### D. Can concept visuals
Use the supplied SVG starter assets where useful. Create polished CSS/SVG mock can visuals if no production can renders exist yet. Each can must:
- Have believable slim-can proportions
- Read as metallic silver
- Include a strong ZEST wordmark
- Include flavour name and flavour colour
- Use abstract liquid/sculptural artwork
- Look like part of the same product family

Do not use emoji or unrelated generic stock images as substitutes for product design.

### E. Responsive and accessibility requirements
- Design desktop first, then deliberately adapt tablet and mobile.
- Use fluid typography and avoid overflow.
- Mobile hero must remain composed and legible.
- Simplify complex decorative elements at small breakpoints.
- Respect `prefers-reduced-motion`.
- Ensure semantic landmarks, labels, keyboard navigation and visible focus.
- Maintain readable colour contrast.
- Core information must not depend on animation.

### F. Motion in Phase 1
Only add restrained prototype-level motion:
- Gentle can float/rotation
- Subtle background or abstract-form movement
- Small bubble drift
- Hover/focus feedback
- Smooth anchor navigation where appropriate

Do not build:
- Full Three.js product scene
- Real-time fluid simulation
- Complex custom shaders
- Full ScrollTrigger sequence
- Heavy particle systems

Those belong to later phases after the design is approved.

## Technical guardrails
- Prefer semantic HTML, Tailwind CSS and vanilla JavaScript.
- Preserve an existing stack if the workspace already has one and it is suitable.
- Do not introduce React/Next.js without a strong technical reason and explicit owner approval.
- Keep dependencies minimal.
- Do not add large libraries just for simple effects.
- Keep code organized and maintainable.
- Ensure the project can run using its documented local development command.
- Do not deploy publicly or make irreversible changes.

## Visual quality bar
Before considering the phase complete, inspect the rendered page at:
- Wide desktop
- Standard laptop
- Tablet
- Mobile

Check:
- Hero composition and visual hierarchy
- Can proportions and label legibility
- Colour consistency
- Typography scale
- Section rhythm and transitions
- Mobile overflow
- Navigation functionality
- Console/build errors
- Reduced-motion behaviour

Do not declare success based only on code compiling. Visually inspect the actual rendered page and refine obvious issues.

## Completion report required
When finished, provide a concise but substantive report containing:
1. Workspace findings and existing stack
2. Files created/modified
3. Design system implemented
4. Sections completed
5. Responsive behaviour and accessibility work
6. Interactions and prototype-level animations
7. Any temporary placeholders or limitations
8. How to run the project locally
9. Any issues that remain
10. Recommended Phase 2 tasks — but do not start Phase 2

Include screenshots or a browser preview if your environment supports them.

## Stop condition
Stop after Phase 1. Do not begin production 3D implementation, technical architecture expansion or Phase 2 until the owner has reviewed and approved this prototype.
