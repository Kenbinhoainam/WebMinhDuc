import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import postcss from 'postcss';

const brandTypeCss = await readFile('src/brand-type.css', 'utf8');
const pubTokensCss = await readFile('src/public-tokens.css', 'utf8');
const mainTsx = await readFile('src/main.tsx', 'utf8');

// Verify import order: brand-type -> brand-colors -> public-tokens -> styles
const lines = mainTsx.split('\n').map(l => l.trim());
const idxBrandColors = lines.findIndex(l => l.includes('./brand-colors.css'));
const idxPubTokens = lines.findIndex(l => l.includes('./public-tokens.css'));
const idxStyles = lines.findIndex(l => l.includes('./styles.css'));
assert.ok(idxBrandColors >= 0 && idxPubTokens > idxBrandColors && idxStyles > idxPubTokens,
  'CSS cascade order: brand-colors -> public-tokens -> styles');

// Verify :root --font-body stays Roboto for Header and CMS Admin Demo parity
const brandSheet = postcss.parse(brandTypeCss);
let rootFontBody = '';
brandSheet.walkRules(':root', rule => {
  rule.walkDecls('--font-body', decl => { rootFontBody = decl.value; });
});
assert.match(rootFontBody, /^['"]?Roboto['"]?/, ':root --font-body stays Roboto');

// Verify public-tokens.css defines required --pub-* tokens and scoped Inter text role
const pubSheet = postcss.parse(pubTokensCss);
const rootTokens = {};
pubSheet.walkRules(':root', rule => {
  if (rule.parent?.type === 'root') {
    rule.walkDecls(d => { rootTokens[d.prop] = d.value; });
  }
});

for (const token of [
  '--pub-font-text', '--pub-font-heading', '--pub-eyebrow', '--pub-h2', '--pub-h2-compact',
  '--pub-h3', '--pub-h3-solution', '--pub-lead', '--pub-body', '--pub-small',
  '--pub-stat', '--pub-stat-sup', '--pub-button', '--pub-ink-heading', '--pub-ink-body',
  '--pub-accent', '--pub-link', '--pub-surface', '--pub-surface-tint', '--pub-surface-blue',
  '--pub-surface-warm', '--pub-surface-navy', '--pub-overlay-solution', '--pub-hairline',
  '--pub-hairline-strong', '--pub-gradient-contact', '--pub-scrim-top', '--pub-scrim-bottom',
  '--pub-section-y', '--pub-head-gap', '--pub-radius-card', '--pub-radius-tile',
  '--pub-radius-panel', '--pub-radius-input', '--pub-radius-media',
  '--pub-ease-out', '--pub-ease-std', '--pub-ease-ui', '--pub-ease-aos',
  '--pub-dur-hover', '--pub-dur-ui', '--pub-dur-reveal', '--pub-dur-image-hover',
  '--pub-shift-reveal', '--pub-shift-stat', '--pub-stagger', '--pub-rail-slide',
]) {
  assert.ok(rootTokens[token], `Missing public token: ${token}`);
}

assert.match(rootTokens['--pub-font-text'], /^['"]?Be Vietnam Pro['"]?/, '--pub-font-text starts with Be Vietnam Pro');
assert.match(rootTokens['--pub-font-heading'], /^['"]?Montserrat['"]?/, '--pub-font-heading starts with Montserrat');

// Verify CJK & Korean overrides keep Be Vietnam Pro / Montserrat first and preserve script rules
for (const lang of ['zh-Hans', 'ko', 'ja']) {
  let found = '';
  let foundHeading = '';
  pubSheet.walkRules(`html[lang="${lang}"]`, rule => {
    rule.walkDecls('--pub-font-text', d => { found = d.value; });
    rule.walkDecls('--pub-font-heading', d => { foundHeading = d.value; });
  });
  assert.match(found, /^['"]?Be Vietnam Pro['"]?/, `${lang}: --pub-font-text keeps Be Vietnam Pro first for Latin & digits`);
  assert.match(foundHeading, /^['"]?Montserrat['"]?/, `${lang}: --pub-font-heading keeps Montserrat first for display digits`);
}

// Verify scoped selector covers .pub-type AND public main content outside .home-hero and .site-header / CMS
let scopeRuleMatched = false;
pubSheet.walkRules(rule => {
  if (rule.selector.includes('.pub-type') && rule.selector.includes('.site-header ~ main#main > :not(.home-hero)')) {
    const props = {};
    rule.walkDecls(d => { props[d.prop] = d.value; });
    if (props['--font-body'] === 'var(--pub-font-text)' && props['font-family'] === 'var(--pub-font-text)') {
      scopeRuleMatched = true;
    }
  }
});
assert.ok(scopeRuleMatched, 'Scoped rule applies Inter text token to .pub-type and public inner content without affecting Header, Hero, or CMS');

// Verify reduced-motion token collapse
let reducedDurHover = '';
pubSheet.walkAtRules('media', at => {
  if (at.params.includes('prefers-reduced-motion: reduce')) {
    at.walkRules(':root', r => r.walkDecls('--pub-dur-hover', d => { reducedDurHover = d.value; }));
  }
});
assert.equal(reducedDurHover, '0ms', 'Reduced motion collapses --pub-dur-hover to 0ms');

// Verify inner-page Inter diacritic safety rule preserves Header, Hero, and CMS isolation
let innerHeadingGuardMatched = false;
pubSheet.walkRules(rule => {
  if (rule.selector.includes('.md-page-masthead h1') && rule.selector.includes('.ed-story .ed-story-head h1')) {
    const props = {};
    rule.walkDecls(d => { props[d.prop] = d.value; });
    if (Number.parseFloat(props['line-height']) >= 1.2) {
      innerHeadingGuardMatched = true;
    }
  }
});
assert.ok(innerHeadingGuardMatched, 'Inner-page Inter diacritic guard raises tight h1 line-height >= 1.2 without touching Header or CMS');

console.log('PASS pub-typography: tokens, CJK/KO overrides, inner-page diacritic guard, Header/Hero/CMS isolation and cascade order');
