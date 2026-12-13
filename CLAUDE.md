# DAG — Design & Development Direction

## 1. What DAG Is

DAG (Drushya Animations & Gaming) is a student gaming and animation community.

The website should feel like the digital home of a real creative-technical club: competitive gaming, animation, digital art, workshops, events, and a community with its own identity.

It must NOT look like:
- A generic AI-generated SaaS landing page.
- A startup dashboard template.
- A gaming website made entirely of neon borders and purple gradients.
- A collection of identical cards with different headings.
- A template where every section follows the same layout.

The design should feel deliberately art-directed, expressive, slightly experimental, and recognisably DAG.

Think editorial design meets underground gaming culture meets an animation and motion-design studio.

The website should have character.

---

## 2. The Biggest Design Problem: Stop Using Generic Boxes

This is the highest-priority design rule.

I strongly dislike the current repeated rectangular card design, especially the rectangles with clipped or folded corners.

Do not use the existing folded-corner rectangle as the default container for everything.

Avoid:
- Repeated rectangular cards.
- Clipped corners used merely to make a rectangle look futuristic.
- The same border treatment around every section.
- Identical cards repeated in a grid.
- Large empty containers that only exist to hold a heading and some text.
- Thin outlined boxes around every interactive element.
- The familiar AI-generated combination of dark background + purple gradient + outlined cards + tiny uppercase labels.

A component should not automatically become a card just because it contains information.

### Explore more interesting visual structures

Use different treatments depending on the content:

- Open editorial layouts with no enclosing container.
- Asymmetric compositions.
- Dividers and rules instead of complete borders.
- Offset panels and overlapping layers.
- Large typography acting as part of the layout.
- Numbered sections integrated into the composition.
- Underlines, brackets, corner markers, and partial borders.
- Angled separators used sparingly and purposefully.
- Circular or radial elements where they make sense.
- Horizontal strips, ticker-like elements, and compact information rows.
- Layered surfaces with subtle depth.
- Unconventional silhouettes when they improve the composition.

Do not blindly replace rectangles with circles, hexagons, or random geometric shapes. That would just create another gimmick.

Every visual treatment must have a reason.

### CSS effects and interactions

Use CSS creatively, but with restraint.

Explore:
- Animated gradient masks and moving highlights.
- Custom hover reveals.
- Masking and clipping with meaningful silhouettes.
- Background textures, grain, halftone, and subtle noise.
- Layered pseudo-elements.
- Interesting border animations.
- Typography that shifts, reveals, or responds to interaction.
- Scroll-triggered transitions only when they improve the experience.
- Small parallax effects and depth where appropriate.
- Interactive elements that respond to hover, focus, selection, and voting.

Prefer carefully crafted CSS over adding unnecessary animation libraries.

Avoid:
- Constant glowing borders.
- Excessive blur and glassmorphism.
- Random floating particles.
- Animations that make the interface feel like a template.
- Effects that reduce readability or accessibility.

The result should feel designed, not decorated.

---

## 3. Visual Identity

### Overall direction

- Dark, cinematic foundation.
- Purple is an accent, not the default background for everything.
- Use contrast, typography, texture, and composition to create interest.
- Allow some sections to be quiet and others to be visually intense.
- Avoid making every section equally loud.

### Colour

Keep the existing DAG identity where appropriate, but use colour with intention.

Possible roles:
- Near-black / charcoal: primary foundation.
- Off-white: primary text.
- Muted grey: secondary information.
- Purple / magenta: identity and selected accents.
- Cyan: occasional technical or gaming accent.
- Red / orange: warnings, competitive intensity, or special emphasis.
- Green: genuinely live or successful states.

Do not distribute accent colours randomly. Each colour should communicate something or contribute to a coherent composition.

Avoid large generic purple gradients as a substitute for visual design.

### Typography

Use the following font direction:

- Display: Barlow Condensed.
- Body: IBM Plex Sans.
- Technical labels: IBM Plex Mono.

Use typography as a major design element.

