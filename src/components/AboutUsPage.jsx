import React, { useState, useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import aboutVideo from '../assets/about.MP4'
import culture1Img from '../assets/about-culture1.jpg'
import culture2Img from '../assets/about-culture2.png'
import culture3Img from '../assets/about-culture3.png'
import teamImg from '../assets/about-team.png'
import chicagoImg from '../assets/about-chicago.png'
import BlurReveal from './BlurReveal'
import BlurImage from './BlurImage'
import DrawLine from './DrawLine'
import TypeText from './TypeText'

gsap.registerPlugin(ScrollTrigger)


const coreValues = [
  {
    label: '[ Core Value 01 ]',
    title: 'START WITH PEOPLE',
    titleWidth: 'md:max-w-[20rem]',
    body: 'Technology is never the starting point. People are. We take the time to understand who a system serves, what shapes their experience, and where things can go wrong. We question assumptions, look closer, and design from real human needs rather than convenient answers.',
  },
  {
    label: '[ Core Value 02 ]',
    title: 'CONTEXT MATTERS',
    titleWidth: 'md:max-w-[20rem]',
    body: 'Nothing exists in isolation. Every technology sits inside a larger system, shaped by environments, constraints, cultures, and consequences. We look beyond the interface to understand the conditions around it. Because better solutions come from seeing the whole picture.',
  },
  {
    label: '[ Core Value 03 ]',
    title: 'RESEARCH INTO ACTION',
    titleWidth: 'md:max-w-[22rem]',
    body: 'Research should not end in a report. We turn evidence into something people can use, experience, and build upon. We test ideas, challenge what we find, and keep refining until insight becomes meaningful action. The goal is not more research. It is better outcomes.',
  },
  {
    label: '[ Core Value 04 ]',
    title: 'BUILD WITH FORESIGHT',
    titleWidth: 'md:max-w-[20rem]',
    body: 'Good design considers what happens next. We think beyond the immediate solution to the systems, behaviors, and consequences it may create. We build with accountability, intention, and the long term in mind — because technology should move the world forward, not simply move fast.',
  },
]

const team = [
  { name: 'Jay L. Cunningham', role: '( Research Scientist )' },
  { name: 'Devsen', role: '( Software Developer )' },
  { name: 'Chaithanya', role: '( Designer )' },
  { name: 'Tim Koree', role: '( General Manager )' },
  { name: 'Jort Boot', role: '( Project Manager )' },
]

function useChicagoTime() {
  const [time, setTime] = useState('[ 05 : 34 : 58 ]')

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Chicago',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    })
    const update = () => {
      const parts = formatter.formatToParts(new Date())
      const get = (type) => parts.find((p) => p.type === type)?.value || '00'
      setTime(`[ ${get('hour')} : ${get('minute')} : ${get('second')} ]`)
    }
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [])

  return time
}

/* Full-width rule (Figma: 1201px wide, starting at x=40) */
function Rule({ light = false, play = false }) {
  return <DrawLine play={play} className={`mx-[5vw] md:mx-[4vw] border-t ${light ? 'border-[var(--c-3d3d3d)]' : 'border-[var(--c-ffffff)]'}`} />
}

/* "CHICAGO BASED  [time]  ...  Instagram +  LinkedIn +" strip */
function InfoBar({ time }) {
  const cls = 'font-gilroy-medium text-[var(--c-ffffff)] uppercase tracking-[0.1em] text-[0.75rem] md:text-[0.82rem]'
  return (
    <div>
      <Rule play />
      <div className='flex flex-col md:flex-row items-start justify-between gap-3 md:gap-0 px-[5vw] md:px-[4vw] pt-[2.5vh] md:pt-[2.8vh] pb-[3vh] md:pb-0'>
        <div className='flex items-start justify-between w-full md:w-auto gap-6 md:gap-0'>
          <span className={`${cls} md:mr-[4.5vw]`}>CHICAGO BASED</span>
          <span className={`${cls} tabular-nums whitespace-pre`}>{time}</span>
        </div>
        <div className='flex items-start gap-5 md:gap-[4.5vw]'>
          <a href='https://instagram.com' target='_blank' rel='noopener noreferrer' className={`${cls} hover:opacity-60 transition-opacity`}>
            Instagram +
          </a>
          <a href='https://linkedin.com' target='_blank' rel='noopener noreferrer' className={`${cls} hover:opacity-60 transition-opacity`}>
            LinkedIn +
          </a>
        </div>
      </div>
    </div>
  )
}

