import * as React from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Button from './Button.jsx'

/**
 * Services arc carousel: service photos hung on the rim of a wheel whose hub
 * sits off the left edge, so only a gentle arc of them shows. The card on the
 * wheel's equator lies flat; every card above it tips back and every card
 * below tips forward, each one turned to face the hub.
 *
 * The page scroll drives it. The stage pins while you scroll through the
 * section, the wheel rolls one card per stretch of scroll, and when you stop
 * it settles on the nearest card with a slow ease in and out. Beside the flat
 * card, the service's number, name, price and full description swap in.
 *
 * One number, the position, drives every card. GSAP's ScrollTrigger scrubs
 * it; frames are written straight to each card's transform.
 */

gsap.registerPlugin(ScrollTrigger)

// #region wheel
/** Where item `i` sits relative to the position, wrapped to [-n/2, n/2). */
function offsetOf(i, pos, n) {
  if (n <= 0) return 0
  const d = (((i - pos) % n) + n) % n
  return d >= n / 2 ? d - n : d
}

/** Cards on the rim: the list repeated to at least ten, so the wrap happens off screen. */
function ringSize(len) {
  return len > 0 ? Math.ceil(10 / len) * len : 0
}

function wrapIndex(i, n) {
  if (n <= 0) return 0
  return ((Math.round(i) % n) + n) % n
}

/**
 * Proportions measured off the reference at 680px tall: the flat card is
 * 0.30 of the height wide, its centre 0.284 in from the left, and the hub
 * 0.71 of the height behind it. `u` is that height, shrunk on narrow stages.
 */
function geometry(w, h, narrow = false) {
  // Narrow stages: the flat card sits centred above the bottom-aligned text.
  if (narrow) {
    const cardW = Math.min(0.82 * w, 0.5 * h)
    const radius = 2.4 * cardW
    return { cardW, cardH: cardW / 1.65, radius, hubX: w / 2 - radius, hubY: 0.35 * h }
  }
  const u = Math.min(h, w / 0.47)
  const cardW = 0.3 * u
  return { cardW, cardH: cardW / 1.65, radius: 0.71 * u, hubX: 0.284 * u - 0.71 * u, hubY: 0.475 * h }
}

/**
 * Centre and turn (degrees) of a card `d` steps after the flat one. Later
 * cards wait below, so scrolling on rolls the wheel up.
 */
function place(d, stepDeg, g) {
  const deg = d * stepDeg
  const a = (deg * Math.PI) / 180
  return { x: g.hubX + g.radius * Math.cos(a), y: g.hubY + g.radius * Math.sin(a), rot: deg }
}

/**
 * How far the wheel reaches above and below a stage `h` tall before its cards
 * have left off the left edge. The section is given that much extra room so
 * the images are never sliced off. Narrow stages get none: there the text
 * below and the title above hide the cut.
 */
function bleedOf(h, g, narrow) {
  if (narrow) return { top: 0, bottom: 0 }
  let reach = 0
  for (let deg = 0; deg <= 90; deg++) {
    const a = (deg * Math.PI) / 180
    const halfW = (g.cardW * Math.cos(a) + g.cardH * Math.sin(a)) / 2
    const halfH = (g.cardW * Math.sin(a) + g.cardH * Math.cos(a)) / 2
    if (g.hubX + g.radius * Math.cos(a) + halfW <= 0) break
    reach = g.radius * Math.sin(a) + halfH
  }
  return {
    top: Math.ceil(Math.max(0, reach - g.hubY)),
    bottom: Math.ceil(Math.max(0, reach - (h - g.hubY))),
  }
}

/**
 * Card steps along the section. Looping, the section runs one step past the
 * last card, back round to the first, so its bottom looks exactly like its top
 * and the scroll can jump from one to the other unseen.
 */
function spans(count, loop) {
  return Math.max(0, loop ? count : count - 1)
}

/** The wheel's position for a scroll progress (0-1) after `laps` trips through the section. */
function positionAt(progress, laps, steps) {
  return (progress + laps) * steps
}

