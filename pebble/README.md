# Pebble

A soft **neumorphic** design system for app-style dashboards and remote controls. Cool grey surfaces share the page colour, depth comes only from paired shadows, and there's one blue accent. Light and dark themes.

It is built for phones first: bottom tab bar, bottom sheets, big touch targets, and a trackpad / keyboard kit. At **≥1024px** the same markup becomes a side-menu desktop layout.

- **Framework-agnostic**: plain CSS classes (`pb-*`) and CSS variables (`--pb-*`).
- **Optional React bindings**: app shell, sheet, toast, rows, monitor layout diagram, trackpad, chart…
- **Offline**: no images, no fetched assets. Fonts are optional (see *Fonts*).

Open `demo/index.html` in a browser to see every component (resize below 1024px for the phone layout).

## Usage

```ts
import "shared-style-lib/pebble/styles.css";
import { initTheme } from "shared-style-lib/pebble";
initTheme({ storageKey: "my-app-theme", fallback: "light" }); // or "dark" / "system"; call before the first render
```

```html
<body class="pb-page">
  <div class="pb-app">
    <header class="pb-top">…</header>
    <nav class="pb-nav">
      <div class="pb-nav__brand">PC Control<small>Local dashboard</small></div>
      <button class="pb-nav__btn" aria-current="page"><svg class="pb-icon">…</svg><span>Processes</span></button>
    </nav>
    <main class="pb-main">
      <section class="pb-view">
        <div class="pb-view__head"><h1 class="pb-view__title">Processes</h1><p class="pb-view__sub">…</p></div>
        <div class="pb-list"><button class="pb-row-btn">…</button></div>
      </section>
    </main>
  </div>
</body>
```

**React**

```tsx
import { AppShell, HostHeader, View, RowButton, AppIcon, Sheet, ToastProvider, useToast } from "shared-style-lib/pebble/react";

<ToastProvider>
  <AppShell
    header={<HostHeader name="HOME-PC" online detail="192.168.1.20" stats={[{ label: "CPU", value: "23%" }]} />}
    brand="PC Control" brandSub="Local dashboard"
    nav={[{ id: "proc", label: "Processes", icon: "cpu" }, { id: "more", label: "More", icon: "more", only: "phone" }]}
    current={page} onNavigate={setPage}
  >
    <View title="Processes" sub="What's running right now">…</View>
  </AppShell>
</ToastProvider>
```

## Depth

Every surface uses `--pb-bg`. Depth comes only from shadows (light from the top-left):

| Token | Use |
|---|---|
| `--pb-raise` | cards, lists, tiles, the trackpad status strip |
| `--pb-raise-sm` | buttons, keys, chips, icons |
| `--pb-inset` | inputs, wells, selected / pressed / "on" states, the trackpad |
| `--pb-inset-sm` | meters, grabber, small tracks |

Helpers: `.pb-raised`, `.pb-raised-sm`, `.pb-inset`. `--pb-depth` scales every shadow (0.75 on phones). **The rule: anything chosen, pressed or on sinks in** (`aria-pressed="true"`, `aria-current="page"`, `aria-checked="true"`, `.is-on`, `.is-selected`).

## Components (CSS)

