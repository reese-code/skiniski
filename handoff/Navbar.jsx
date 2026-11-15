// Portable navbar + full-screen mobile menu (circular clip-path reveal,
// staggered links, hamburger -> X). Extracted from the Skin is Ki project.
//
// All site-specific content comes in via props. Colors / fonts / sizes use the
// Tailwind v4 theme tokens listed in HANDOFF_PROMPT.md; remap them to the host
// project's tokens. Zero dependencies besides react and react-router-dom.

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

// Timing (ms). Tweak to taste; keep CLOSE_* shorter than REVEAL_MS.
const REVEAL_MS = 450
const STAGGER_MS = 60
const STAGGER_DURATION_MS = 220
const CLOSE_CONTENT_MS = 140
const CLOSE_BALL_MS = 260

// Viewport width (px) at which the desktop nav takes over. Must match the
// Tailwind `md` breakpoint used in the classes below.
const DESKTOP_BREAKPOINT = 768

const DEFAULT_LINKS = [
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/contact', label: 'Contact' },
]

/**
 * @param {object} props
 * @param {string} props.brandName            alt text for the logo
 * @param {string} props.logoSrc              logo image url
 * @param {{to:string,label:string}[]} [props.links]
 * @param {{to:string,label:string}} [props.cta]  e.g. { to: '/contact', label: 'Book now' }
 * @param {React.ReactNode} [props.menuFooter]    extra content pinned to the bottom
 *                                                of the mobile menu (socials, contact info)
 * @param {React.ComponentType} [props.CtaButton] host project's button component;
 *                                                falls back to a plain styled Link
 */
function Navbar({
  brandName = 'Brand',
  logoSrc = '/logo.svg',
  links = DEFAULT_LINKS,
  cta,
  menuFooter,
  CtaButton = DefaultCta,
}) {
  const headerRef = useRef(null)
  const [isOpen, setIsOpen] = useState(false)
  // `revealed` drives the clip-path/transform; `contentVisible` drives link fades.
  // They are split so content can fade out (fast) before the circle collapses.
  const [revealed, setRevealed] = useState(false)
  const [contentVisible, setContentVisible] = useState(false)

  // Publish the header height as --navbar-height so the overlay can offset its
  // content below the bar (and other sections can use it too).
  useLayoutEffect(() => {
    const header = headerRef.current
    if (!header) return

    const setHeight = () => {
      document.documentElement.style.setProperty(
        '--navbar-height',
        `${header.offsetHeight}px`
      )
    }

    setHeight()
    const observer = new ResizeObserver(setHeight)
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (isOpen) {
      setRevealed(true)
      setContentVisible(true)
      return
    }

    setContentVisible(false)
    const timeout = setTimeout(() => setRevealed(false), CLOSE_CONTENT_MS)
    return () => clearTimeout(timeout)
  }, [isOpen])

  // While open: lock page scroll, pause Lenis (if the host uses it), and
  // auto-close if the viewport grows to desktop.
  useEffect(() => {
    if (!isOpen) return

    const closeOnDesktop = () => {
      if (window.innerWidth >= DESKTOP_BREAKPOINT) setIsOpen(false)
    }

    document.body.style.overflow = 'hidden'
    window.__lenis?.stop()
    window.addEventListener('resize', closeOnDesktop)

    return () => {
      document.body.style.overflow = ''
      window.__lenis?.start()
      window.removeEventListener('resize', closeOnDesktop)
    }
  }, [isOpen])

  const closeMenu = () => setIsOpen(false)

  const fadeIn = (index) => ({
    opacity: contentVisible ? 1 : 0,
    transform: contentVisible ? 'translateY(0)' : 'translateY(16px)',
    transition: isOpen
      ? `opacity ${STAGGER_DURATION_MS}ms ease-out ${REVEAL_MS + index * STAGGER_MS}ms, transform ${STAGGER_DURATION_MS}ms ease-out ${REVEAL_MS + index * STAGGER_MS}ms`
      : `opacity ${CLOSE_CONTENT_MS}ms ease-in, transform ${CLOSE_CONTENT_MS}ms ease-in`,
  })

  return (
    <header ref={headerRef} className="relative w-full bg-background">
      <nav className="mx-auto flex items-center justify-between px-5 py-3 max-md:px-3">
        <Link to="/" className="relative z-20 shrink-0" onClick={closeMenu}>
          <img src={logoSrc} alt={brandName} />
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-8 md:flex">
          {links.map(({ to, label }) => (
            <Link key={to} to={to} className="text-dark hover:underline">
              {label}
            </Link>
          ))}
        </div>

        {/* Desktop CTA */}
        {cta && (
          <CtaButton to={cta.to} className="max-md:hidden">
            {cta.label}
          </CtaButton>
        )}

        {/* Hamburger -> X (two bars). Sits above the overlay (z-20 vs z-10). */}
        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
          className="relative z-20 flex h-6 w-7 flex-col items-center justify-center gap-[7px] md:hidden"
        >
          <span
            className={`block h-[2px] w-full bg-dark transition-transform duration-300 ease-in-out ${
              isOpen ? 'translate-y-[4.5px] rotate-45' : ''
            }`}
          />
          <span
            className={`block h-[2px] w-full bg-dark transition-transform duration-300 ease-in-out ${
              isOpen ? '-translate-y-[4.5px] -rotate-45' : ''
            }`}
          />
        </button>
      </nav>

      {/* Mobile overlay: full-viewport, revealed by an expanding circle that
          originates at the top-center (behind the bar). */}
      <div
        className="fixed inset-x-0 top-0 z-10 flex h-dvh flex-col overflow-y-auto bg-accent md:hidden"
        style={{
          transform: revealed ? 'translateY(0)' : 'translateY(-100%)',
          clipPath: revealed
            ? 'circle(1600px at 50% -10%)'
            : 'circle(0px at 50% -10%)',
          transition: isOpen
            ? `clip-path ${REVEAL_MS}ms ease-out, transform 0ms`
            : `clip-path ${CLOSE_BALL_MS}ms ease-in, transform ${CLOSE_BALL_MS}ms ease-in`,
          pointerEvents: isOpen ? 'auto' : 'none',
        }}
        aria-hidden={!isOpen}
      >
        <div
          className="flex flex-1 flex-col justify-between px-3 pb-3 pt-8"
          style={{ paddingTop: 'calc(var(--navbar-height) + 2rem)' }}
        >
          <nav className="flex flex-col gap-3">
            {links.map(({ to, label }, index) => (
              <Link
                key={to}
                to={to}
                onClick={closeMenu}
                className="text-dark leading-[115%]"
                // Large display size for menu links; change per brand.
                style={{ fontSize: '64px', ...fadeIn(index) }}
                tabIndex={isOpen ? 0 : -1}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Bottom block fades in last, after the final link. */}
          <div className="flex flex-col gap-3" style={fadeIn(links.length)}>
            {menuFooter}

            {cta && (
              <CtaButton
                to={cta.to}
                onClick={closeMenu}
                tabIndex={isOpen ? 0 : -1}
              >
                {cta.label}
              </CtaButton>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

function DefaultCta({ to, children, className = '', ...props }) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center justify-center rounded bg-dark px-10 py-3 text-[20px] text-white ${className}`}
      {...props}
    >
      {children}
    </Link>
  )
}

export default Navbar
