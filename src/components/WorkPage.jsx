import React, { useState, useRef, useEffect, useLayoutEffect } from 'react'
import { flushSync, createPortal } from 'react-dom'
import gsap from 'gsap'
import { Flip } from 'gsap/Flip'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import f1 from '../assets/f1.png'
import f2 from '../assets/f2.png'
import f3 from '../assets/f3.png'
import f4 from '../assets/f4.png'
import a1 from '../assets/a1.png'
import a2 from '../assets/a2.png'
import a3 from '../assets/a3.png'
import a4 from '../assets/a4.png'
import m1 from '../assets/m1.png'
import m2 from '../assets/m2.png'
import m3 from '../assets/m3.png'
import footerImg from '../assets/footer.png'
import BlurReveal from './BlurReveal'
import BlurImage from './BlurImage'
import DrawLine from './DrawLine'
import TypeText from './TypeText'

gsap.registerPlugin(Flip, ScrollTrigger)

function WorkProjectRow({ project, isExpanded, shouldAnimate, onToggle, onNavigate }) {
  const descRef = useRef(null)
  const btnRef = useRef(null)
  const stripRef = useRef(null)
  const isFirstRender = useRef(true)
  const rowRef = useRef(null)

  // Row text slides in from left to right with a fade when the row comes into view
  useLayoutEffect(() => {
    const el = rowRef.current
    if (!el) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll('.row-reveal'),
        { x: -40, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
          stagger: 0.12,
          // plays once the row reaches 85% down the screen; reverses if you scroll back above it
          scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
        }
      )
      // Images: curtain reveal from left to right + blur, images stay in place.
      // clip-path wipes each image open; filter/clip are cleared afterwards for performance
      // so it works alongside the light-mode image filter.
      if (stripRef.current) {
        gsap.fromTo(
          stripRef.current.querySelectorAll('.project-img'),
          { clipPath: 'inset(0% 100% 0% 0%)', filter: 'blur(12px)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            filter: 'blur(0px)',
            duration: 1.2,
            ease: 'power3.inOut',
            stagger: 0.12,
            onComplete() { gsap.set(this.targets(), { clearProps: 'filter,clipPath' }) },
            scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
          }
        )
      }
    }, el)
    return () => ctx.revert()
  }, [])

  useLayoutEffect(() => {
    if (!isExpanded && stripRef.current) {
      stripRef.current.scrollLeft = 0
      if (typeof stripRef.current.scrollTo === 'function') {
        stripRef.current.scrollTo({ left: 0, behavior: 'instant' })
      }
    }
  }, [isExpanded])

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      if (isExpanded) {
        gsap.set(descRef.current, { opacity: 1 })
        if (btnRef.current) gsap.set(btnRef.current, { opacity: 1, pointerEvents: 'auto' })
      } else {
        gsap.set(descRef.current, { opacity: 0, pointerEvents: 'none' })
        if (btnRef.current) gsap.set(btnRef.current, { opacity: 0, pointerEvents: 'none' })
      }
      return
    }

    // Only animate if this is the div that was selected by the user
    if (!shouldAnimate) {
      if (isExpanded) {
        gsap.set(descRef.current, { opacity: 1, pointerEvents: 'auto' })
        if (btnRef.current) gsap.set(btnRef.current, { opacity: 1, pointerEvents: 'auto' })
      } else {
        gsap.set(descRef.current, { opacity: 0, pointerEvents: 'none' })
        if (btnRef.current) gsap.set(btnRef.current, { opacity: 0, pointerEvents: 'none' })
      }
      return
    }

    if (isExpanded) {
      // Pure opacity fade from 0 to 100%
      gsap.fromTo(
        descRef.current,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.5,
          delay: 0.15,
          ease: 'power2.out',
          onStart: () => {
            if (descRef.current) descRef.current.style.pointerEvents = 'auto'
          },
        }
      )

      if (btnRef.current) {
        gsap.fromTo(
          btnRef.current,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.45,
            delay: 0.2,
            ease: 'power2.out',
            onStart: () => {
              if (btnRef.current) btnRef.current.style.pointerEvents = 'auto'
            },
          }
        )
      }
    } else {
      // Fade out to 0 opacity
      gsap.to(descRef.current, {
        opacity: 0,
        duration: 0.25,
        ease: 'power2.in',
        onComplete: () => {
          if (descRef.current) descRef.current.style.pointerEvents = 'none'
        },
      })

      if (btnRef.current) {
        gsap.to(btnRef.current, {
          opacity: 0,
          duration: 0.25,
          ease: 'power2.in',
          onComplete: () => {
            if (btnRef.current) btnRef.current.style.pointerEvents = 'none'
          },
        })
      }
    }
  }, [isExpanded, shouldAnimate])

  return (
    <div className='w-full'>
      <DrawLine className='border-t border-[var(--c-3d3d3d)] mx-[5vw] md:mx-[4vw]' />
      <div
        ref={rowRef}
        id={`work-row-${project.id}`}
        onClick={onToggle}
        className='project-row relative w-full py-[2.5vh] md:py-[3.5vh] cursor-pointer select-none transition-colors duration-1000 hover:bg-[var(--row-hover)] group'
      >
        {/* Top Row: Stacked on mobile, 60vw left / 40vw right on desktop */}
        <div className='w-full flex flex-col md:flex-row items-start'>
          {/* Left 60%: Title, Tags, Indicator - fixed columns on desktop so position never shifts */}
          <div className='w-full px-[5vw] md:px-0 md:w-[60vw] md:min-w-[60vw] md:max-w-[60vw] shrink-0 md:pl-[4vw] flex flex-wrap md:flex-nowrap items-start justify-between md:justify-start gap-y-2 md:gap-y-0'>
            <div className='order-1 w-[75%] md:w-[20vw] shrink-0 flex flex-col items-start pr-2'>
              <h1 className='row-reveal title text-[1.45rem] md:text-[2rem] font-gilroy-bold leading-[1.12]'>
                {project.displayName}
              </h1>
              <div
                ref={btnRef}
                className={`opacity-0 pointer-events-none ${!isExpanded ? 'max-md:hidden' : ''}`}
              >
                <div className='flex items-center gap-2'>
                  <button
                    onClick={(e) => { e.stopPropagation(); onNavigate?.(`/cases/${project.id}`) }}
                    className='mt-[2vh] md:mt-[4.5vh] flex items-center whitespace-nowrap shrink-0 gap-[0.5rem] bg-[var(--c-0b0b0b)] hover:bg-[var(--c-ffffff)] hover:text-[var(--c-000000)] transition-all px-4 py-2 text-[0.75rem] md:text-[0.8rem] font-gilroy-medium text-[var(--c-ffffff)] cursor-pointer rounded-[2px] tracking-wide'
                  >
                    <span>VIEW CASE</span>
                    <svg className="w-3.5 h-3.5 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M7 17L17 7M17 7H7M17 7V17" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <button
                    onClick={(e) => e.stopPropagation()}
                    className='mt-[2vh] md:mt-[4.5vh] flex items-center whitespace-nowrap shrink-0 gap-[0.5rem] bg-[var(--c-0b0b0b)] hover:bg-[var(--c-ffffff)] hover:text-[var(--c-000000)] transition-all px-4 py-2 text-[0.75rem] md:text-[0.8rem] font-gilroy-medium text-[var(--c-ffffff)] cursor-pointer rounded-[2px] tracking-wide'
                  >
                    <span>VISIT WEBSITE</span>
                    <svg className="w-3.5 h-3.5 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M7 17L17 7M17 7H7M17 7V17" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <div className='order-3 md:order-2 w-full md:w-[26vw] shrink-0 flex gap-[4vw] md:gap-[2.5vw] font-gilroy-medium text-[0.7rem] md:text-[0.8rem] tracking-[0.14em] uppercase text-[var(--c-ffffff)] pt-0.5 md:pt-1.5'>
              {project.tags.map((tag) => (
                <span key={tag} className='Word row-reveal inline-block'>{tag}</span>
              ))}
            </div>

            <div className='row-reveal order-2 md:order-3 w-auto md:w-[10vw] shrink-0 font-gilroy-medium text-[0.85rem] md:text-[0.95rem] text-[var(--c-808080)] pt-0.5 md:pt-1 text-right md:text-left'>
              {isExpanded ? (
                <span>(&nbsp;-&nbsp;)</span>
              ) : (
                <span className='inline-flex items-center'>
                  (&nbsp;+
                  <span className='max-w-0 opacity-0 overflow-hidden whitespace-nowrap transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:max-w-[4rem] group-hover:opacity-100'>
                    &nbsp;view
                  </span>
                  &nbsp;)
                </span>
              )}
            </div>
          </div>

          {/* Right 40%: Holds Description text, min-h-[16vh] on desktop so row holds space for short images */}
          <div
            className={`w-full px-[5vw] md:px-0 md:w-[40vw] md:min-w-[40vw] md:max-w-[40vw] shrink-0 md:min-h-[16vh] overflow-hidden ${
              isExpanded ? 'max-md:mt-[2vh]' : 'max-md:h-0 max-md:min-h-0'
            }`}
          >
            <div ref={descRef} className='w-full flex justify-start opacity-0 pointer-events-none'>
              <p className='w-full text-[0.98rem] md:text-[1.15rem] leading-[1.42] md:leading-[1.38] font-gilroy-medium text-[var(--c-ffffff)] md:pr-[4vw]'>
                {project.description}
              </p>
            </div>
          </div>
        </div>

        {/* THE ONLY SET OF IMAGES: Moves from short version (top right) to expanded version (bottom strip) */}
        <div
          ref={stripRef}
          data-scroll-strip={isExpanded ? 'true' : undefined}
          onClick={(e) => {
            if (isExpanded) e.stopPropagation()
          }}
          className={
            isExpanded
              ? 'project-strip relative mt-[3vh] md:mt-[5vh] left-0 w-full h-[28vh] md:h-[44vh] overflow-x-auto overflow-y-hidden no-scrollbar touch-pan-x overscroll-y-none pl-[5vw] pr-[5vw] md:pl-[4vw] md:pr-[4vw] flex gap-[2.5vw] md:gap-[1vw] items-center pointer-events-auto cursor-grab active:cursor-grabbing'
              : 'project-strip relative mt-[2vh] md:mt-0 pl-[5vw] pr-[5vw] md:pl-0 md:pr-0 md:absolute md:top-[3.5vh] md:left-[60vw] w-full md:w-[40vw] h-[11vh] md:h-[16vh] overflow-hidden flex gap-[2vw] md:gap-[1vw] items-start py-[0.5vh] md:py-[1vh] pointer-events-none'
          }
        >
          {project.images.map((img, idx) => (
            <img
              key={idx}
              className={`project-img shrink-0 object-cover block select-none ${
                isExpanded ? 'h-[26vh] md:h-[42vh]' : 'h-[10vh] md:h-[16vh]'
              }`}
              src={img}
              alt=""
            />
          ))}
        </div>
      </div>
    </div>
  )
}


