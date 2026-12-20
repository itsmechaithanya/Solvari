import React, { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Typewriter effect: characters appear one by one (with a blinking caret) when the text comes into view.
// Space for the full text is kept from the start, so nothing around it shifts.
//
// Tweak to taste:
//   speed – seconds per character
//   start – ScrollTrigger position that starts the typing
export default function TypeText({ as: Tag = 'p', className = '', text, speed = 0.04, start = 'top 90%', delay = 0 }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ctx = gsap.context(() => {
      const chars = Array.from(el.querySelectorAll('.tt-char'))
      // the caret is drawn after whichever character has .tt-current (see index.css)
      const setCurrent = (i) => chars.forEach((c, j) => c.classList.toggle('tt-current', j === i))
      const tl = gsap.timeline({
        delay,
        scrollTrigger: { trigger: el, start, toggleActions: 'play none none reverse' },
        onReverseComplete: () => { setCurrent(-1); el.classList.remove('tt-blink') },
      })
      chars.forEach((c, i) => {
        tl.set(c, { opacity: 1 }, `+=${speed}`).add(() => setCurrent(i))
      })
      // caret blinks a few times at the end, then disappears
      tl.add(() => el.classList.add('tt-blink'), '+=0.1')
        .add(() => { el.classList.remove('tt-blink'); setCurrent(-1) }, '+=2.4')
    }, el)
    return () => ctx.revert()
  }, [text, speed, start, delay])

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      <span aria-hidden="true">
        {Array.from(text).map((ch, i) => (
          <span key={i} className="tt-char" style={{ opacity: 0 }}>
            {ch}
          </span>
        ))}
      </span>
    </Tag>
  )
}
