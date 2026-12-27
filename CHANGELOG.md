# Changelog

All notable changes to `axiom01` are documented in this file.

## [3.3.0] - 2026-12-26

### Added
- **News & Blog Feed Component (`.feed` / `.feed.evergreen`)**: Added `js/components/news-feed.js`, semantic CSS (`.feed`, `.feed.list`, `.feed.featured`, `.feed.evergreen`, `article.post`, `ul.tags`, `nav.pager`, `nav.share`), and `docs/components/news-feed.html`. Supports identity-preserving DOM reordering via `moveBefore()` (with `append()` fallback), chronological and evergreen undated modes (`data-mode="evergreen"`, `data-order`), auto or server-rendered tag filtering, live search, optional URL query sync, client pagination, single `role="status"` announcements, and delegated `[data-copy-link]` share controls.
- **Axiom01 Publish Editorial Engine**: Added chronological (`blog/`, `news/`) and evergreen (`guides/`) section modes, `FeedBuilder.php` (RSS 2.0, Atom 1.0, JSON Feed 1.1), tag archives, pagination (`rel="prev/next"`), reading time, enhanced SEO/social metadata (`NewsArticle`, `BlogPosting`, `CollectionPage`), `PodcastFeedBuilder.php` iTunes episode tags, and CLI commands `feeds:build` and `new:post`.
- **Flat-File PHP 8.4/8.5 & SSG Integration Guide**: Added `docs/integration-php-ssr.html` documenting SSG-first compilation, flat-file SSR caching, multi-brand `site.json` OKLCH token contracts, semantic helper primitives, and CLI audit workflows. Linked from `docs/integrations.html`, `docs/overview-quickstart.html`, `docs/extensions.html`, `docs/developer-guide.html`, search index (`js/index-page-manager.js`), and `README.md`.
- **Native Semantic Media & Form Feedback Primitives**: Styled `<figure>`, `<picture>`, `<figcaption>`, `[aria-invalid="true"]`, and `<output role="status|alert">` directly in `css/axiom-core.css` and `css/axiom.css` with zero utility or BEM classes.

### Fixed
- **OKLCH Cascade & Token Aliasing**: Fixed unlayered `:root` and `[data-theme="dark"]` hex `--a-color-primary` / `--a-color-secondary` declarations in `css/axiom.css` that previously overrode `@layer axiom.tokens` OKLCH formulas. Added non-circular `--a-chroma-primary` / `--a-chroma-secondary` alias fallbacks across `css/_variables.css`, `css/axiom-core.css`, and `css/axiom.css`.
- **Package & Footer Version Sync**: Synchronized `@axiom01/core`, `@axiom01/audio`, `packages/core/css/`, and all 84 documentation footers to `3.3.0`.

## [3.2.2] - 2026-09-17

### Fixed
- Maintenance release synchronizing package manifests, release metadata, and compiled bundles ahead of the `3.3.0` SSG/OKLCH token update.

## [3.2.0] - 2026-09-17

### Added
- **Modular Package Architecture**: Split Axiom01 into standalone packages:
  - `@axiom01/core`: Minimalist semantic base framework ($D_c \le 1$, zero utility classes, dark-mode native).
  - `@axiom01/audio`: Dedicated live performance and DJ component suite (`<aside class="dock">`, `<section class="prompter">`, `<div class="padgrid">`, `<div class="wheel">`, Web MIDI transient FX bridge).
- **Live Concert Audio-Visual Case Study**: Published in-depth engineering case study at `docs/case-study-live-performance.html` detailing Sol Roth headline festival performance OS, 60 FPS WebGL 3D visualizer integration, and hardware MIDI bindings.
- **Audio Component Documentation**: Published complete reference documentation for all audio components at `docs/audio-components.html`.
- **Distribution Packaging**: Added `packages/` export to release bundle and automated build pipeline.

## [3.1.0] - 2026-09-16