Do not turn every piece of text into tiny uppercase monospace labels.

Avoid excessive UI copy such as:
- "SYSTEM INITIALIZED"
- "LIVE INTELLIGENCE"
- "OPERATIONAL STATUS"
- "COMMUNITY ECOSYSTEM"
- "INTERACTIVE EXPERIENCE"
- "NEXT-GENERATION PLATFORM"

Do not invent technical-sounding language to make ordinary content seem futuristic.

Write like a real club communicating with its members.

Use short, natural, confident copy.

---

## 4. Polls Page — Priority Redesign

The current polls page is too repetitive and unnecessarily tall.

The screenshot shows two large, almost identical folded-corner rectangles. Each contains a heading, description, four rectangular voting options, and a footer.

This is not an interesting use of space.

### Goals

1. Reduce unnecessary vertical scrolling.
2. Show more useful information within the initial viewport.
3. Make polls visually distinctive without enclosing everything in cards.
4. Give live, upcoming, and closed polls different visual treatments.
5. Make voting feel immediate and interactive.
6. Remove unnecessary descriptive and technical text.

### Layout

Reconsider the entire composition instead of merely changing the border radius.

For example, explore:

- A compact editorial poll feed.
- A featured poll with a larger typographic treatment.
- Secondary polls arranged as dense horizontal entries.
- A two-column layout where it makes sense on desktop.
- A compact archive for completed polls.
- Results integrated directly into poll entries rather than separate large containers.

Do not force every poll into a large card.

A poll should take only as much space as its content requires.

### Voting options

The current voting options are large outlined rectangles repeated four times.

Replace this with a more distinctive interaction.

Explore:
- Horizontal voting rows with animated selection indicators.
- Compact options with a strong hover state.
- Animated progress bars after voting.
- A percentage indicator integrated into the option itself.
- A selected option that transforms visually rather than simply changing its border colour.
- A compact numbered list with custom markers.

The options should remain easy to click and accessible on mobile.

Do not make every option look like a separate generic button.

### Poll information hierarchy

Prioritise:
1. Poll question.
2. Available choices.
3. Live / closed state.
4. Results or voter count.
5. Closing date, only when useful.

Remove redundant labels and unnecessary explanatory text.

For example, avoid displaying "LIVE", "LIVE POLL", "ACTIVE VOTING", and similar indicators together.

Use one clear status indicator.

### Reduce scrolling

- Eliminate unnecessary vertical padding.
- Avoid oversized card heights.
- Keep poll descriptions to one concise sentence where needed.
- Use responsive grids efficiently.
- Do not add large decorative headers that push actual polls below the fold.
- Avoid unnecessary repeated section headings.
- Use compact spacing between related content.

On a typical desktop viewport, users should be able to see multiple polls without excessive scrolling.

On mobile, optimise the information density without making text or controls too small.

### Preserve functionality

The redesign must preserve:
- Supabase integration.
- Existing vote submission logic.
- Existing poll data structures.
- Authentication and voting restrictions.
- Live refresh behaviour.
- Results calculations.
- Poll status and closing-date logic.

Do not replace working backend functionality with mock data.

Do not alter the database schema unless absolutely necessary and explicitly justified.

---

## 5. Small Components Need Character Too

The second screenshot shows the "Games We Play" section.

The game labels are simple outlined rectangular buttons with coloured text. They look generic and disconnected from the rest of the page.

Do not treat these as ordinary tags.

Explore:
- Compact typographic labels with custom separators.
- Coloured slashes or marker symbols.
- Small iconography where appropriate.
- Distinct hover transitions.
- Text-based treatments with no enclosing rectangle.
- Different accent treatments for different games.
- A horizontal editorial list with separators.

The result should look like a deliberately designed club identity element, not a default collection of HTML buttons.

Apply the same thinking to:
- Category labels.
- Event tags.
- Status indicators.
- Navigation items.
- Statistics.
- Section headings.
- Small metadata elements.

Small components should contribute to the identity rather than simply fill space.

---

## 6. Composition and Visual Rhythm

