# Design Brief

## Visual Direction
Dark elegant educational atlas — premium scholarly interface for interactive Roman Empire history timeline. Cartographic aesthetic with geographic authenticity, high contrast readability, and editorial composition.

## Color Palette (Dark Mode)

| Token                | OKLCH              | Use                                      |
|----------------------|-------------------|------------------------------------------|
| **background**       | 0.10 0 0          | Deep navy page background (#1a1a2e)     |
| **card**             | 0.135 0 0         | Sidebar, cards on darker navy (#16213e)  |
| **foreground**       | 0.92 0 0          | Primary text, readable on dark           |
| **accent**           | 0.82 0.18 86      | Gold highlights, labels (#f4d03f)        |
| **primary**          | 0.35 0.16 22      | Dark red accents, era badges (#8B0000)   |
| **muted**            | 0.17 0 0          | Subdued secondary backgrounds             |
| **muted-foreground** | 0.58 0 0          | Secondary text, stats                    |
| **border**           | 0.22 0 0          | Subtle dividers, card borders             |

## Typography
- **Display**: Lora — elegant serif for titles, era labels, cartographic feel
- **Body**: General Sans — clean humanist sans-serif for descriptions, stats, readability
- **Mono**: JetBrains Mono — data labels, coordinates, technical precision

## Structural Zones

| Zone          | Background        | Treatment                                          |
|---------------|-------------------|--------------------------------------------------|
| Header        | Primary gradient  | 2B3E50 → 8B0000 gradient, centered title          |
| Slider row    | Card (0.135)      | Year display in gold, play button in dark red     |
| Map area      | Background        | CartoDB Voyager tiles, province polygons, labels  |
| Sidebar       | Card (0.135)      | Era badge, info card with gold accent, prompts    |
| Legend bar    | Muted (0.17)      | Province color codes, city legend                 |

## Elevation & Depth
- **Header**: elevated gradient, defines top context
- **Map**: dominant focal area, z-index: 1, geographic tiles provide depth
- **Sidebar cards**: subtle contrast against darker background
- **Shadows**: `shadow-atlas` for depth (0 8px 24px, rgba(0,0,0,0.4))

## Spacing & Rhythm
- Base radius: 0.5rem (consistent small rounding)
- Padding: 14px sidebar, 12px cards, 20px header — accessible density
- Gap: 12px slider controls, 10px info rows

## Component Patterns
- **Era badges**: compact inline badges with era-specific colors (gold border for emphasis)
- **Info cards**: left gold border accent, title in gold, stat rows with top border divider
- **Prompt boxes**: dark red subtle background, red heading, white body text
- **Teacher note**: muted background, gold-highlighted emphasis
- **City markers**: 10px gold circles with white border, persistent tooltips

## Province Colors (Semantic)
- **Core Italy**: #c0392b (deep cardinal red) — foundation of empire
- **Western Provinces**: #e74c3c (bright terracotta) — military expansion
- **Eastern Provinces**: #d4a017 (golden tan) — trade & culture
- **Africa/Egypt**: #8e44ad (imperial purple) — resources & prestige

## Motion & Interaction
- Slider playback: 2.5s per era, smooth frame advance
- Hover states: color shifts on interactive elements, smooth 0.3s transition
- Layer transitions: instant polygon redraw on era change (cartographic clarity)

## Anti-Patterns Avoided
- No generic blue or purple accents — disciplined 3-color palette (navy, gold, red)
- No flat pastels — rich saturated OKLCH values maintain editorial authority
- No cheerful emoji or casual tone — scholarly, serious, museum-quality

## Signature Detail
**On-map province labels** in white with subtle shadow overlay — geographic authenticity over simplified graphics. Labels stay on the CartoDB Voyager basemap for contextual learning and spatial geography literacy.

## Responsive Design
- Desktop: horizontal layout (map left, sidebar right)
- Tablet/Mobile: vertical stack (map above, sidebar below), sidebar max-height 260px
- Maintains readability and interaction hierarchy across breakpoints