/** Scroll offset inside the section that brings card `i` flat. */
function scrollFor(i, steps, start, end) {
  return steps > 0 ? start + (i / steps) * (end - start) : start
}
// #endregion

const CSS = `
.acc-track{position:relative;background:var(--color-background)}
.acc-stage{position:sticky;top:0}
.acc-stage[data-narrow]{overflow:hidden}
.acc-card{position:absolute;left:0;top:0;overflow:hidden;will-change:transform;cursor:pointer;background:#e4e8e6;
  box-shadow:0 1px 2px rgba(0,0,0,.08),0 14px 34px -10px rgba(0,0,0,.38)}
.acc-card>img{display:block;width:100%;height:100%;max-width:none;object-fit:cover;pointer-events:none}
.acc-card:focus-visible{outline:2px solid var(--color-accent);outline-offset:3px}
.acc-head{--acc-nav:0px;position:absolute;top:calc(var(--acc-nav) + 32px);right:6vw;margin:0;transition:top .3s ease-out}
.acc-head[data-pinned]{--acc-nav:var(--navbar-offset,0px)}
.acc-cap{position:absolute;right:6vw;transform:translateY(-50%);color:var(--color-dark)}
.acc-num{font-size:20px;letter-spacing:.08em;font-variant-numeric:tabular-nums;color:var(--color-accent);margin:0 0 18px}
.acc-title{margin:0;font-size:clamp(30px,min(5.4vw,9vh),84px);line-height:.98;letter-spacing:-.02em}
.acc-price{margin:14px 0 0;font-size:clamp(20px,3.4vh,28px)}
.acc-desc{margin:18px 0 0;max-width:52ch;font-size:18px;line-height:1.35;white-space:pre-line;
  color:color-mix(in srgb,var(--color-dark) 70%,transparent)}
.acc-action{margin-top:28px}
.acc-cap[data-narrow]{left:0 !important;right:0;top:auto !important;bottom:0;max-height:65%;transform:none;
  padding:32px 12px calc(16px + 100vh - 100dvh);overflow-y:auto;
  background:linear-gradient(to bottom,transparent,var(--color-background) 32px)}
.acc-cap[data-narrow] .acc-num{font-size:16px;margin-bottom:8px}
.acc-cap[data-narrow] .acc-title{font-size:32px}
.acc-cap[data-narrow] .acc-price{margin-top:8px;font-size:20px}
.acc-cap[data-narrow] .acc-desc{margin-top:10px;font-size:16px}
.acc-cap[data-narrow] .acc-action{margin-top:16px}
.acc-cap[data-narrow] .acc-action>a{width:100%}
.acc-head[data-narrow]{top:var(--acc-nav);right:0;left:0 !important;padding:16px 12px 32px;pointer-events:none;
  background:linear-gradient(to bottom,var(--color-background) 55%,transparent)}
@media (max-height:600px){
  .acc-head{top:calc(var(--acc-nav) + 12px)}
  .acc-num{margin-bottom:6px}
  .acc-price{margin-top:6px}
  .acc-desc{margin-top:8px;font-size:15px}
  .acc-action{margin-top:12px}
}
.acc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
`

/**
 * `items`: { src, alt, title, price, description } per service.
 * `height` is the pinned stage and must be a definite length; `scrollPerCard`
 * is a fraction of it. `loop` traps the page in the section, so leave it off
 * unless the carousel is the whole page. Set `underNavbar` when it opens a
 * page: the stage then starts behind the navbar and fills the screen on load.
 */