| Area | Classes |
|---|---|
| Shell | `pb-app`, `pb-top` (`pb-host__name/__status`, `pb-hstats`/`pb-hstat__val/__cap`), `pb-nav` (`__brand`, `__btn`, `__btn--phone`, `__btn--desktop`, `__badge`, `__spacer`), `pb-main`, `pb-view` (`--wide`, `__head`, `__title`, `__sub`) |
| Surfaces | `pb-card` (`--pad`, `__head`, `__title`, `__meta`, `__empty`), `pb-list`, `pb-well`, `pb-empty`, `pb-stat` (in `pb-grid pb-stats`), `pb-kv` (in `pb-grid`) |
| Rows | `pb-row-btn` (`--compact`, `__main`, `__name`, `__meta`, `__side`, `__v`, `__c`, `__act`), `pb-chev` |
| Icons | `pb-icon` (size via `--pb-icon-size`), `pb-appicon` (`--h` hue, `--lg`), `pb-progicon` (`--lg`), `pb-devicon` |
| Status | `pb-meter` (`> i`, `.is-hot`, `.is-bad`), `pb-tag` (`--accent --ok --warn --bad --flat`), `pb-dot` (`--off --warn --bad`), `pb-status` (`--on --off --warn --bad`), `pb-badge` |
| Buttons | `pb-btn` (`--primary --ghost --danger --danger-solid --warn`, `--sm --lg --icon --round --block`), `pb-btn-row`, `pb-close`, `pb-tile` (`__name`, `__state.is-run`, grid: `pb-grid pb-tiles`) |
| Keyboard | `pb-keys` > `pb-key` (`--wide`, `--wider`), `pb-shortcuts` > `pb-shortcut` (`__n`, `__k`, `--danger`, `.is-armed`) |
| Choices | `pb-choices` > `pb-choice` (`__n`, `__r`) |
| Forms | `pb-label`, `pb-input`, `pb-select`, `pb-textarea`, `pb-search`, `pb-input-row`, `pb-seg` (radios or buttons), `pb-check`, `pb-switch`, `pb-range` (+ `pb-range-row`), `pb-controls`, `pb-ctl-row` |
| Dropdown | `pb-dropdown` (the button; `--raised`, `--block`, `__label`, `__chevron`), `pb-dropdown__list` (`--up`, `--raised`), `pb-dropdown__opt`, `pb-select--native` — see [Dropdown](#dropdown-replacing-the-native-select-list) |
| Menu | `pb-menu-wrap`, `pb-menu` (`--start`, `__who`, `__who-label`, `__who-value`, `__group`, `__label`, `__section`) — see [Popover menu](#popover-menu) |
| App bar & settings | `pb-appbar` (`__inner`, `__brand`, `__icon`, `__name`, `__actions`), `pb-settings` (`__head`, `__title`, `__subtitle`, `__nav`, `__tab` (`--danger`, `aria-current`), `__panels`, `__section` (`--danger`, `__title`, `__hint`), `__account`, `__avatar`, `__toast`), `pb-setting` (`__label`, `__hint`, `__control`, `__error`), `label.pb-switch` > `pb-switch__track`. Set `--pb-settings-top` to the app bar's height when it sits above the nav. See `appbar.css` and `settings.css` |
| Screens | `pb-layout` > `pb-mon` (`.is-primary .is-target .is-current .is-off .has-pointer`), `pb-layout__note`, `pb-cursor-dot`, `pb-screens`, `pb-movebar` (`__title`), `pb-flash` |
| Charts | `pb-chart` (`__grid`, `__line`, `__line.is-alt`, `__area`), `pb-chart-head`, `pb-legend` |
| Control | `pb-ctrl-status` (`__pos`, `__last`), `pb-live`, `pb-ctrl-seg`, `pb-ctrl-grid` > `pb-ctrl-panel` (`.is-off` hides on phones), `pb-ctrl-section`, `pb-pad-wrap`, `pb-pad` (`.is-touching .is-holding`, `__hint`), `pb-touch-dot`, `pb-scroller` (`__label`), `pb-mbtns` |
| Feedback | `pb-sheet` (on `<dialog>`; `__body`, `__head`, `__title`, `__sub`, `__section`, `__actions`), `pb-grabber`, `pb-quote`, `pb-confirm` (`__actions`), `pb-alert` (`--bad --warn --ok --info`), `pb-toast` (`--bad`, `--full`, `.is-show/.is-hide`), `pb-spinner` |
| Text | `pb-title`, `pb-section-title`, `pb-eyebrow`, `pb-caption`, `pb-note`, `pb-mono`, `pb-muted`, `pb-small`, `pb-xs`, `pb-sr-only` |
| Layout | `pb-stack`, `pb-row`, `pb-row-top`, `pb-cluster`, `pb-between`, `pb-center`, `pb-fill`, `pb-fixed`, `pb-grid` (`--pb-cols`, `--pb-gap`), `pb-field`, `pb-truncate`, `pb-clamp-2`, `pb-nowrap`, `pb-scroll`, `pb-rail`, `pb-touch`, `pb-mt-2…5`, `pb-mb-4` |

The layout primitives live in the `pb-layout` cascade layer, so any of your un-layered rules beat them. `[hidden]` and a closed `<dialog>` always hide.

## Dropdown (replacing the native select list)

The list of a native `<select>` is drawn by the browser: square, unthemed, impossible to style. `initDropdowns()` leaves each `<select class="pb-select">` exactly where it is (hidden; it still holds the value and fires `change`, so forms, frameworks and tests keep working), puts a rounded button right after it and draws a rounded listbox when it opens. Nothing is moved or wrapped, so frameworks that own the DOM (React, Vue, Alpine) can add, move and remove the select: the button follows. Selects added later are enhanced too, and a value set from code (`select.value = …`, `option.selected = …`, a framework re-render) updates the button.

```html
<label for="role" class="pb-label">Role</label>
<select id="role" class="pb-select"><option value="member">Member</option><option value="admin">Admin</option></select>
```

```ts
// with a bundler
import { initDropdowns } from "shared-style-lib/pebble";
initDropdowns();                              // sunken, like pb-select
initDropdowns({ selector: "select.cell", variant: "raised" });   // another selector, raised button (toolbars, tables)
```

```html
<!-- without a bundler: copy pebble/src/dropdown.js next to your CSS, it has no imports -->
<script type="module">import { initDropdowns } from "./vendor/pebble/dropdown.js"; initDropdowns();</script>
```

- Keyboard: Arrow keys, Home / End, Enter or Space to choose, Escape to close, a letter to jump. `aria-haspopup="listbox"`, `aria-activedescendant`, `role="option"`.
- The list is `position: fixed` and attached to `<body>` (or the enclosing `<dialog>`), so tables and scroll containers never clip it. It opens upwards when there is no room below, follows its button when the page or a dialog scrolls, and closes on an outside press, on resize, or when the button scrolls out of view.
- No inline `style` attributes are written (positions use the CSSOM), so a strict Content-Security-Policy works.
- `refreshDropdowns(root)` re-reads the labels after you change options from code in a way the page cannot see.

## Popover menu

`pb-menu` is the panel of an account or "more" menu. Its single column is `minmax(0, 1fr)`, so a wide control (a `pb-seg`, a long button label) shrinks or wraps instead of spilling past the padding; buttons in it fill the width and wrap; the panel scrolls on a short screen. Opening, closing and focus are yours (toggle `hidden` and `aria-expanded`). Markup: see the header of `pebble/src/css/menu.css`.

## Framework-agnostic API (`shared-style-lib/pebble`)

| Export | What |
|---|---|
| `initTheme`, `setTheme`, `toggleTheme`, `getTheme`, `onThemeChange`, `systemTheme` | Theme in `data-theme` on `<html>` (or any element). The event is `pb-themechange`. |
| `ICONS`, `iconSvg(name)`, `hydrateIcons(root)` | One outline icon set (navigation, devices, media, arrows, status). |
| `layoutBox`, `monitorStyle`, `pointStyle`, `rectAt`, `clampToRects` | Monitor-diagram geometry from real monitor rectangles. |
| `attachTrackpad(el, handlers, opts)`, `attachScrollStrip(el, onScroll)` | Touch gestures: move, tap / double-tap, two-finger right-click, two-finger scroll, wheel. |
| `setRangeFill`, `bindRanges` | Filled track for `.pb-range`. |
| `linePoints(values, opts)` | SVG polyline points for `.pb-chart`. |
| `initDropdowns(opts)`, `enhanceDropdown(select, opts)`, `refreshDropdowns(root)` | Rounded dropdown over native selects (see above). Also loadable on its own as `pebble/src/dropdown.js`. |

## React bindings (`shared-style-lib/pebble/react`)

`AppShell`, `HostHeader`, `View`, `SectionTitle`, `Icon`, `RowButton`, `RowSide`, `RowAction`, `AppIcon`, `ProgIcon` (falls back to a monogram), `DevIcon`, `Meter`, `Stat`, `Empty`, `SearchInput`, `Segmented`, `Choices`, `Switch`, `RangeSlider`, `Shortcut` (optional tap-again confirm), `ConfirmAction`, `Sheet` + `SheetSection` (native `<dialog>`, returns focus), `ToastProvider` + `useToast`, `ScreenLayout`, `Trackpad`, `ScrollStrip`, `LineChart`, `useTheme`. Helpers: `monogram(name)`, `hueOf(string)`.

## Theming

Copy a block from `src/css/tokens.css` and change the colours:

```css
[data-theme="sea"] {
  color-scheme: light;
  --pb-bg: #e2ecec; --pb-text: #1f3333; --pb-mute: #4f6666;
  --pb-accent: #0f7f86; --pb-accent-hover: #0b6a70; --pb-accent-soft: rgba(15, 127, 134, .1);
  --pb-dark: #adc2c2; --pb-light: #ffffff; --pb-elev: rgba(173, 194, 194, .45);
}
```

Shadow tokens are recomputed on every `[data-theme]` element, so a themed container nested in another theme works.

## Fonts

Pebble asks for **Nunito** (headings), **Nunito Sans** (text) and **JetBrains Mono** (figures), and falls back to Segoe UI / system-ui and Cascadia / Consolas. To get the intended look offline, self-host them, for example:

```bash
pnpm add @fontsource/nunito @fontsource/nunito-sans @fontsource/jetbrains-mono
```

```ts
import "@fontsource/nunito/700.css";
import "@fontsource/nunito/800.css";
import "@fontsource/nunito-sans/400.css";
import "@fontsource/nunito-sans/600.css";
import "@fontsource/nunito-sans/700.css";
import "@fontsource/jetbrains-mono/500.css";
```

## Accessibility notes

- Touch targets are at least `--pb-tap` (44px). Focus is a 2px accent ring (`:focus-visible`).
- States are driven by ARIA (`aria-current`, `aria-pressed`, `aria-checked`) so markup and styling stay in sync.
- `prefers-reduced-motion` turns animations off.
