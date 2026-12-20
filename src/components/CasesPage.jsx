import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import a1 from '../assets/a1.png'
import a2 from '../assets/a2.png'
import a3 from '../assets/a3.png'
import a4 from '../assets/a4.png'
import f1 from '../assets/f1.png'
import f2 from '../assets/f2.png'
import f3 from '../assets/f3.png'
import f4 from '../assets/f4.png'
import m2 from '../assets/mdc-panel.png'
import footerImg from '../assets/footer.png'
import BlurReveal from './BlurReveal'
import BlurImage from './BlurImage'
import DrawLine from './DrawLine'
import TypeText from './TypeText'

gsap.registerPlugin(ScrollTrigger)

/*
 * Cases page — the "Work1" frame from the Solvari Figma file (Mozilla Data Collection case study).
 * Layout follows the frame; type sizes and spacing follow the rest of the site so it matches Home / Work.
 */

/*
 * Case data — every case uses this same page template (built from Figma "Work1").
 * To add a case: add an entry here. Leave `hero` / `gallery` out to hide those image blocks.
 * Facebook / Apple numbers and details are placeholders for now.
 */
export const CASES = {
  mozilla: {
    title: ['Mozilla Data', 'Collection'],
    tags: ['Experience', 'Storytelling'],
    website: '#',
    about:
      'Advises and leads community data governance, co-governance research, and platform strategy for Mozilla’s MDC, shaping equitable frameworks for 300+ language communities through data trust models, governance design, UX research, and cross-functional collaboration',
    people: '04',
    details: [
      ['About', 'Human-centered evaluations and technology audits'],
      ['Work Hours', '712 Hours'],
      ['Work Location', 'Remote'],
      ['Director of Project', 'Jay & Tim Koree'],
      ['Published by', 'Solvari'],
    ],
    hero: m2,
    gallery: [a3, a2, a1, a4, f4, f1],
    thumbs: [],
  },
  facebook: {
    title: ['Facebook'],
    tags: ['Experience', 'Storytelling'],
    website: '#',
    about:
      'Explores community engagement, interactive experiences, and storytelling interfaces built to connect global audiences across social platforms.',
    people: '03',
    details: [
      ['About', 'Applied research, interactive prototyping and global UX strategy'],
      ['Work Hours', '6 Hours'],
      ['Work Location', 'Remote'],
      ['Director of Project', 'Jay Cunningham'],
      ['Published by', 'Solvari'],
    ],
    hero: m2,
    gallery: [a3, a2, a1, a4, f4, f1],
    thumbs: [f2, f3, f4, f1],
  },
  'apple-1': {
    title: ['Apple'],
    tags: ['Experience', 'Storytelling'],
    website: '#',
    about:
      'Design research, user experience methodologies, and contextual testing for intelligent device ecosystems and next-generation interactive software.',
    people: '05',
    details: [
      ['About', 'Contextual testing, AI system evaluation and ecosystem UX'],
      ['Work Hours', '8 Hours'],
      ['Work Location', 'Chicago, IL'],
      ['Director of Project', 'Jay Cunningham'],
      ['Published by', 'Solvari'],
    ],
    hero: m2,
    gallery: [a3, a2, a1, a4, f4, f1],
    thumbs: [a3, a2, a1, a4],
  },
  'apple-2': {
    title: ['Apple'],
    tags: ['Experience', 'Storytelling'],
    website: '#',
    about:
      'Human-centered systems research, prototyping interfaces, and contextual evaluation shaping future product experiences.',
    people: '07',
    details: [
      ['About', 'Systems research, interface prototyping and field evaluation'],
      ['Work Hours', '4 Hours'],
      ['Work Location', 'Hybrid'],
      ['Director of Project', 'Jay Cunningham'],
      ['Published by', 'Solvari'],
    ],
    hero: m2,
    gallery: [a3, a2, a1, a4, f4, f1],
    thumbs: [a3, a2, a1, a4],
  },
}
const CASE_ORDER = Object.keys(CASES)

