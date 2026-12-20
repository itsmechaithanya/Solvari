import React, { useState, useEffect } from 'react'
import BlurReveal from './BlurReveal'
import DrawLine from './DrawLine'

const SERVICE_OPTIONS = ['Applied Research', 'Design', 'Development', 'AI Systems', 'Strategy', 'Other']
const TIMELINE_OPTIONS = ['1 month', '2–3 months', '3–6 months', '6+ months']
const BUDGET_OPTIONS = ['$5k–15k', '$15k–50k', '$50k–100k', '$100k+', 'Let’s discuss']

function ContactPage() {
  const [chicagoTime, setChicagoTime] = useState('[ 05 : 34 : 58 ]')
  const [selectedInterests, setSelectedInterests] = useState(['Applied Research'])
  const [timeline, setTimeline] = useState('2–3 months')
  const [budget, setBudget] = useState('Let’s discuss')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organization: '',
    message: '',
    website: '',
  })
  const [submitted, setSubmitted] = useState(false)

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

  const toggleInterest = (item) => {
    setSelectedInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    )
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
  }

  const labelCls = 'text-[0.75rem] md:text-[0.8rem] text-[var(--c-808080)] mb-[0.5vh]'
  const fieldCls = 'w-full bg-transparent outline-none font-gilroy-light text-[1.1rem] sm:text-[1.3rem] md:text-[1.8rem] text-[var(--c-ffffff)] placeholder:text-[var(--c-ffffff)] py-[1.6vh] md:py-[1.8vh] pr-[5rem] md:pr-[6rem]'
  const pillCls = (active) =>
    `px-3 py-1.5 text-[0.72rem] md:text-[0.78rem] tracking-wide border border-[var(--c-ffffff)] rounded-[2px] cursor-pointer transition-colors ${
      active ? 'bg-[var(--c-ffffff)] text-[var(--c-000000)]' : 'bg-transparent text-[var(--c-ffffff)] hover:bg-[var(--c-1a1a1a)]'
    }`

  // one underlined text field: { Placeholder } with an optional "Required*" tag
  // plain function (not a component) so inputs keep focus while typing
  const field = ({ name, placeholder, required, type = 'text' }) => (
    <div key={name} className='relative'>
      <input
        type={type}
        required={required}
        value={formData[name]}
        onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
        placeholder={placeholder}
        className={fieldCls}
      />
      {required && <span className='absolute right-0 top-[2.8vh] text-[0.65rem] md:text-[0.7rem] text-[var(--c-808080)]'>Required*</span>}
      <DrawLine className='border-t border-[var(--c-8c8c8c)]' />
    </div>
  )

  return (
    <div data-page className='font-gilroy-medium text-[var(--c-ffffff)] min-h-screen flex flex-col justify-between'>
      {/* Heading + direct contact on top, the form below it, offset to the right */}
      <div className='w-full px-[5vw] md:px-[4vw] pt-[16vh] md:pt-[18vh] pb-[10vh]'>
        <BlurReveal as='h1' className='font-gilroy-medium leading-[1.08] text-[2.4rem] sm:text-[3.5rem] md:text-[5.5rem]'>
          Let’s talk about <br />
          what comes next.
        </BlurReveal>
        <BlurReveal chunk as='p' className='mt-[4vh] text-[0.9rem] md:text-[0.95rem] leading-[1.45] text-[var(--c-808080)]'>
          Prefer to skip the form, <br />
          email us or book a call directly.
        </BlurReveal>
        <a href='mailto:hello@solvari.com' className='mt-[2.5vh] text-[0.9rem] md:text-[0.95rem] inline-flex items-center gap-1.5 w-fit hover:opacity-60 transition-opacity'>
          hello@solvari.com <span aria-hidden='true'>→</span>
        </a>

        <div className='mt-[8vh] md:mt-[6vh] md:ml-[41.5%] md:w-[46.5%]'>
            {submitted ? (
              <div className='w-full bg-[var(--c-f8f8f8)] text-[var(--c-000000)] p-[1.4rem] rounded-[4px] flex flex-col gap-[2vh]'>
                <h2 className='font-gilroy-bold text-[1.65rem] sm:text-[2rem] md:text-[2.6rem] leading-[1.15]'>
                  Thank you{formData.name ? `, ${formData.name}` : ''}. <br />
                  We’ll be in touch shortly.
                </h2>
                <p className='text-[1.05rem] md:text-[1.3rem] leading-[1.45]'>Our team in Chicago reads every message and usually replies within two business days.</p>
                <button
                  type='button'
                  onClick={() => {
                    setSubmitted(false)
                    setFormData({ name: '', email: '', organization: '', message: '', website: '' })
                  }}
                  className='mt-[2vh] text-[0.9rem] md:text-[0.95rem] w-fit cursor-pointer hover:opacity-60 transition-opacity'
                >
                  Send another message →
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className='flex flex-col'>
                <p className={labelCls}>General information</p>
                {field({ name: 'name', placeholder: '{ Your name* }', required: true })}
                {field({ name: 'email', type: 'email', placeholder: '{ Email address* }', required: true })}

                <p className={`${labelCls} mt-[5vh]`}>Project details</p>
                {field({ name: 'organization', placeholder: '{ Organization / Project name }' })}
                {field({ name: 'message', placeholder: '{ Describe the problem you’re solving }' })}
                {field({ name: 'website', placeholder: '{ Website link (if any) }' })}

                <p className={`${labelCls} mt-[5vh]`}>Service</p>
                <p className='font-gilroy-light text-[1.1rem] sm:text-[1.3rem] md:text-[1.8rem] mb-[1.6vh]'>{'{ You need }'}</p>
                <div className='flex flex-wrap gap-2'>
                  {SERVICE_OPTIONS.map((item) => (
                    <button key={item} type='button' onClick={() => toggleInterest(item)} className={pillCls(selectedInterests.includes(item))}>
                      {item}
                    </button>
                  ))}
                </div>

                <p className={`${labelCls} mt-[5vh]`}>Preferred timeline</p>
                <p className='font-gilroy-light text-[1.1rem] sm:text-[1.3rem] md:text-[1.8rem] mb-[1.6vh]'>{'{ Expected timeline }'}</p>
                <div className='flex flex-wrap gap-2'>
                  {TIMELINE_OPTIONS.map((item) => (
                    <button key={item} type='button' onClick={() => setTimeline(item)} className={pillCls(timeline === item)}>
                      {item}
                    </button>
                  ))}
                </div>

                <p className={`${labelCls} mt-[5vh]`}>Budget</p>
                <p className='font-gilroy-light text-[1.1rem] sm:text-[1.3rem] md:text-[1.8rem] mb-[1.6vh]'>{'{ Expected budget (in USD) }'}</p>
                <div className='flex flex-wrap gap-2'>
                  {BUDGET_OPTIONS.map((item) => (
                    <button key={item} type='button' onClick={() => setBudget(item)} className={pillCls(budget === item)}>
                      {item}
                    </button>
                  ))}
                </div>

                {/* Submit button */}
                <button
                  type='submit'
                  className='group mt-[6vh] w-fit flex items-center gap-2 bg-[var(--submit-bg)] text-[var(--c-ffffff)] hover:bg-[var(--c-ffffff)] hover:text-[var(--c-000000)] transition-all px-5 py-3 text-[0.85rem] md:text-[0.9rem] rounded-[2px] cursor-pointer'
                >
                  Submit <span aria-hidden='true' className='transition-transform duration-1000 group-hover:translate-x-1'>→</span>
                </button>
              </form>
            )}
        </div>
      </div>

      {/* Bottom bar */}
      <div className='w-full mt-[4vh]'>
        <div className='border-t border-[var(--c-3d3d3d)] mx-[5vw] md:mx-[4vw]'></div>

        <div className='w-full px-[5vw] md:px-[4vw] py-[2.5vh] md:py-[2.8vh] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 text-[0.75rem] md:text-[0.82rem] font-gilroy-medium uppercase tracking-[0.1em] text-[var(--c-ffffff)]'>
          <div className='flex items-center justify-between sm:justify-start w-full sm:w-auto gap-[4.5vw]'>
            <span>CHICAGO BASED</span>
            <span className='tabular-nums'>{chicagoTime}</span>
          </div>
          <div className='flex items-center gap-[6vw] sm:gap-[3vw]'>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className='hover:opacity-60 transition-opacity'>
              Instagram +
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className='hover:opacity-60 transition-opacity'>
              LinkedIn +
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ContactPage