function WorkPage({ onNavigate }) {
  const workRef = useRef(null)
  useLayoutEffect(() => {
    const root = workRef.current
    if (!root) return
    const ctx = gsap.context(() => {
      // Accent banners (lime / pink / cyan): curtain reveal from right to left; marquee text untouched
      root.querySelectorAll('.accent-banner').forEach((banner) => {
        gsap.fromTo(
          banner,
          { clipPath: 'inset(0% 0% 0% 100%)', filter: 'blur(12px)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            filter: 'blur(0px)',
            duration: 1.2,
            ease: 'power3.inOut',
            onComplete: () => gsap.set(banner, { clearProps: 'filter' }),
            scrollTrigger: { trigger: banner, start: 'top 90%', toggleActions: 'play none none reverse' },
          }
        )
      })
    }, root)
    return () => ctx.revert()
  }, [])
  const [expandedId, setExpandedId] = useState('facebook')
  const [activeAnimateId, setActiveAnimateId] = useState(null)
  const [chicagoTime, setChicagoTime] = useState('[ 05 : 34 : 58 ]')
  const stripCursorRef = useRef(null)
  const stripCursorInnerRef = useRef(null)

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Chicago',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      })
      const parts = formatter.formatToParts(now)
      const hour = parts.find((p) => p.type === 'hour')?.value || '00'
      const minute = parts.find((p) => p.type === 'minute')?.value || '00'
      const second = parts.find((p) => p.type === 'second')?.value || '00'
      setChicagoTime(`[ ${hour} : ${minute} : ${second} ]`)
    }
    updateTime()
    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const cursorEl = stripCursorRef.current
    const innerEl = stripCursorInnerRef.current
    if (!cursorEl || !innerEl) return

    gsap.set(cursorEl, { xPercent: -15, yPercent: -15 })
    gsap.set(innerEl, { scale: 0.5, opacity: 0 })

    const xTo = gsap.quickTo(cursorEl, 'x', { duration: 0.18, ease: 'power3.out' })
    const yTo = gsap.quickTo(cursorEl, 'y', { duration: 0.18, ease: 'power3.out' })

    let visible = false
    let hasPointer = false
    let lastX = 0
    let lastY = 0
    let activeStrip = null
    let startX = 0
    let startScrollLeft = 0
    let startDragX = 0

    const getBounds = (strip) => {
      const overflow = Math.max(0, strip.scrollWidth - strip.clientWidth)
      const minX = -Math.max(overflow, strip.clientWidth * 0.25)
      const maxX = 0
      return { minX, maxX, overflow }
    }

    const setCursorVisible = (next) => {
      if (visible === next) return
      visible = next
      gsap.to(innerEl, {
        opacity: next ? 1 : 0,
        scale: next ? 1 : 0.5,
        duration: 1,
        ease: 'power3.out',
        overwrite: 'auto',
      })
    }

    // Pill label: 'click' over a closed project row, 'drag' over an open image strip
    const ringEl = innerEl.querySelector('.cursor-ring')
    const labelEl = innerEl.querySelector('.cursor-label')
    let mode = null
    const setMode = (next) => {
      if (!next || next === mode || !ringEl || !labelEl) return
      const from = ringEl.offsetWidth
      mode = next
      innerEl.dataset.mode = next
      labelEl.textContent = next === 'drag' ? 'Drag' : 'Click'
      ringEl.style.width = 'auto'
      const to = ringEl.offsetWidth
      gsap.fromTo(ringEl, { width: from }, {
        width: to, duration: 1, ease: 'power3.out', overwrite: 'auto',
        onComplete: () => { ringEl.style.width = 'auto' },
      })
    }

    const checkUnderPointer = () => {
      if (!hasPointer) return
      if (activeStrip) {
        setMode('drag')
        setCursorVisible(true)
        return
      }
      const target = document.elementFromPoint(lastX, lastY)
      // only over an image of an open (expanded) strip.
      // Strip images have pointer-events: none (index.css), so hit-test their boxes directly.
      const strip = target?.closest("[data-scroll-strip='true']")
      const overImg = strip && Array.from(strip.querySelectorAll('.project-img')).some((im) => {
        const r = im.getBoundingClientRect()
        return lastX >= r.left && lastX <= r.right && lastY >= r.top && lastY <= r.bottom
      })
      if (overImg) {
        setMode('drag')
        setCursorVisible(true)
        return
      }
      setCursorVisible(false)
    }

    // re-check after a row opens/closes (layout animates)
    const onClick = () => {
      setTimeout(checkUnderPointer, 50)
      setTimeout(checkUnderPointer, 700)
    }

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') {
        setCursorVisible(false)
        return
      }
      if (!hasPointer) {
        gsap.set(cursorEl, { x: e.clientX, y: e.clientY })
      }
      hasPointer = true
      lastX = e.clientX
      lastY = e.clientY
      xTo(e.clientX)
      yTo(e.clientY)

      if (activeStrip) {
        const dx = e.clientX - startX
        const { minX, maxX, overflow } = getBounds(activeStrip)
        if (overflow > 0) {
          activeStrip.scrollLeft = startScrollLeft - dx
        } else {
          const rawX = startDragX + dx
          let nextX = rawX
          if (rawX > maxX) nextX = maxX + (rawX - maxX) * 0.35
          else if (rawX < minX) nextX = minX + (rawX - minX) * 0.35
          activeStrip._dragX = nextX
          gsap.to(Array.from(activeStrip.children), {
            x: nextX,
            duration: 0.12,
            ease: 'power2.out',
            overwrite: 'auto',
          })
        }
      }
      checkUnderPointer()
    }

    const onMouseDown = (e) => {
      if (e.button !== 0) return
      const strip = e.target.closest?.("[data-scroll-strip='true']")
      if (!strip) return
      e.preventDefault()
      activeStrip = strip
      startX = e.clientX
      startScrollLeft = strip.scrollLeft
      startDragX = typeof strip._dragX === 'number' ? strip._dragX : 0
      gsap.to(innerEl, { scale: 0.9, duration: 0.15, ease: 'power2.out', overwrite: 'auto' })
    }

    const onMouseUp = () => {
      if (!activeStrip) return
      const strip = activeStrip
      activeStrip = null
      const currentX = typeof strip._dragX === 'number' ? strip._dragX : 0
      const { minX, maxX, overflow } = getBounds(strip)
      if (overflow === 0 && currentX !== 0) {
        const clampedX = Math.max(minX, Math.min(maxX, currentX))
        strip._dragX = clampedX
        gsap.to(Array.from(strip.children), {
          x: clampedX,
          duration: 0.45,
          ease: 'power3.out',
          overwrite: 'auto',
        })
      }
      if (visible) {
        gsap.to(innerEl, { scale: 1, duration: 0.2, ease: 'power2.out', overwrite: 'auto' })
      }
      checkUnderPointer()
    }

    const onDragStart = (e) => e.preventDefault()
    const onPointerLeave = () => {
      hasPointer = false
      activeStrip = null
      setCursorVisible(false)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('mousedown', onMouseDown)
    window.addEventListener('click', onClick)
    window.addEventListener('mouseup', onMouseUp)
    window.addEventListener('dragstart', onDragStart, { capture: true })
    window.addEventListener('scroll', checkUnderPointer, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('click', onClick)
      window.removeEventListener('mouseup', onMouseUp)
      window.removeEventListener('dragstart', onDragStart, { capture: true })
      window.removeEventListener('scroll', checkUnderPointer)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  const projects = [
    {
      id: 'facebook',
      year: '2025 — SOCIAL & COMMUNITY',
      category: 'RESEARCH & DESIGN',
      name: 'Facebook',
      displayName: 'Facebook',
      tags: ['EXPERIENCE', 'STORYTELLING'],
      deliverables: ['Applied Research', 'Interactive Prototyping', 'Global UX Strategy'],
      description:
        'Explores community engagement, interactive experiences, and storytelling interfaces built to connect global audiences across social platforms.',
      images: [f2, f3, f4, f1],
    },
    {
      id: 'apple-1',
      year: '2025 — INTELLIGENT ECOSYSTEMS',
      category: 'TECHNOLOGY & AI',
      name: 'Apple',
      displayName: 'Apple',
      tags: ['EXPERIENCE', 'STORYTELLING'],
      deliverables: ['Contextual Testing', 'AI System Evaluation', 'Ecosystem UX'],
      description:
        'Design research, user experience methodologies, and contextual testing for intelligent device ecosystems and next-generation interactive software.',
      images: [a3, a2, a1, a4],
    },
    {
      id: 'mozilla',
      year: '2024 — DATA GOVERNANCE',
      category: 'STRATEGY & INNOVATION',
      name: 'Mozilla Data Collection',
      displayName: (
        <>
          Mozilla Data <br />
          Collection
        </>
      ),
      tags: ['EXPERIENCE', 'STORYTELLING'],
      deliverables: ['Data Trust Models', 'Co-Governance Design', '300+ Language Communities'],
      description:
        "Advises and leads community data governance, co-governance research, and platform strategy for Mozilla's MDC, shaping equitable frameworks for 300+ language communities through data trust models, governance design, UX research, and cross-functional collaboration.",
      images: [m1, m2, m3],
    },
    {
      id: 'apple-2',
      year: '2024 — HUMAN-CENTERED SYSTEMS',
      category: 'RESEARCH & DESIGN',
      name: 'Apple',
      displayName: 'Apple',
      tags: ['EXPERIENCE', 'STORYTELLING'],
      deliverables: ['Systems Research', 'Interface Prototyping', 'Field Evaluation'],
      description:
        'Human-centered systems research, prototyping interfaces, and contextual evaluation shaping future product experiences.',
      images: [a3, a2, a1, a4],
    },
  ]

  const visibleProjects = projects // Figma "Work" frame has no filters

  const handleToggle = (id) => {
    const isCollapsing = expandedId === id
    setActiveAnimateId(id)

    const selectedDiv = document.getElementById(`work-row-${id}`)
    if (selectedDiv) {
      const strip = selectedDiv.querySelector('.project-strip')
      if (strip) {
        strip._dragX = 0
        gsap.set(Array.from(strip.children), { x: 0 })
      }
    }
    const targets = selectedDiv ? selectedDiv.querySelectorAll('.project-img') : []
    const state = targets && targets.length > 0 ? Flip.getState(targets) : null

    flushSync(() => {
      setExpandedId((prev) => (prev === id ? null : id))
    })

    if (state && targets.length > 0) {
      Flip.from(state, {
        duration: 0.75,
        ease: 'power3.inOut',
        scale: true,
        stagger: 0.02,
        onComplete: () => {
          if (isCollapsing && selectedDiv) {
            const strip = selectedDiv.querySelector('.project-strip')
            if (strip) {
              strip.scrollLeft = 0
              if (typeof strip.scrollTo === 'function') {
                strip.scrollTo({ left: 0, behavior: 'instant' })
              }
            }
          }
          window.dispatchEvent(new Event('resize'))
        },
      })
    }
  }

  return (
    <div ref={workRef} data-page className='font-gilroy-medium text-[var(--c-ffffff)] min-h-screen'>
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={stripCursorRef}
            aria-hidden="true"
            className="theme-invert pointer-events-none fixed left-0 top-0 z-[9999] hidden md:block will-change-transform"
          >
            <div
              ref={stripCursorInnerRef}
              data-mode="drag"
              className="flex items-center justify-center h-14 min-w-14 px-1 rounded-full bg-[rgb(255,255,255)] shadow-[0_4px_20px_rgb(0_0_0/0.16)] opacity-0 will-change-transform"
            >
              <div className="cursor-ring h-12 min-w-12 px-3.5 rounded-full border border-[rgb(217,217,217)] flex items-center justify-center gap-1.5 text-[rgb(0,0,0)] overflow-hidden whitespace-nowrap">
                <svg className="cursor-arrow w-3 h-3 shrink-0" viewBox="0 0 18 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M7 1L1 7L7 13M1 7H17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="cursor-label font-gilroy-medium text-[0.75rem] uppercase tracking-[0.12em]">Drag</span>
                <svg className="cursor-arrow w-3 h-3 shrink-0" viewBox="0 0 18 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M11 1L17 7L11 13M17 7H1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Hero (Figma: 90px Gilroy Medium, 105% line height, -4% tracking, centred; "( Work )" 16px grey at the right) */}
      <div className='relative px-[5vw] md:px-[3vw] pt-[13vh] md:pt-[15vw] mb-[5vh] md:mb-[7.9vw]'>
        <BlurReveal as='h1' className='font-gilroy-medium text-[2.6rem] sm:text-[4rem] md:text-[5.625rem] leading-[1.05] tracking-[-0.04em] text-left md:text-center'>
          Designed for people, <br />
          context, and impact.
        </BlurReveal>
        <p className='mt-[2vh] md:mt-0 md:absolute md:right-[3.8vw] md:bottom-[0.4vw] text-[1rem] leading-[1.3] tracking-[-0.04em] text-[var(--c-808080)] text-right'>( Work )</p>
      </div>

      {/* Project list */}
      <div className='w-full'>
        {visibleProjects.map((project) => (
          <WorkProjectRow
            key={project.id}
            project={project}
            isExpanded={expandedId === project.id}
            shouldAnimate={activeAnimateId === project.id}
            onToggle={() => handleToggle(project.id)}
            onNavigate={onNavigate}
          />
        ))}
        <DrawLine className='border-t border-[var(--c-3d3d3d)] mx-[5vw] md:mx-[4vw]' />
      </div>

      {/* Based in the heart of Chicago (Figma: 90px heading at x71, coordinates 16px ending at x1184, image 1151×577 at x64) */}
      <div className='w-full mt-[10vh] md:mt-[10vw]'>
        <BlurReveal as='h1' className='px-[5vw] md:px-0 md:pl-[4vw] text-[2.4rem] sm:text-[3.5rem] md:text-[5.5rem] font-gilroy-medium leading-[1.08] text-[var(--c-ffffff)]'>
          Based in the heart <br />
          of Chicago
        </BlurReveal>
        <div className='w-full flex justify-start md:justify-end px-[5vw] md:px-0 md:pr-[7.5vw] mt-[3vh] md:mt-[5.9vw] mb-[1.5vh] md:mb-[1.5vw]'>
          <TypeText className='text-[1rem] font-gilroy-medium text-[var(--c-ffffff)]' text='41.8818° N latitude and -87.6232° W longitude' />
        </div>
        <div className='w-full px-[5vw]'>
          <BlurImage
            start='top bottom'
            end='top 70%'
            src={footerImg}
            alt='Chicago skyline along the water'
            className='w-full aspect-[1151/577] object-cover block select-none'
          />
        </div>

        {/* CTA (Figma: 35px Gilroy Bold, "Get In Touch" 16px with arrow) */}
        <div className='w-full px-[5vw] md:pl-[6vw] md:pr-[5.9vw] mt-[5vh] md:mt-[3.9vw] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-[3vh] sm:gap-0'>
          <BlurReveal as='h2' className='font-gilroy-bold text-[1.9rem] md:text-[2.1875rem] leading-[1.2]'>
            Let’s talk about what <br />
            comes next.
          </BlurReveal>
          <button
            type='button'
            onClick={() => onNavigate?.('/contact')}
            className='flex items-center gap-[2.2rem] bg-[var(--c-0b0b0b)] text-[var(--c-ffffff)] hover:bg-[var(--c-ffffff)] hover:text-[var(--c-000000)] transition-all px-[1.1rem] py-[0.85rem] text-[1rem] font-gilroy-medium cursor-pointer rounded-[2px]'
          >
            <span>Get In Touch</span>
            <svg className='w-2.5 h-2.5 stroke-[2.5]' viewBox='0 0 24 24' fill='none' stroke='currentColor'>
              <path d='M7 17L17 7M17 7H7M17 7V17' strokeLinecap='round' strokeLinejoin='round' />
            </svg>
          </button>
        </div>
      </div>

      {/* Footer (Figma: full-contrast line at x40, 12px text: CHICAGO BASED, time, Instagram +, LinkedIn +) */}
      <div className='w-full mt-[8vh] md:mt-[9.3vw]'>
        <DrawLine play className='border-t border-[var(--c-ffffff)] mx-[5vw] md:mx-[3.1vw]' />
        <div className='relative px-[5vw] md:px-0 pt-[2vh] md:pt-[1.55vw] pb-[4vh] md:pb-[3.6vw] flex md:block justify-between text-[0.75rem] leading-[1.04] tracking-[-0.04em] font-gilroy-medium md:h-[5.2vw]'>
          <span className='md:absolute md:left-[5.15vw]'>CHICAGO BASED</span>
          <span className='md:absolute md:left-[17.9vw] tabular-nums whitespace-pre'>{chicagoTime}</span>
          <a href='https://instagram.com' target='_blank' rel='noopener noreferrer' className='md:absolute md:left-[80.6vw] hover:opacity-60 transition-opacity'>Instagram +</a>
          <a href='https://linkedin.com' target='_blank' rel='noopener noreferrer' className='md:absolute md:left-[89.8vw] hover:opacity-60 transition-opacity'>LinkedIn +</a>
        </div>
      </div>
    </div>
  )
}

export default WorkPage