const chip = 'bg-[var(--submit-bg)] text-[var(--c-ffffff)] px-[0.7rem] py-[0.3rem] text-[0.8125rem]'
const label = 'text-[0.95rem] md:text-[1.1rem] text-[var(--c-808080)]'
const button =
  'flex items-center gap-[0.65rem] bg-[var(--submit-bg)] text-[var(--c-ffffff)] hover:bg-[var(--c-ffffff)] hover:text-[var(--c-000000)] transition-all px-5 py-2.5 text-[0.9rem] md:text-[0.95rem] font-gilroy-medium cursor-pointer rounded-[4px]'

const Arrow = () => (
  <svg className='w-3 h-3 stroke-[2.5]' viewBox='0 0 24 24' fill='none' stroke='currentColor' aria-hidden='true'>
    <path d='M7 17L17 7M17 7H7M17 7V17' strokeLinecap='round' strokeLinejoin='round' />
  </svg>
)

function useChicagoTime() {
  const [time, setTime] = useState('[ 05 : 34 : 58 ]')
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
    const update = () => {
      const p = fmt.formatToParts(new Date())
      const g = (t) => p.find((x) => x.type === t)?.value || '00'
      setTime(`[ ${g('hour')} : ${g('minute')} : ${g('second')} ]`)
    }
    update()
    const t = setInterval(update, 1000)
    return () => clearInterval(t)
  }, [])
  return time
}


// On-load blur reveal (no scroll): for text that is already on screen when the page opens
function LoadReveal({ as: Tag = 'p', className = '', children, delay = 0, chunk = false }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        chunk ? el : el.querySelectorAll('.lr-word'),
        { filter: 'blur(12px)', opacity: 0, yPercent: 8 },
        {
          filter: 'blur(0px)',
          opacity: 1,
          yPercent: 0,
          duration: 0.9,
          ease: 'power2.out',
          stagger: 0.08,
          delay,
          onComplete() { gsap.set(this.targets(), { clearProps: 'filter' }) },
        }
      )
    }, el)
    return () => ctx.revert()
  }, [delay, chunk])
  const split = (node, k) =>
    typeof node === 'string'
      ? node.split(/(\s+)/).map((w, i) =>
          /^\s+$/.test(w) || !w ? w : <span key={`${k}-${i}`} className='lr-word inline-block'>{w}</span>
        )
      : node
  return (
    <Tag ref={ref} className={className}>
      {chunk ? children : React.Children.map(children, (c, i) => split(c, i))}
    </Tag>
  )
}