/* Image cropped exactly like the Figma fill (percent offsets of the frame) */
function CroppedImage({ src, alt, crop, className }) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        src={src}
        alt={alt}
        className='absolute max-w-none select-none pointer-events-none'
        style={crop}
        draggable={false}
      />
    </div>
  )
}

function AboutUsPage({ onNavigate }) {
  const chicagoTime = useChicagoTime()
  const aboutRef = useRef(null)
  const heroCaptionRef = useRef(null)
  const heroRef = useRef(null)
  const heroVideoRef = useRef(null)

  // Hero caption: blurs in when the page opens
  useLayoutEffect(() => {
    // caption blurs in on load, after the video starts sharpening
    const cap = heroCaptionRef.current
    const capTween = cap && gsap.fromTo(
      cap,
      { filter: 'blur(12px)', opacity: 0, y: 8 },
      {
        filter: 'blur(0px)', opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.2,
        onComplete: () => gsap.set(cap, { clearProps: 'filter' }),
      }
    )
    // whole hero: blurs in on load, then blurs + fades out as you scroll past it (like the home hero)
    const hero = heroRef.current
    const ctx = hero && gsap.context(() => {
      gsap.fromTo(hero, { filter: 'blur(12px)', opacity: 0 }, {
        filter: 'blur(0px)', opacity: 1, duration: 0.8, ease: 'power3.out',
        onComplete: () => {
          gsap.set(hero, { clearProps: 'filter' })
          // added through the context so it's cleaned up when leaving the page
          ctx.add(() => {
            gsap.fromTo(hero, { filter: 'blur(0px)', opacity: 1 }, {
              filter: 'blur(12px)', opacity: 0, ease: 'none',
              scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1.5 },
              onReverseComplete: () => gsap.set(hero, { clearProps: 'filter' }),
            })
          })
        },
      })
    }, hero)
    // video: starts blurred (30px), faded (40%) and zoomed (108%) like the Home photo, and fully sharpens on load
    const vid = heroVideoRef.current
    const vidTween = vid && gsap.fromTo(
      vid,
      { filter: 'blur(30px)', opacity: 0.4, scale: 1.08 },
      {
        filter: 'blur(0px)', opacity: 1, scale: 1, duration: 1.5, ease: 'power3.out',
        onComplete: () => gsap.set(vid, { clearProps: 'filter' }),
      }
    )
    return () => { capTween?.kill(); vidTween?.kill(); ctx?.revert() }
  }, [])

  // Same reveals as the home page: list lines draw in from the left, culture images curtain-reveal with blur
  useLayoutEffect(() => {
    const root = aboutRef.current
    if (!root) return
    const ctx = gsap.context(() => {
      root.querySelectorAll('.line-b').forEach((el) => {
        gsap.fromTo(el, { '--line': 0 }, {
          '--line': 1,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'bottom 95%', end: 'bottom 65%', scrub: 1.5 },
        })
      })
      root.querySelectorAll('[data-gallery]').forEach((gallery) => {
        gsap.fromTo(
          gallery.querySelectorAll('.project-img'),
          { clipPath: 'inset(0% 100% 0% 0%)', filter: 'blur(12px)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            filter: 'blur(0px)',
            duration: 1.2,
            ease: 'power3.inOut',
            stagger: 0.12,
            onComplete() { gsap.set(this.targets(), { clearProps: 'filter,clipPath' }) },
            scrollTrigger: { trigger: gallery, start: 'top 85%', toggleActions: 'play none none reverse' },
          }
        )
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={aboutRef} data-page className='font-gilroy-medium text-[var(--c-ffffff)] overflow-x-clip [--cv-pad:1.75rem] md:[--cv-pad:2.25rem] [--cv-strip:calc(var(--cv-pad)+1.5rem+1.25rem)]'>
      {/* ───────── Hero: "Inside The Studio." with the studio video ─────────
          On load the heading blurs in word by word, the video blurs into focus, then the caption types out. */}
      <section ref={heroRef} className='relative w-full px-[5vw] md:px-[4vw] pt-[14vh] md:pt-[13vh] pb-[5vw] md:pb-[4vw]'>
        <BlurReveal as='h1' className='font-gilroy-medium leading-[1.12] md:leading-[1.15] text-[2.2rem] sm:text-[3.2rem] md:text-[5.5rem]'>
          Inside <br />
          The Studio.
        </BlurReveal>

        <div className='mt-[7vh] md:mt-[11vh] flex flex-col-reverse md:flex-row items-start md:items-end justify-between gap-[3vh] md:gap-0'>
          {/* caption, bottom-left, aligned with the bottom of the video */}
          <p ref={heroCaptionRef} className='text-[var(--c-878787)] leading-[1.35] text-[0.95rem] md:text-[1.1rem]'>
            Professional nerds, <br />
            friendly people.
          </p>

          {/* video, right side; solid backing + clipping so nothing shows through while it blurs in */}
          <div className='w-full md:w-[min(53%,calc(55vh*16/9))] aspect-video overflow-hidden bg-[var(--c-000000)]'>
            {/* same look as Jay's photo reveal on the Home page, but played once on page load (no scrolling needed) */}
            <video
              ref={heroVideoRef}
              src={aboutVideo}
              autoPlay
              loop
              muted
              playsInline
              className='w-full h-full object-cover select-none'
            />
          </div>
        </div>
      </section>

      {/* ───────── Manifesto + culture strip ───────── */}
      <section className='px-[5vw] md:px-[4vw] pt-[8vh] md:pt-[15vh]'>
        <div className='mb-[8vh] md:mb-[18vh]'>
          <BlurReveal as='p' className='font-gilroy-bold leading-[1.2] md:leading-[1.15] text-[1.65rem] sm:text-[2rem] md:text-[2.6rem] md:whitespace-nowrap'>
            We’re a team that questions deeply, thinks <br className='hidden md:inline' />
            sharply and builds with purpose. No assumptions, <br className='hidden md:inline' />
            no autopilot. Everyone brings curiosity and pulls <br className='hidden md:inline' />
            their weight. We research, challenge and make <br className='hidden md:inline' />
            things real. The mindset is simple: stay curious, <br className='hidden md:inline' />
            push forward, keep people at the center. If we’re <br className='hidden md:inline' />
            in, we’re all in. There’s no other way.
          </BlurReveal>
        </div>

        <BlurReveal as='p' className='text-[var(--c-808080)] whitespace-nowrap text-[0.95rem] md:text-[1.1rem]'>
          ( Explore Our Culture )
        </BlurReveal>
        <div data-gallery className='mt-[1.5vh] md:mt-[2vh] flex gap-[5px] md:gap-[0.5vw] w-full md:w-[36vw] aspect-[498/160]'>
          <CroppedImage
            src={culture1Img}
            alt='Solvari team culture'
            className='project-img flex-[228] h-full'
            crop={{ height: '123.04%', left: '-9.5%', top: '-23.04%', width: '115.04%' }}
          />
          <div className='project-img flex-[142] h-full'>
            <img src={culture2Img} alt='Solvari team culture' className='w-full h-full object-cover select-none' draggable={false} />
          </div>
          <div className='project-img flex-[118] h-full'>
            <img src={culture3Img} alt='Solvari team culture' className='w-full h-full object-cover select-none' draggable={false} />
          </div>
        </div>
      </section>

      {/* ───────── Core values: stacked cards ─────────
          Each card sticks a little lower than the one before, so earlier cards stay
          visible only as their "[ Core Value 0X ]" strip while the next card slides over the rest. */}
      <section className='mt-[10vh] md:mt-[18vh] pb-[10vh]'>
        {coreValues.map((value, i) => (
          <div
            key={value.label}
            className='sticky bg-[var(--c-000000)]'
            style={{ top: `calc(6rem + ${i} * var(--cv-strip))` }}
          >
            <Rule light />
            <div className='flex flex-col md:flex-row px-[5vw] md:px-[4vw] pt-[var(--cv-pad)] pb-[6vh] md:pb-[12vh] gap-6 md:gap-0 min-h-[55vh] md:min-h-[60vh]'>
              <div className='md:w-[52%]'>
                <BlurReveal as='p' className='text-[var(--c-808080)] whitespace-nowrap text-[0.95rem] md:text-[1.1rem] leading-[1.5rem]'>{value.label}</BlurReveal>
                <BlurReveal as='h3' className={`mt-[1.5vh] md:mt-[2.5vh] font-gilroy-bold leading-[1.15] text-[1.65rem] sm:text-[2rem] md:text-[2.6rem] ${value.titleWidth}`}>
                  {value.title}
                </BlurReveal>
              </div>
              <BlurReveal chunk as='p' className='md:w-[34%] md:pt-[4.5vh] leading-[1.45] text-[1.05rem] md:text-[1.3rem] text-[var(--c-8c8c8c)]'>{value.body}</BlurReveal>
            </div>
          </div>
        ))}
      </section>

      {/* ───────── Team photo ───────── */}
      <section className='px-[5vw] md:px-[4vw] mt-[2vh] md:mt-[4vh]'>
        <BlurImage
          as={CroppedImage}
          start='top bottom'
          end='top 50%'
          src={teamImg}
          alt='The Solvari team'
          className='w-full aspect-[1154/751]'
          crop={{ height: '214.23%', left: '-4.54%', top: '-64.22%', width: '104.54%' }}
        />
      </section>

      {/* ───────── The people you'll work with ───────── */}
      <section className='px-[5vw] md:px-[4vw] mt-[10vh] md:mt-[18vh]'>
        <BlurReveal as='h2' className='font-gilroy-medium leading-[1.08] text-[2.4rem] sm:text-[3.5rem] md:text-[5.5rem] md:max-w-[40rem]'>
          The people you’ll work with
        </BlurReveal>
        <BlurReveal chunk as='p' className='mt-[3vh] md:mt-[6vh] pb-[4vh] md:pb-[8vh] md:whitespace-nowrap text-[var(--c-878787)] leading-[1.3] md:leading-[1.25] text-[1.25rem] sm:text-[1.5rem] md:text-[2rem]'>
          We’re a thoughtful team that brings different <br className='hidden md:inline' />
          disciplines to the same table. Researchers, designers, <br className='hidden md:inline' />
          and technologists working closely, questioning <br className='hidden md:inline' />
          assumptions, and building with intention. Everyone <br className='hidden md:inline' />
          brings a different perspective, but the goal stays <br className='hidden md:inline' />
          shared: make technology work better for people, <br className='hidden md:inline' />
          systems, and the world around them.
        </BlurReveal>

        <ul className='mt-[6vh] md:mt-[12vh] mb-[10vh] md:mb-[20vh] md:ml-[40%]'>
          {team.map((member, i) => (
            <li
              key={member.name}
              className={`flex items-start justify-between md:justify-start line-b line-full relative py-[2.2vh] md:py-[3.2vh]`}
            >
              <BlurReveal as='span' className='md:w-[60%] font-gilroy-light leading-[1.2] text-[1.4rem] md:text-[2.1rem]'>{member.name}</BlurReveal>
              <BlurReveal as='span' className='mt-1 md:mt-[0.6vh] text-[var(--c-808080)] whitespace-nowrap text-[0.95rem] md:text-[1.05rem]'>{member.role}</BlurReveal>
            </li>
          ))}
        </ul>
      </section>

      {/* ───────── Based in Chicago ───────── */}
      <section className='px-[5vw] md:px-[4vw] mt-[8vh] md:mt-[15vh]'>
        <BlurReveal as='h2' className='text-[2.4rem] sm:text-[3.5rem] md:text-[5.5rem] font-gilroy-medium leading-[1.08] text-[var(--c-ffffff)]'>
          Based in the heart <br />
          of Chicago
        </BlurReveal>
        <TypeText
          className='mt-[2.5vh] md:mt-[6vh] mb-[1.5vh] md:mb-[2vh] md:text-right whitespace-nowrap text-[0.88rem] sm:text-[1.1rem] md:text-[1.3rem] tracking-wide'
          text='41.8818° N latitude and -87.6232° W longitude'
        />
        <BlurImage
          as={CroppedImage}
          start='top bottom'
          end='top 70%'
          src={chicagoImg}
          alt='Chicago skyline along the water'
          className='w-full h-[35vh] sm:h-[50vh] md:h-[75vh]'
          crop={{ height: '149.46%', left: '-0.04%', top: '-18.79%', width: '100.07%' }}
        />
      </section>

      {/* ───────── CTA ───────── */}
      <section className='w-full px-[5vw] md:px-[4vw] mt-[6vh] md:mt-[14vh] mb-[6vh] md:mb-[10vh] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-[3vh] sm:gap-0'>
        <BlurReveal as='h2' className='text-[1.9rem] sm:text-[2.5rem] md:text-[3.4rem] font-gilroy-bold leading-[1.15] md:max-w-[34rem]'>
          Let’s talk about what comes next.
        </BlurReveal>
        <button
          type='button'
          onClick={() => onNavigate?.('/contact')}
          className='group flex items-center gap-[0.65rem] shrink-0 bg-[var(--c-ffffff)] text-[var(--c-000000)] hover:bg-[var(--c-0b0b0b)] hover:text-[var(--c-ffffff)] transition-all cursor-pointer px-6 py-3.5 text-[0.9rem] md:text-[0.95rem] rounded-[2px]'
        >
          <span>Get In Touch</span>
          <svg className='size-4' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
            <path d='M7 8V17H16V15H10.41L16.71 8.71L15.29 7.29L9 13.59V8H7Z' />
          </svg>
        </button>
      </section>

      <div className='pb-[2.5vh] md:pb-[2.8vh]'>
        <InfoBar time={chicagoTime} />
      </div>
    </div>
  )
}

export default AboutUsPage
