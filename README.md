# shared-style-lib

Versioned, shared front-end style libraries. Any JS/TS project can depend on this repo straight from git and import the parts it needs. No build step: the package ships TypeScript and CSS source.

| Pebble | Gouache |
|---|---|
| ![Pebble](docs/pebble.png) | ![Gouache](docs/gouache.png) |

- **Pebble**: soft, flat-backdrop neumorphism for app-style dashboards and remote controls (bottom tab bar on phones, side menu on desktop, sheets, trackpad). See [pebble/README.md](pebble/README.md).
- **Gouache**: painterly neumorphism over a painted backdrop. See [gouache/README.md](gouache/README.md).

They use different prefixes (`pb-` / `g-`), so both can be installed; use one per page.

## Imports

| Import | What |
|---|---|
| `shared-style-lib/pebble` | API: theme, icons, monitor-layout geometry, trackpad gestures, chart points |
| `shared-style-lib/pebble/react` | React bindings: app shell, sheet, toast, rows, trackpad… |
| `shared-style-lib/pebble/styles.css`, `…/tokens.css` | All Pebble CSS, or the design tokens only |
| `shared-style-lib/gouache` | Framework-agnostic API: theme, backdrop, range helpers |
| `shared-style-lib/gouache/react` | Optional React bindings |
| `shared-style-lib/gouache/styles.css`, `…/tokens.css` | All Gouache CSS, or the design tokens only |

## Install and use

Pin a version by git tag, or a semver range (`#semver:^0.4.0`):

```bash
pnpm add github:tdouillard/shared-style-lib#v0.4.0
npm install github:tdouillard/shared-style-lib#v0.4.0
yarn add tdouillard/shared-style-lib#v0.4.0
```

```ts
import "shared-style-lib/gouache/styles.css";
import { initTheme } from "shared-style-lib/gouache";
import { Backdrop, ScrollList, useTheme } from "shared-style-lib/gouache/react"; // React is optional

initTheme({ storageKey: "my-app-theme", fallback: "dark" });
```

Requirements: a bundler that handles `.ts`/`.tsx` and `.css` imports (Vite, webpack, esbuild, Next.js…). TypeScript needs `"moduleResolution": "Bundler"` (or `NodeNext`) for the `exports` map. Outside Vite, add `declare module "*.css";` to a `.d.ts` file. A private repository needs git access to GitHub on the installing machine (SSH key or token).

Apps without a build step (such as the Hub and expense-split) vendor the CSS instead: `npm update shared-style-lib && npm run vendor`.

## Develop and release

```bash
pnpm install
pnpm typecheck
pnpm test
```

Open `pebble/demo/index.html` or `gouache/demo/index.html` in a browser to see every component.

To release, bump `version` in `package.json`, then:

```bash
git commit -am "release: v0.5.0"
git tag v0.5.0
git push origin main --tags
```

The tag notifies the apps (`release-notify.yml`), which re-resolve their range and open an update PR; see the [Hub README](https://github.com/tdouillard/hub#keeping-apps-on-the-latest-kit-and-styles). A minor bump on a 0.x version is breaking for `^0.x` ranges, so consumers bump it by hand.
