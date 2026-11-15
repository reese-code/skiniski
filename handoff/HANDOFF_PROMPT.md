# Prompt: port the navbar + mobile menu into this project

Copy everything below the line into Claude Code in the target project, and place `Navbar.jsx` (the file next to this one) somewhere Claude can read it, e.g. the project root or `src/components/`.

---

I'm adding a navbar with a full-screen animated mobile menu to this project. A reference implementation is in `Navbar.jsx` (attached or at `<PATH TO Navbar.jsx>`). It came from another site, so **keep the structure and animation behavior exactly, but restyle everything to match this project's design system.** Don't copy the other site's colors, fonts, or content.

## What the reference does (preserve this)

**Bar**
- Full-width `<header>`, relative positioned, solid background. Inside: logo (left), desktop links + CTA button (center/right), hamburger (mobile only).
- Breakpoint: desktop nav at `md` (768px) and up; hamburger below. Mobile bar has tighter horizontal padding (`px-3` vs `px-5`).
- The header measures its own height with `ResizeObserver` and writes it to the CSS variable `--navbar-height` on `<html>`. The mobile overlay uses it to offset its content below the bar.

**Hamburger**
- Two 2px bars, 28x24px hit area, that rotate into an X on open (translate ±4.5px + rotate ±45deg, 300ms ease-in-out). It sits at `z-20`, above the overlay (`z-10`), so it stays clickable and visible. The logo is also `z-20`.
- `aria-label` toggles between "Open menu"/"Close menu"; `aria-expanded` is set.

**Mobile overlay**
- `position: fixed`, full viewport (`h-dvh`), `overflow-y-auto`, solid brand background color, hidden at `md+`.
- Reveal is a **circular clip-path** expanding from the top center: closed `circle(0px at 50% -10%)`, open `circle(1600px at 50% -10%)`. Open: 450ms ease-out. Close: 260ms ease-in, with a simultaneous `translateY(-100%)` slide-up.
- Two state flags: `revealed` (the shape) and `contentVisible` (the links). On close, content fades out first (140ms), then the circle collapses. Don't merge them into one flag.
- Menu links are large display text (64px on the reference, line-height 115%), stacked with a gap, and fade up (opacity 0→1, translateY 16px→0, 220ms) with a 60ms stagger starting at 450ms, so they appear after the circle opens. The bottom block (socials, contact info, CTA) fades in last as one more stagger step.
- Layout inside the overlay: links at the top, bottom block pinned to the bottom (`justify-between`, `flex-1`), top padding `calc(var(--navbar-height) + 2rem)`.
- Closed-state links get `tabIndex={-1}` and the overlay gets `aria-hidden`; `pointer-events: none` when closed.
- While open: `document.body.style.overflow = 'hidden'`, call `window.__lenis?.stop()` / `.start()` if this project uses Lenis (drop those two lines if it doesn't), and close automatically if the window resizes to `>= 768px`.
- Clicking any link, the logo, or the CTA closes the menu.

## What to adapt to this project

1. **Design tokens.** The reference uses Tailwind v4 theme tokens `bg-background` (bar bg), `text-dark` / `bg-dark` (text + hamburger bars), `bg-accent` (overlay bg). Map these to this project's equivalents (colors, dark/light contrast, whether the overlay should be a brand color, dark, or light). Check that hamburger bars and menu text are legible against both the bar and the overlay colors.
2. **Typography.** Use this project's fonts and scale for desktop links and menu links. The 64px menu-link size is a display size; pick what fits this brand (it should be the largest/most expressive text on the mobile screen, but must not wrap awkwardly at 320px width for the longest label).
3. **Styling system.** If the project isn't Tailwind, translate the classes to the project's approach (CSS modules, styled-components, plain CSS). Keep the inline `style` objects for the animations as they are, since they depend on runtime state.
4. **Router.** The reference uses `react-router-dom` `Link`. Swap for `next/link`, `<a>`, etc. if needed. Hash links (e.g. `/#services`) work with the project's scroll setup, or adjust them.
5. **Content.** Wire up this project's logo, links, CTA, and (optionally) a `menuFooter` with social links / contact info / address. Remove the footer block entirely if this site doesn't need it. The link list and CTA are props; hard-code or source them however the project already handles site config.
6. **CTA button.** Pass this project's existing button component via `CtaButton` (it must accept `to`, `className`, `onClick`, `tabIndex`) or remove the CTA if not wanted. Don't use the fallback `DefaultCta` in production.
7. **Existing header.** If the project already has a header/nav, replace it rather than adding a second one. Keep any existing behavior I'd want to keep (sticky/fixed positioning, transparent-over-hero, active-link state), and tell me if it conflicts with the overlay. The reference header is in normal flow (not fixed); if this one must be fixed or sticky, make sure the overlay's `z-index` stays above page content and below nothing else.

## Done when

- Desktop (≥768px) shows logo, links, CTA; no hamburger.
- Mobile shows logo + hamburger; tapping opens the circular reveal with staggered links; X closes it with the quick collapse; page behind doesn't scroll while open.
- Resizing across 768px with the menu open closes it cleanly.
- Keyboard: Tab can't reach hidden menu links when closed; focus order is sensible when open.
- Verify in the browser at ~375px and ~1280px widths and show me screenshots of open/closed states, then summarize what you remapped from the reference's tokens.