function CasesPage({ onNavigate, caseId = 'mozilla' }) {
  const id = CASES[caseId] ? caseId : 'mozilla'
  const c = CASES[id]
  const idx = CASE_ORDER.indexOf(id)
  const related = [1, 2].map((k) => CASE_ORDER[(idx + k) % CASE_ORDER.length])
  const chicagoTime = useChicagoTime()
  const rootRef = useRef(null)

  // Gallery + related-work images curtain-reveal with blur, like the Home galleries
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const ctx = gsap.context(() => {
      root.querySelectorAll('[data-gallery]').forEach((g) => {
        gsap.fromTo(
          g.querySelectorAll('.project-img'),
          { clipPath: 'inset(0% 100% 0% 0%)', filter: 'blur(12px)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            filter: 'blur(0px)',
            duration: 1.2,
            ease: 'power3.inOut',
            stagger: 0.12,
            onComplete() { gsap.set(this.targets(), { clearProps: 'filter,clipPath' }) },
            scrollTrigger: { trigger: g, start: 'top 85%', toggleActions: 'play none none reverse' },
          }
        )
      })
    }, root)
    return () => ctx.revert()
  }, [id])

  const img = (src, cls) => <img src={src} alt='' draggable={false} className={`project-img block w-full object-cover select-none ${cls}`} />

  return (
    <div ref={rootRef} data-page className='font-gilroy-medium text-[var(--c-ffffff)]'>
      {/* ───── Title ───── */}
      <section className='px-[5vw] md:px-[4vw] pt-[16vh] md:pt-[16vw]'>
        <LoadReveal as='h1' delay={0.15} className='text-[2.4rem] sm:text-[3.5rem] md:text-[5.5rem] font-gilroy-medium leading-[1.08]'>
          {c.title.map((line, i) => (
            <React.Fragment key={i}>
              {i > 0 && <br />}
              {line}
            </React.Fragment>
          ))}
        </LoadReveal>
      </section>

      <DrawLine play delay={0.35} className='mt-[5vh] md:mt-[2.5vw] border-t border-[var(--c-3d3d3d)] mx-[5vw] md:mx-[4vw]' />

      {/* tags + Visit Website */}
      <section className='px-[5vw] md:px-[4vw] mt-[2.5vh] md:mt-[2vw] flex items-center justify-between'>
        <div className='flex flex-wrap gap-2 md:gap-[1.5vw]'>
          {c.tags.map((t, i) => (
            <LoadReveal key={t} as='span' chunk delay={0.5 + i * 0.08} className={`inline-block ${chip}`}>{t}</LoadReveal>
          ))}
        </div>
        <a href={c.website} target='_blank' rel='noopener noreferrer' className={button}>
          <BlurReveal as='span'>Visit Website</BlurReveal>
          <Arrow />
        </a>
      </section>

      {/* ───── About it ───── */}
      <section className='px-[5vw] md:px-[4vw] mt-[8vh] md:mt-[6.5vw] flex flex-col md:flex-row justify-between gap-[4vh]'>
        <div className='md:w-[46.4%]'>
          <LoadReveal as='p' delay={0.7} className={`${label} mb-[1.5vh] whitespace-pre`}>{'+     ( About it )'}</LoadReveal>
          <LoadReveal chunk delay={0.85} className='text-[1.25rem] md:text-[1.6rem] leading-[1.3] tracking-[0.02em]'>
            {c.about}
          </LoadReveal>
        </div>
        {c.hero && <div data-gallery className='md:w-[39.7%]'>{img(c.hero, 'aspect-[495/358] !object-contain')}</div>}
      </section>

      {/* ───── Gallery (only when the case has gallery images) ───── */}
      {c.gallery && (
      <section data-gallery className='px-[5vw] md:px-[4vw] mt-[6vh] md:mt-[2.6vw] flex flex-col md:flex-row justify-between gap-[2vh] md:gap-0'>
        <div className='md:w-[52.8%] flex flex-col gap-[2vh] md:gap-[2vw]'>
          {img(c.gallery[0], 'aspect-[621/409]')}
          <div className='flex justify-between gap-[3%]'>
            <div className='w-[52.8%]'>{img(c.gallery[2], 'aspect-[328/492] h-full')}</div>
            <div className='w-[42.4%] flex flex-col justify-between gap-[1.2vw]'>
              {img(c.gallery[3], 'aspect-[263/138]')}
              {img(c.gallery[4], 'aspect-[263/139]')}
              {img(c.gallery[5], 'aspect-[263/187]')}
            </div>
          </div>
        </div>
        <div className='md:w-[41.4%]'>{img(c.gallery[1], 'aspect-[4/5] md:aspect-[487/927] h-full')}</div>
      </section>
      )}

      {/* ───── People worked / Project details ───── */}
      <section className='mt-[10vh] md:mt-[10vw]'>
        <div className='px-[5vw] md:px-[4vw] flex'>
          <BlurReveal as='p' className={`${label} md:w-[37.5%]`}>People Worked</BlurReveal>
          <BlurReveal as='p' className={`${label} hidden md:block`}>Project Details</BlurReveal>
        </div>
        <DrawLine className='mt-[1.5vh] md:mt-[1.6vw] border-t border-[var(--c-3d3d3d)] mx-[5vw] md:mx-[4vw]' />

        <div className='px-[5vw] md:px-[4vw] mt-[4vh] md:mt-[4.5vw] flex flex-col md:flex-row gap-[5vh] md:gap-0'>
          <BlurReveal chunk as='p' className='md:w-[37.5%] font-gilroy-medium text-[9rem] md:text-[18.75rem] leading-[1] tracking-[-0.04em]'>
            {c.people}
          </BlurReveal>
          <div className='md:w-[55%]'>
            <BlurReveal as='p' className={`${label} mb-[1.5vh] md:mb-[1.6vw]`}>+&nbsp;&nbsp;&nbsp;&nbsp;( Information )</BlurReveal>
            <DrawLine className='border-t border-[var(--c-3d3d3d)]' />
            {c.details.map(([k, v]) => (
              <div key={k}>
                <div className='flex items-center justify-between gap-6 py-[1.6vh] md:py-[1.3vw]'>
                  <BlurReveal as='p' className='font-gilroy-light text-[1.25rem] md:text-[1.5625rem] text-[var(--c-808080)]'>{k}</BlurReveal>
                  <BlurReveal chunk as='p' className='w-[45%] text-[0.95rem] md:text-[1rem] leading-[1.3]'>{v}</BlurReveal>
                </div>
                <DrawLine className='border-t border-[var(--c-3d3d3d)]' />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Related work ───── */}
      <section className='mt-[12vh] md:mt-[15vw]'>
        <div className='px-[5vw] md:px-[4vw] flex items-center justify-between'>
          <BlurReveal as='p' className={label}>+&nbsp;&nbsp;&nbsp;&nbsp;( Related Work )</BlurReveal>
          <button type='button' onClick={() => onNavigate?.('/work')} className={button}>
            <BlurReveal as='span'>Visit all work</BlurReveal>
            <Arrow />
          </button>
        </div>
        <div className='mt-[2vh] md:mt-[1.6vw]'>
          {related.map((rid) => {
            const p = CASES[rid]
            return (
            <div key={rid}>
              <DrawLine className='border-t border-[var(--c-3d3d3d)] mx-[5vw] md:mx-[4vw]' />
              <button
                type='button'
                onClick={() => onNavigate?.(`/cases/${rid}`)}
                className='group relative w-full text-left py-[2.5vh] md:py-[3.5vh] flex flex-col md:flex-row items-start cursor-pointer transition-colors duration-1000 hover:bg-[var(--row-hover)]'
              >
                <div className='w-full px-[5vw] md:px-0 md:w-[60vw] md:pl-[4vw] flex items-start'>
                  <BlurReveal as='span' className='md:w-[20vw] text-[1.45rem] md:text-[2rem] font-gilroy-bold leading-[1.12]'>{p.title.join(' ')}</BlurReveal>
                  <span className='hidden md:flex md:w-[26vw] gap-[2.5vw] text-[0.8rem] tracking-[0.14em] uppercase pt-1.5'>
                    {p.tags.map((t) => (
                      <BlurReveal key={t} as='span'>{t}</BlurReveal>
                    ))}
                  </span>
                  <BlurReveal as='span' className='ml-auto md:ml-0 md:w-[10vw] text-[0.95rem] text-[var(--c-808080)] pt-1'>
                    (&nbsp;+
                    <span className='inline-block max-w-0 opacity-0 overflow-hidden whitespace-nowrap align-bottom transition-all duration-1000 group-hover:max-w-[4rem] group-hover:opacity-100'>&nbsp;view</span>
                    &nbsp;)
                  </BlurReveal>
                </div>
                {p.thumbs.length > 0 && (
                <div data-gallery className='mt-[2vh] md:mt-0 px-[5vw] md:px-0 md:w-[40vw] h-[11vh] md:h-[16vh] overflow-hidden flex gap-[2vw] md:gap-[1vw]'>
                  {p.thumbs.map((src, i) => (
                    <img key={i} src={src} alt='' draggable={false} className='project-img h-full w-auto shrink-0 object-cover select-none' />
                  ))}
                </div>
                )}
              </button>
            </div>
            )
          })}
          <DrawLine className='border-t border-[var(--c-3d3d3d)] mx-[5vw] md:mx-[4vw]' />
        </div>
      </section>

      {/* ───── Based in the heart of Chicago (same as Home / Work / About) ───── */}
      <section className='w-full mt-[8vh] md:mt-[15vh]'>
        <div className='px-[5vw] md:px-[4vw]'>
          <BlurReveal as='h2' className='text-[2.4rem] sm:text-[3.5rem] md:text-[5.5rem] font-gilroy-medium leading-[1.08]'>
            Based in the heart <br />
            of Chicago
          </BlurReveal>
          <div className='w-full flex justify-start md:justify-end mt-[2.5vh] md:mt-[6vh] mb-[1.5vh] md:mb-[2vh]'>
            <TypeText className='text-[0.88rem] sm:text-[1.1rem] md:text-[1.3rem] tracking-wide' text='41.8818° N latitude and -87.6232° W longitude' />
          </div>
          <BlurImage
            start='top bottom'
            end='top 70%'
            src={footerImg}
            alt='Chicago skyline along the water'
            className='w-full h-[35vh] sm:h-[50vh] md:h-[75vh] object-cover block select-none'
          />
        </div>

        {/* CTA */}
        <div className='w-full px-[5vw] md:px-[4vw] mt-[6vh] md:mt-[14vh] mb-[6vh] md:mb-[10vh] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-[3vh] sm:gap-0'>
          <BlurReveal as='h2' className='text-[1.9rem] sm:text-[2.5rem] md:text-[3.4rem] font-gilroy-bold leading-[1.15]'>
            Let’s talk about what <br />
            comes next.
          </BlurReveal>
          <button
            type='button'
            onClick={() => onNavigate?.('/contact')}
            className='flex items-center gap-[0.65rem] bg-[var(--c-ffffff)] text-[var(--c-000000)] hover:bg-[var(--c-0b0b0b)] hover:text-[var(--c-ffffff)] transition-all px-6 py-3.5 text-[0.9rem] md:text-[0.95rem] font-gilroy-medium cursor-pointer rounded-[2px]'
          >
            <BlurReveal as='span'>Get In Touch</BlurReveal>
            <Arrow />
          </button>
        </div>
      </section>

      {/* ───── Footer bar ───── */}
      <DrawLine play className='border-t border-[var(--c-3d3d3d)] mx-[5vw] md:mx-[4vw]' />
      <div className='w-full px-[5vw] md:px-[4vw] py-[2.5vh] md:py-[2.8vh] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 text-[0.75rem] md:text-[0.82rem] uppercase tracking-[0.1em]'>
        <div className='flex items-center justify-between sm:justify-start w-full sm:w-auto gap-[4.5vw]'>
          <BlurReveal as='span' start='top bottom' end='bottom bottom'>CHICAGO BASED</BlurReveal>
          <BlurReveal as='span' chunk start='top bottom' end='bottom bottom' className='tabular-nums'>{chicagoTime}</BlurReveal>
        </div>
        <div className='flex items-center gap-[6vw] sm:gap-[3vw]'>
          <a href='https://instagram.com' target='_blank' rel='noopener noreferrer' className='hover:opacity-60 transition-opacity'><BlurReveal as='span' start='top bottom' end='bottom bottom'>Instagram +</BlurReveal></a>
          <a href='https://linkedin.com' target='_blank' rel='noopener noreferrer' className='hover:opacity-60 transition-opacity'><BlurReveal as='span' start='top bottom' end='bottom bottom'>LinkedIn +</BlurReveal></a>
        </div>
      </div>
    </div>
  )
}

export default CasesPage