The website currently risks making every section feel like the same component repeated.

Break that pattern.

Use variation in:
- Section widths.
- Alignment.
- Text scale.
- Density.
- Background treatment.
- Image placement.
- Spacing.
- Interaction.
- Layout direction.

Not every section needs:
- A centred heading.
- A tiny uppercase subtitle.
- A horizontal divider.
- A grid of cards.
- A repeated footer label.

Use asymmetry where it improves the composition.

Allow some sections to use the full width of the viewport. Allow others to remain narrow and editorial.

Make the transitions between sections feel intentional.

---

## 7. Motion and Interaction

Motion should give the website personality.

Prioritise:
- Hover states with clear feedback.
- Subtle movement when selecting an option.
- Animated voting results.
- Smooth transitions between poll states.
- Small typographic reveals.
- Thoughtful page entrance animations.
- Interactive accents that respond to the cursor.

Avoid:
- Animating every element on page load.
- Excessive scroll-triggered animations.
- Constant background movement.
- Animations that delay interaction.
- Motion used purely to make a page appear more sophisticated.

Respect reduced-motion preferences.

Keep interactions fast and responsive.

---

## 8. Content and Copywriting

One of the most noticeable signs of generic AI design is unnecessary text.

Do not write copy just to fill empty space.

Avoid:
- Long descriptions for simple features.
- Repeated explanations of what a section does.
- Fake technical terminology.
- Artificial slogans.
- Excessive uppercase labels.
- Overly polished corporate language.
- Repeating the same information in multiple places.

Prefer:
- Short headings.
- Direct descriptions.
- Natural language.
- Specific information.
- Clear actions.

For example:

Bad:
"Explore our dynamic gaming ecosystem and participate in our interactive community voting experience."

Better:
"Vote for your favourite game."

Bad:
"Discover the next generation of creative possibilities through our upcoming workshop."

Better:
"What should we teach next?"

The site represents a real student club. It should sound like one.

Do not invent new marketing copy unless it improves the actual experience.

---

## 9. Responsive Design

Do not simply stack desktop cards vertically on mobile.

Reconsider the composition for smaller screens.

- Reduce unnecessary vertical space.
- Preserve typographic hierarchy.
- Keep voting controls comfortably tappable.
- Avoid horizontal overflow.
- Prevent decorative effects from obstructing content.
- Keep important information visible without excessive scrolling.
- Use mobile-specific layouts when necessary.

Responsive design is a design decision, not just a CSS breakpoint.

---

## 10. Development Rules

Before making changes:

1. Inspect the existing component and its dependencies.
2. Understand the existing data flow and interactions.
3. Identify which styles are global and which are component-specific.
4. Check existing responsive behaviour.
5. Propose a visual direction before making substantial changes.

When implementing:

- Preserve existing functionality.
- Preserve Supabase integrations.
- Avoid unnecessary dependencies.
- Avoid rewriting unrelated components.
- Avoid global CSS changes when a local solution is sufficient.
- Reuse existing project conventions where appropriate.
- Keep TypeScript types accurate.
- Maintain accessibility and keyboard navigation.
- Never expose environment secrets.

After implementation:

1. Review the actual diff.
2. Check for duplicated or conflicting CSS.
3. Test desktop and mobile layouts.
4. Test interactive states.
5. Run `npm run build`.
6. Fix errors introduced by the changes.
7. Summarise modified files and any remaining issues.

Do not claim something has been tested if it has not.

---

## 11. Creative Freedom

These instructions describe the desired design direction, not a rigid component library.

Do not mechanically follow a single layout for every page.

Experiment with different compositions and CSS treatments.

If an existing component looks generic, rethink its visual structure rather than just changing its colours.

If a section does not need a card, remove the card.

If a heading does not need a subtitle, remove the subtitle.

If a decorative element does not add anything, remove it.

Do not add visual complexity for its own sake.

The ultimate goal:

**A distinctive, expressive, high-quality website for a real gaming and animation community — not another AI-generated dark dashboard.**