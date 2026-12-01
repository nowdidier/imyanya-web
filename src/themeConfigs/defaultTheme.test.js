import test from "node:test";
import assert from "node:assert/strict";
import defaultTheme, {
  buildPaletteColors,
  buildThemeOptions,
} from "./defaultTheme.js";

test("buildThemeOptions creates valid light and dark mode palettes", () => {
  const light = buildThemeOptions("light");
  const dark = buildThemeOptions("dark");

  assert.equal(light.palette.mode, "light");
  assert.equal(light.palette.background.default, "#f8f9fa");
  assert.equal(light.palette.background.paper, "#ffffff");
  assert.equal(light.palette.text.primary, "#212529");

  assert.equal(dark.palette.mode, "dark");
  assert.equal(dark.palette.background.default, "#0b0f19");
  assert.equal(dark.palette.background.paper, "#121826");
  assert.equal(dark.palette.text.primary, "#f1f5f9");
  assert.notEqual(dark.palette.text.primary, dark.palette.background.paper);
});

test("buildPaletteColors keeps semantic surfaces defined in both modes", () => {
  for (const mode of ["light", "dark"]) {
    const colors = buildPaletteColors(mode);
    assert.ok(colors.primary.main);
    assert.ok(colors.surface.subtle);
    assert.ok(colors.surface.tintBlue);
    assert.ok(colors.surface.tintPurple);
    assert.ok(colors.card.background);
  }
});

test("default export preserves backward-compatible light theme structure", () => {
  assert.equal(defaultTheme.palette.mode, "light");
  assert.ok(defaultTheme.typography.h1);
  assert.ok(defaultTheme.customShadows.glow);
});
