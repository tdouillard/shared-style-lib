// Smoke tests: the React bindings render the expected Pebble markup, and the geometry / chart helpers are right.
// Run: pnpm test
/// <reference types="node" />
import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { clampToRects, layoutBox, linePoints, monitorStyle, rectAt } from "../src/index.ts";
import * as P from "../src/react/index.ts";

const noop = () => {};

test("AppShell renders header, nav (current page, phone-only item, badge) and content", () => {
  const html = renderToStaticMarkup(
    <P.AppShell
      header={<P.HostHeader name="HOME-PC" online detail="192.168.1.20" stats={[{ label: "CPU", value: "23%" }]} />}
      brand="PC Control"
      brandSub="Local dashboard"
      nav={[
        { id: "proc", label: "Processes", icon: "cpu" },
        { id: "more", label: "More", icon: "more", only: "phone", badge: 2 },
      ]}
      current="proc"
      onNavigate={noop}
    >
      <P.View title="Processes" sub="What's running" id="p">
        content
      </P.View>
    </P.AppShell>,
  );
  assert.match(html, /class="pb-app"/);
  assert.match(html, /class="pb-top"/);
  assert.match(html, /<span class="pb-hstat__val">23%<\/span>/);
  assert.match(html, /aria-current="page"[^>]*>.*?Processes/);
  assert.match(html, /pb-nav__btn--phone/);
  assert.match(html, /<span class="pb-nav__badge">2<\/span>/);
  assert.match(html, /<h1 class="pb-view__title" id="p-title">Processes<\/h1>/);
});

test("RowButton is a button only when clickable, and shows side figures + meter", () => {
  const clickable = renderToStaticMarkup(
    <P.RowButton
      icon={<P.AppIcon mono={P.monogram("Visual Studio Code")} hue={205} />}
      name="Visual Studio Code"
      meta="On Center screen"
      side={<P.RowSide value="2.6%" caption="1.2 GB" meter={<P.Meter value={0.1} />} />}
      chevron
      pressed
      onClick={noop}
    />,
  );
  assert.match(clickable, /^<button type="button" class="pb-row-btn/);
  assert.match(clickable, /aria-pressed="true"/);
  assert.match(clickable, />VS</);
  assert.match(clickable, /scaleX\(0.1\)/);
  assert.match(clickable, /pb-chev/);
  const plain = renderToStaticMarkup(<P.RowButton name="Router" />);
  assert.match(plain, /^<div class="pb-row-btn/);
});

test("ScreenLayout places monitors, marks states and draws the cursor", () => {
  const html = renderToStaticMarkup(
    <P.ScreenLayout
      screens={[
        { id: "l", name: "Left", x: 0, y: 0, w: 1000, h: 1000 },
        { id: "c", name: "Center", x: 1000, y: 0, w: 1000, h: 500, primary: true },
      ]}
      line={() => "Move here"}
      state={(s) => (s.id === "l" ? "target" : "pointer")}
      onSelect={noop}
      cursor={{ x: 1500, y: 250 }}
    />,
  );
  assert.match(html, /aspect-ratio:2000 \/ 1000/);
  assert.match(html, /class="pb-mon  is-target"/);
  assert.match(html, /class="pb-mon is-primary has-pointer"/);
  assert.match(html, /left:75%;top:25%/);
});

test("Segmented, Choices, Switch, Shortcut and ConfirmAction render their states", () => {
  const html = renderToStaticMarkup(
    <>
      <P.Segmented label="Show" value="all" onChange={noop} options={[{ value: "apps", label: "Apps" }, { value: "all", label: "All" }]} />
      <P.Choices value="c" onChange={noop} options={[{ value: "l", label: "Left", sub: "1080×1920" }, { value: "c", label: "Center", sub: "Current" }]} />
      <P.Switch on label="Live" onChange={noop} />
      <P.Shortcut name="Close window" keys="Alt + F4" danger confirm onPress={noop} />
      <P.ConfirmAction label="End task" question="End it?" confirmLabel="End" onConfirm={noop} />
    </>,
  );
  assert.match(html, /role="radiogroup" aria-label="Show"/);
  assert.match(html, /<input type="radio" name="[^"]+" checked="" value="all"\/>/);
  assert.match(html, /aria-pressed="true"><span class="pb-choice__n">Center/);
  assert.match(html, /role="switch" aria-checked="true"/);
  assert.match(html, /pb-shortcut pb-shortcut--danger/);
  assert.match(html, /pb-btn pb-btn--danger pb-btn--block/);
});

test("Sheet, ToastProvider, Trackpad, LineChart render without a DOM", () => {
  const html = renderToStaticMarkup(
    <P.ToastProvider>
      <P.Sheet open={false} onClose={noop} title="Google Chrome" sub="chrome.exe" actions={<button className="pb-btn">Go</button>}>
        <P.SheetSection label="Window">YouTube</P.SheetSection>
      </P.Sheet>
      <div className="pb-pad-wrap">
        <P.Trackpad holding onMove={noop} />
        <P.ScrollStrip onScroll={noop} />
      </div>
      <P.LineChart label="Throughput" series={[{ values: [1, 3, 2], area: true }, { values: [0.5, 1, 0.7], alt: true }]} />
    </P.ToastProvider>,
  );
  assert.match(html, /<dialog class="pb-sheet"/);
  assert.match(html, /class="pb-sheet__actions"/);
  assert.match(html, /class="pb-pad is-holding"/);
  assert.match(html, /class="pb-scroller"/);
  assert.match(html, /class="pb-chart__line is-alt"/);
  assert.match(html, /class="pb-toast/);
});

test("layout helpers", () => {
  const rects = [
    { x: 0, y: -240, w: 1080, h: 1920 },
    { x: 1080, y: 0, w: 2560, h: 1440 },
  ];
  const box = layoutBox(rects);
  assert.deepEqual(box, { minX: 0, minY: -240, W: 3640, H: 1920 });
  assert.equal(monitorStyle(rects[1], box, 0).top, `calc(${(240 / 1920) * 100}% + 0px)`);
  assert.equal(rectAt(rects, 1500, 100), rects[1]);
  assert.equal(rectAt(rects, 5000, 100), undefined);
  assert.deepEqual(clampToRects(rects, 9999, 100), [3639, 100]);
});

test("linePoints scales to the peak and spans the width", () => {
  assert.equal(linePoints([0, 10], { width: 100, height: 50, max: 10 }), "0.0,50.0 100.0,4.0");
  assert.equal(linePoints([]), "");
  assert.equal(P.monogram("Steam"), "St");
  assert.equal(P.monogram("Microsoft Edge"), "ME");
  assert.ok(P.hueOf("chrome") >= 0 && P.hueOf("chrome") < 360);
});