### Added
- **Live Performance Component Suite**: Added official semantic components for stage and live performance environments:
  - `<aside class="dock">`: Floating, hardware-aligned dock with contextual status pills and action navigation.
  - `<section class="prompter">`: Ultra-high-contrast teleprompter with auto-scroll, dynamic font sizing, and stage status.
  - `<div class="padgrid">`: 16-pad hardware performance matrix matching DDJ-FLX10, FLX2, and M-VAVE MIDI controllers.
  - `<div class="wheel">`: Audio-reactive Camelot musical wheel and pitch telemetry indicator.
  - `<article class="card deck">` and `<article class="card scene">`: Live performance deck telemetry and VJ scene modifiers adhering to $D_c \le 1$.
- **Axifonts Web Typography Engine**: High-performance font loader providing zero-layout-shift Cyrillic, Greek, Latin Extended glyphs and JetBrains Mono for telemetry readouts.
- **Mobile Landscape Telemetry**: Added horizontal momentum-scrollable deck selector and header action bar with split prompter view for live phone and tablet stage workflows.
- **Web MIDI Transient FX Engine & Pad Safety Protection**:
  - Configurable pad mode: Transient visual bursts (`fx`), pad hit isolation (`ignore`), and 3-second cooldown scene transitions (`scene`).
  - Native browser Web MIDI hardware bridge connecting Pioneer DDJ-FLX10, FLX2, and M-VAVE controllers directly to Three.js stage visualizer.
- **Volumetric Laser Stage Festival Visualizer**:
  - Overhauled Scene 8 (`Scene8_PrismLasers`) with multi-beam volumetric laser fan projectors, center-stage laser prism cones, architectural FOH barrier with cyan hazard edge glow, and 750 sparkling arena wristband light points.

### Changed
- Migrated canonical documentation domain from `axiom01.com` to `https://sol-roth-media.github.io/axiom01/` across all documentation and READMEs.
- Updated total component count to 83 core components.

## [3.0.0] - 2026-07-03

### Major Features
- **Axicons Luxe Variant**: Added an enormous collection (324 icons) of ultra-detailed, illustrative UI icons with rich, multi-layered gradients and volumetric 3D effects. This tier sits above Base and Premium, designed for high-impact visual moments.
- **Developer Guide**: Published a comprehensive developer guide detailing integration, architecture, and configuration.
- **Responsive System Upgrades**: Massive improvements to the layout system, constraining hero stats on mobile grids, normalizing gutters, clipping overflows, and enforcing a 360px minimum page width.

### Breaking Changes (Semantic Enforcement)
- **Removal of BEM and Utility Classes**: Strictly enforced the Axiom01 semantic philosophy. All dashed utility classes (like `.text-center`, `.mb-4`) and BEM classes have been completely removed.
- **Pure Semantic HTML**: Components are now styled purely based on their semantic tags (`<article>`, `<section>`, `<header>`, `<footer>`, etc.) inside structured layouts. Inline styles have been banned and migrated to scoped CSS variables or appropriate semantic tags.

### Fixed
- Fixed global layout constraints and container wrappers to properly handle nested semantic grids without breaking viewport widths.
- Fixed typography layouts, AI-chat avatars, and replaced all inline styles across documentation components with CSS variables.
- Normalized docs top-left brand header to consistent `ax[10]m` styling across all pages.
- Standardized native code-block snippet markup in documentation.

## [2.2.3] - 2026-07-02

### Fixed
- Corrected the npm release manifest to ship the canonical `README.md`, root `CHANGELOG.md`, release metadata files, and required Axicons assets.
- Aligned release metadata, fallback version strings, and size claims across the site and package docs.
- Updated release automation to read the canonical root `README.md`.
- Removed stale references to archived overview/test pages from release audit scripts.
- Fixed broken documentation links that still pointed at lowercase or outdated paths.

### Changed
- Refreshed the npm README for the current 68-component release and current icon loading model.
- Synced the release version to `2.2.3`, the next valid patch after the already-published `2.2.2` npm release.
- Archived unused root files, orphaned docs pages, and development-only JavaScript utilities into `archive/repo-cleanup-2026-07-02/`.

### Notes
- No framework API changes.
- No breaking CSS or component contract changes.
- This is a release-readiness and repository hygiene patch.

## [2.1.2] - 2025-01-24

### Changed
- Documentation cleanup and README enhancement work for the 68-component release.
- Repository streamlining and release metadata updates.

### Notes
- Historical planning, audit, and release notes remain preserved under `archive/`.