export default function ServicesArcCarousel({
  items,
  heading = 'Services',
  height = '100vh',
  scrollPerCard = 0.6,
  step = 14,
  radius = 16,
  loop = false,
  underNavbar = false,
  bookTo = '/contact',
  onIndexChange,
  className = '',
}) {
  const count = items.length
  const n = ringSize(count)
  const cards = React.useMemo(() => Array.from({ length: n }, (_, i) => items[i % count]), [items, n, count])
  const trackRef = React.useRef(null)
  const stageRef = React.useRef(null)
  const capRef = React.useRef(null)
  const cardRefs = React.useRef([])
  const pos = React.useRef({ v: 0 })
  const st = React.useRef(null)
  const geo = React.useRef(geometry(1, 1))
  const [index, setIndex] = React.useState(0)
  const [narrow, setNarrow] = React.useState(false)
  const [pinned, setPinned] = React.useState(false)
  const [bleed, setBleed] = React.useState({ top: 0, bottom: 0 })
  const [reduced, setReduced] = React.useState(false)
  const onIndexRef = React.useRef(onIndexChange)
  onIndexRef.current = onIndexChange
  const headRef = React.useRef(null)

  const placeCaption = React.useCallback(() => {
    const cap = capRef.current
    const el = stageRef.current
    if (!cap || !el) return
    const g = geo.current
    const left = g.hubX + g.radius + g.cardW / 2 + Math.max(24, 0.06 * el.clientHeight) + 'px'
    cap.style.top = g.hubY + 'px'
    cap.style.left = left
    if (headRef.current) headRef.current.style.left = left
  }, [])

  const render = React.useCallback(() => {
    const g = geo.current
    const p = pos.current.v
    for (let i = 0; i < n; i++) {
      const el = cardRefs.current[i]
      if (!el) continue
      const d = offsetOf(i, p, n)
      const c = place(d, step, g)
      el.style.transform =
        "translate3d(" + (c.x - g.cardW / 2).toFixed(2) + "px," + (c.y - g.cardH / 2).toFixed(2) + "px,0) rotate(" + c.rot.toFixed(3) + "deg)"
      // Lower cards overlap the ones above them.
      el.style.zIndex = String(Math.round((n + d) * 10))
    }
    const now = wrapIndex(p, count)
    setIndex((prev) => (prev === now ? prev : now))
  }, [n, count, step])

  // The extra room moves the section, so scroll positions need measuring again.
  React.useEffect(() => {
    ScrollTrigger.refresh()
  }, [bleed.top, bleed.bottom])

  React.useEffect(() => {
    onIndexRef.current?.(index)
  }, [index])

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const on = () => setReduced(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])

  // Size: every length is a fraction of the stage height.
  React.useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      const isNarrow = el.clientWidth < 0.9 * el.clientHeight || el.clientWidth < 640
      const g = geometry(el.clientWidth, el.clientHeight, isNarrow)
      geo.current = g
      for (const c of cardRefs.current) {
        if (!c) continue
        c.style.width = g.cardW + "px"
        c.style.height = g.cardH + "px"
      }
      placeCaption()
      setNarrow(isNarrow)
      setBleed(bleedOf(el.clientHeight, g, isNarrow))
      render()
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [render, placeCaption])

  React.useLayoutEffect(placeCaption, [count, placeCaption])

  // The page scroll rolls the wheel; letting go settles on the nearest card.
  // The wheel chases the scroll with a little lag, like a scrub.
  const steps = spans(count, loop)
  React.useEffect(() => {
    const track = trackRef.current
    if (!track || count < 2) return
    let laps = 0
    let target = 0
    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      onToggle: (self) => setPinned(self.isActive),
      snap: reduced ? undefined : { snapTo: 1 / steps, duration: { min: 0.5, max: 1.4 }, delay: 0.12, ease: "power2.inOut" },
      onUpdate: (self) => {
        // Looping: the bottom of the section looks like its top, so jump there unseen.
        if (loop && self.progress >= 1 && self.direction > 0) {
          laps += 1
          self.scroll(self.start + 1)
          return
        }
        target = positionAt(self.progress, laps, steps)
      },
    })
    // At the very top there is no scroll left to fire onUpdate, so a wheel up wraps.
    const onWheel = (e) => {
      if (!loop || e.deltaY >= 0 || trigger.scroll() > trigger.start + 1) return
      const r = track.getBoundingClientRect()
      if (r.top > 1 || r.bottom < window.innerHeight - 1) return
      laps -= 1
      trigger.scroll(trigger.end - 1)
    }
    window.addEventListener("wheel", onWheel, { passive: true })
    target = positionAt(trigger.progress, 0, steps)
    pos.current.v = target
    const tick = (_t, dt) => {
      const p = pos.current.v
      const next = reduced ? target : p + (target - p) * (1 - Math.exp(-dt / 110))
      if (Math.abs(next - p) < 1e-4 && next === target) return
      pos.current.v = Math.abs(target - next) < 1e-4 ? target : next
      render()
    }
    gsap.ticker.add(tick)
    st.current = trigger
    setPinned(trigger.isActive)
    render()
    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener("wheel", onWheel)
      trigger.kill()
      st.current = null
    }
  }, [count, steps, loop, reduced, render])

  // The caption swaps in with the flat card.
  React.useLayoutEffect(() => {
    const cap = capRef.current
    if (!cap || reduced) return
    cap.scrollTop = 0
    const tw = gsap.fromTo(
      cap.querySelectorAll(".acc-num,.acc-title,.acc-price,.acc-desc,.acc-action"),
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: "power2.out", stagger: 0.05 },
    )
    return () => void tw.kill()
  }, [index, count, reduced])

  const bringFlat = (i) => {
    const s = st.current
    if (!s) return
    const top = scrollFor(i % count, steps, s.start, s.end)
    // Go through Lenis when it's running, so the two don't fight over the scroll.
    if (window.__lenis) window.__lenis.scrollTo(top, { immediate: reduced })
    else window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
  }

  const current = items[index]
  const pad = (v) => String(v).padStart(2, '0')
  return (
    // The extra room for the images is padding, so the page background covers it.
    // A margin would let it spill past the page and put cards over the footer.
    <div
      style={{
        marginTop: underNavbar ? 'calc(-1 * var(--navbar-height, 0px))' : 0,
        paddingTop: underNavbar ? 0 : bleed.top,
        paddingBottom: bleed.bottom,
      }}
    >
      <div
        ref={trackRef}
        className={'acc-track ' + className}
        style={{
          height: 'calc(' + height + ' * ' + (1 + steps * scrollPerCard) + ')',
        }}
        role="region"
        aria-roledescription="carousel"
        aria-label={heading}
      >
        <style>{CSS}</style>
        <div
          ref={stageRef}
          className="acc-stage"
          data-narrow={narrow ? '' : undefined}
          style={{ height, clipPath: narrow ? undefined : `inset(${-bleed.top}px 0 ${-bleed.bottom}px)` }}
        >
          {cards.map((it, i) => (
            <div
              key={i}
              ref={(el) => {
                cardRefs.current[i] = el
              }}
              className="acc-card"
              style={{ borderRadius: radius }}
              role="button"
              tabIndex={i < count ? 0 : -1}
              aria-hidden={i < count ? undefined : true}
              aria-roledescription="slide"
              aria-label={(it.title ?? it.alt ?? 'Service') + ', ' + ((i % count) + 1) + ' of ' + count}
              onClick={() => bringFlat(i)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  bringFlat(i)
                }
              }}
            >
              {it.src && <img src={it.src} alt={it.alt ?? ''} draggable={false} loading="lazy" decoding="async" />}
            </div>
          ))}
          <h2 ref={headRef} className="acc-head" data-narrow={narrow ? '' : undefined} data-pinned={pinned || underNavbar ? '' : undefined} style={{ zIndex: n * 20 }}>
            {heading}
          </h2>
          {current && (
            <div ref={capRef} className="acc-cap" data-narrow={narrow ? '' : undefined} style={{ zIndex: n * 20 }}>
              <p className="acc-num">
                {pad(index + 1)} / {pad(count)}
              </p>
              <h3 className="acc-title">{current.title}</h3>
              {current.price && <p className="acc-price">{current.price}</p>}
              {current.description && <p className="acc-desc">{current.description}</p>}
              <div className="acc-action">
                <Button to={bookTo}>Book now</Button>
              </div>
            </div>
          )}
          <p className="acc-sr" aria-live="polite">
            {current ? 'Service ' + (index + 1) + ' of ' + count + ': ' + current.title : ''}
          </p>
        </div>
      </div>
    </div>
  )
}
