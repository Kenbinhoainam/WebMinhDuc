import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import postcss from 'postcss';

const [heroCss, navCss] = await Promise.all([
  readFile('src/hero-media.css', 'utf8'),
  readFile('src/sprint-navigation.css', 'utf8'),
]);

const heroSheet = postcss.parse(heroCss);
const navSheet = postcss.parse(navCss);

function hasDecl(root, selectorFragment, prop, valueTest) {
  let matched = false;
  root.walkRules((rule) => {
    if (!rule.selector.includes(selectorFragment)) return;
    rule.walkDecls(prop, (decl) => {
      if (valueTest(decl.value, rule)) matched = true;
    });
  });
  return matched;
}

function hasMediaRule(root, mediaPattern, selectorFragment, prop, valueTest) {
  let matched = false;
  root.walkAtRules('media', (atRule) => {
    if (!mediaPattern.test(atRule.params)) return;
    atRule.walkRules((rule) => {
      if (!rule.selector.includes(selectorFragment)) return;
      rule.walkDecls(prop, (decl) => {
        if (valueTest(decl.value, rule)) matched = true;
      });
    });
  });
  return matched;
}

assert.ok(
  hasDecl(heroSheet, '.home-hero', '--header-row', (v) => v === '0px'),
  'Desktop home hero overlays transparent header with --header-row: 0px',
);
assert.ok(
  hasDecl(heroSheet, '.home-hero', '--hero-room', (v) => v.includes('clamp(')),
  'Desktop home hero uses responsive clamp() height for --hero-room',
);
assert.ok(
  hasDecl(heroSheet, '.pub-hero-photo', 'object-fit', (v) => v === 'cover'),
  'Corporate Blue V6 architectural hero photograph fills banner cleanly with object-fit: cover',
);
assert.ok(
  hasMediaRule(heroSheet, /max-width:\s*1279px/, '.home-hero', '--header-row', (v) => v === '80px'),
  'Compact/touch viewports below 1280px reserve 80px header row',
);
assert.ok(
  hasMediaRule(heroSheet, /max-width:\s*767px/, '.home-hero', '--header-row', (v) => v === '72px')
    && hasMediaRule(heroSheet, /max-width:\s*767px/, '.home-hero', 'min-height', (v) => v === '0'),
  'Mobile viewports <= 767px reserve 72px header row and collapse min-height lock',
);
assert.ok(
  hasMediaRule(heroSheet, /max-width:\s*767px/, '.hero-actions', 'display', (v) => v === 'grid')
    && hasMediaRule(heroSheet, /max-width:\s*767px/, '.pub-hero-curve', 'height', (v) => v === '44px'),
  'Mobile hero stacks CTA buttons in grid and narrows bottom curve divider to 44px',
);
assert.ok(
  hasMediaRule(heroSheet, /prefers-reduced-motion:\s*no-preference/, '.home-hero', 'animation', () => true)
    || heroCss.includes('prefers-reduced-motion: no-preference'),
  'Hero motion only activates under prefers-reduced-motion: no-preference',
);
assert.ok(
  heroCss.includes('forced-colors: active'),
  'Hero CSS handles forced-colors: active legibility mode',
);

let hasLightHomeHeaderOverride = false;
navSheet.walkAtRules('media', (atRule) => {
  if (!/min-width:\s*1024px/.test(atRule.params)) return;
  atRule.walkRules((rule) => {
    if (rule.selector.includes('data-show-brand="true"') && rule.selector.includes('.site-header')) {
      hasLightHomeHeaderOverride = true;
    }
  });
});
assert.ok(
  hasLightHomeHeaderOverride,
  'Sprint navigation CSS keeps dark-ink desktop override on Corporate Blue V6 bright hero band',
);

console.log('PASS hero-responsive: V6 architectural hero tokens, responsive header clearance, forced-colors and reduced-motion verified');
