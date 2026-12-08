# Mobile-first UI

- Responsive home cards with per-day practice segments and bottom navigation; existing desktop styles retained.
- Day picker shows a five-column grid on narrow screens, preserving reference labels and green completed days.
- Mobile games remove bottom navigation (back button remains), offer a fixed-in-flow 1–4 / Gõ ngay control row and a compact arena, plus a bottom settings panel. VisualViewport adapts to the keyboard without changing gameplay, audio or progress.
- PDF reader supports horizontal page swipes only when there is no horizontal overflow and pinch-to-zoom committed on gesture end. Existing page buttons and native PDF fallback stay available.
- Safe-area padding and iOS home-screen metadata improve PWA layout. Existing offline caching and account storage stay unchanged.
- YouTube remains visible as required; on very small displays or when clipped it may pause under the existing visibility rules. Direct audio vinyl remains independent. No database migration.
- Verification: TypeScript, domain regressions and build in CI; manual Safari iOS / Chrome Android / installed PWA tests still required. Long questions and long explanations scroll rather than being truncated.
