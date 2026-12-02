# LinkNest — plan

## Product
A polished, responsive creator link hub inspired by Privy and guns.lol, focused on a lean dashboard experience: profile performance overview, editable links, appearance presets, and a live public profile preview.

## Design
- **Design movement:** editorial creator studio with soft-neutral surfaces, ink typography, and one expressive lime accent.
- **Core principles:** calm density, obvious hierarchy, visible feedback, creator-first control.
- **Color philosophy:** warm paper (#f7f7f3) keeps the workspace approachable; deep ink anchors trust; electric lime is reserved for active states and measurable growth.
- **Layout paradigm:** asymmetric two-column studio: utility rail + flexible work canvas + persistent device preview, collapsing to stacked panels on small screens.
- **Signature elements:** lime status pips, numbered link rows, and a phone-like live preview card.
- **Interaction philosophy:** every control has an immediate, low-friction response; tabs swap the central workspace, while preview remains in context.
- **Animation:** quick 160–220ms opacity/translate transitions for tabs, hover lift on interactive rows, and subtle pulse on live status.
- **Typography system:** Geist/Inter-style sans for UI with strong 11–13px labels, 28–40px display numbers, and compact uppercase tracking for metadata.
- **Brand essence:** LinkNest is the creator control room for a sharper public presence. Personality: precise, optimistic, confident.
- **Brand voice:** direct and useful. Examples: “Your page is converting.” / “Make the next click count.”
- **Wordmark & logo:** compact square mark with a nested line motif beside a bold wordmark.
- **Signature brand color:** acid lime #c7f36b.

## Implementation
- Replace starter Home page with a single responsive React dashboard.
- Keep interactions local and deterministic for the prototype: tabs, toggles, add-link action, theme presets, copy/share toast.
- Maintain live preview from the same state as the editor.
- Add `public/manus-routes.json` for the root route.
- Use existing lucide-react dependency for icons and existing design-system primitives only where useful.
