import React, { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import createKoiPond from './koiPondEngine.js'

gsap.registerPlugin(ScrollTrigger)

// Hero background: ASCII koi swimming (from the "Koi Pond Effect" artifact).
// - Follows the site's light/dark switch by watching --inv on <html> (0 = dark, 1 = light).
// - Soft fade at the bottom edge so the pond melts into the next section (no hard cut at 100vh).
// - As you scroll past the hero the koi blur and fade out, same pace as the other reveals.
export default function KoiPond({ className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !createKoiPond) return
    const html = document.documentElement
    const mode = () => (parseFloat(getComputedStyle(html).getPropertyValue('--inv')) >= 0.5 ? 'light' : 'dark')
    // background: false lets the site's own page colour show through; no grid
    const pond = createKoiPond(el, { theme: mode(), background: false, grid: false })
    let current = mode()
    const mo = new MutationObserver(() => {
      const next = mode()
      if (next !== current) { current = next; pond.setTheme(next) }
    })
    mo.observe(html, { attributes: true, attributeFilter: ['style', 'class'] })
    return () => { mo.disconnect(); pond.destroy() }
  }, [])

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { filter: 'blur(0px)', opacity: 1 },
        {
          filter: 'blur(12px)',
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 1.5 },
          // drop the filter entirely when back at the top (blur(0) still costs a filter pass)
          onReverseComplete: () => gsap.set(el, { clearProps: 'filter' }),
        }
      )
    }, el)
    return () => ctx.revert()
  }, [])

  // fade the bottom 35% so the koi dissolve into the section below instead of being cut off
  const fade = 'linear-gradient(to bottom, #000 0%, #000 65%, transparent 100%)'
  return (
    <div
      ref={ref}
      aria-hidden='true'
      className={`relative pointer-events-none ${className}`}
      style={{ maskImage: fade, WebkitMaskImage: fade }}
    />
  )
}
