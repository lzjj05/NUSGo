# Shared UI assets

## `icons/`

Use this folder for functional UI icons. Import icons from `./icons`; do not import `lucide-react` directly from feature or control modules. The wrappers keep decorative accessibility defaults and give the application stable, human-readable names for its icon choices. MapLibre markers and popups reuse the same Lucide glyphs through the hand-written subset in `src/infrastructure/map/svg-icons.ts`; `svg-icons.test.tsx` checks every map glyph against the wrapped icon.

## `brand-assets/`

Use this folder for static product and external brand SVGs, such as the NUSGo favicon, NUSMods logo, and social icons. Brand assets are not interchangeable with functional UI icons and should not be added to the Lucide wrapper module.

## Buttons, chips, and pills

`Button`, `IconButton`, `MenuItem`, `Chip`, and `Pill` are the shared interactive and status primitives. Build screen-specific controls on them (as `BackButton`, `NavigateButton`, `RouteChip`, and `InfoPill` do) rather than styling bare `button` elements. Pass `className` for layout only. See [docs/ui/controls.md](../../../docs/ui/controls.md) for variants, sizes, states, tokens, and the migration checklist.

## Messages

`Notice` and `EmptyState` are the shared message primitives, backed by the `.recipe-notice` and `.recipe-empty-state` recipes in `ui/styles/shared/recipes.css`. Use `Notice` for one-line info, warning and error states: the tone sets the tokens, the label stays short, an optional detail line carries a fact with no button of its own, and an optional action sits on the trailing edge. Error notices use `role="alert"`; an empty `label` keeps the element mounted as a live region without drawing chrome. `EmptyState` is the inline card bar for "nothing here" states, with the optional `Clear` action on the trailing edge; whole-panel empty states keep their own centred layout. Read messages from an optional `title` for longer server sentences. See [docs/ui/behaviour.md](../../../docs/ui/behaviour.md).
