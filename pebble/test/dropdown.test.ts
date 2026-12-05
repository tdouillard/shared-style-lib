// Dropdown and popover menu: the pure helpers, and structural guards for what no-build sites rely on.
// (The DOM behaviour is exercised end to end by the sites that consume it: they run it in a real browser.)
// Run: pnpm test
/// <reference types="node" />
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { nextEnabled, typeAheadIndex } from "../src/dropdown.js";

/* Code only: the comments mention file names and show example markup and imports. */
const code = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "");
const css = (name: string) => code(readFileSync(new URL(`../src/css/${name}`, import.meta.url), "utf8"));
const script = (name: string) => code(readFileSync(new URL(`../src/${name}`, import.meta.url), "utf8"));

test("nextEnabled skips disabled options and stays put at the ends", () => {
  const disabled = [false, true, false, true];
  assert.equal(nextEnabled(disabled, 0, 1), 2);
  assert.equal(nextEnabled(disabled, 2, 1), 2);
  assert.equal(nextEnabled(disabled, 2, -1), 0);
  assert.equal(nextEnabled(disabled, 0, -1), 0);
  assert.equal(nextEnabled(disabled, -1, 1), 0, "Home: first enabled");
  assert.equal(nextEnabled(disabled, disabled.length, -1), 2, "End: last enabled");
  assert.equal(nextEnabled([true, true], 0, 1), 0, "nothing enabled: unchanged");
});

test("typeAheadIndex finds the next enabled label starting with the letter, wrapping, case-insensitive", () => {
  const labels = ["Allow", "Deny", " Delete", "Admin"];
  const none = [false, false, false, false];
  assert.equal(typeAheadIndex(labels, none, 0, "d"), 1);
  assert.equal(typeAheadIndex(labels, none, 1, "d"), 2, "pressing again moves on");
  assert.equal(typeAheadIndex(labels, none, 2, "D"), 1, "wraps around");
  assert.equal(typeAheadIndex(labels, [false, true, false, false], 0, "d"), 2, "skips disabled");
  assert.equal(typeAheadIndex(labels, none, 0, "z"), -1);
});

test("dropdown.js has no import: a site without a bundler can load the copied file as it is", () => {
  const source = script("dropdown.js");
  assert.doesNotMatch(source, /^\s*import\s/m);
  assert.doesNotMatch(source, /\bstyle\s*=|setAttribute\(\s*['"]style['"]/, "no inline style attributes (strict CSP)");
});

test("styles.css includes the dropdown and the menu, and they use only Pebble tokens and the pb- prefix", () => {
  const index = css("index.css");
  assert.match(index, /@import "\.\/dropdown\.css"/);
  assert.match(index, /@import "\.\/menu\.css"/);
  assert.match(css("dropdown.css"), /\.pb-dropdown--block \{[^}]*width: 100%/);
  assert.doesNotMatch(css("dropdown.css"), /pb-dropdown__btn/, "the button is .pb-dropdown itself: nothing is wrapped");
  for (const file of ["dropdown.css", "menu.css"]) {
    const source = css(file);
    const classes = [...source.matchAll(/\.([a-z][\w-]*)/g)].map((m) => m[1]).filter((c) => !/^\d/.test(c));
    assert.deepEqual(classes.filter((c) => !c.startsWith("pb-") && c !== "is-active"), [], `${file}: unprefixed class`);
    const vars = [...source.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]);
    assert.deepEqual(vars.filter((v) => !v.startsWith("--pb-")), [], `${file}: non-Pebble variable`);
  }
});

test("the dropdown never moves or wraps the select (frameworks own those nodes)", () => {
  const source = script("dropdown.js");
  assert.doesNotMatch(source, /\.append\(select\)|wrap\.append|before\(wrap\)/);
  assert.match(source, /select\.after\(button\)/);
});

test("the menu column cannot grow past the panel, and the segmented control can shrink", () => {
  assert.match(css("menu.css"), /\.pb-menu \{[^}]*grid-template-columns: minmax\(0, 1fr\)/s);
  assert.match(css("form.css"), /\.pb-seg \{[^}]*min-width: 0/s);
});
