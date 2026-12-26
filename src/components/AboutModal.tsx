import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import {
  Spring,
  animate,
  clamp,
  halt,
  lerp,
  motion,
  smooth,
} from '@lirikrexhepi/liquid-glass/dom'
import { Glass } from '@lirikrexhepi/liquid-glass/react'
import { Check, Mail, X } from 'lucide-react'
import { AWARDS, EDUCATION, EXPERIENCE, PROFILE } from '../data/projects'
import { BrandIcon } from './BrandIcons'

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

interface AboutModalProps {
  open: boolean
  triggerRef: RefObject<HTMLButtonElement | null>
  onClose: () => void
}

function measure(el: HTMLElement | null): Rect | null {
  if (!el || !el.isConnected) return null
  const r = el.getBoundingClientRect()
  if (r.width < 4 || r.height < 4) return null
  return { x: r.left, y: r.top, w: r.width, h: r.height }
}

export function AboutModal({ open, triggerRef, onClose }: AboutModalProps) {
  const [mounted, setMounted] = useState(open)
  const [copied, setCopied] = useState(false)
  const sheetRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const closeWrapRef = useRef<HTMLDivElement>(null)

  // Sync mount synchronously BEFORE first paint to eliminate (0,0) frame flash.
  if (open && !mounted) setMounted(true)

  const stateRef = useRef({
    open: false,
    from: { x: 0, y: 0, w: 61, h: 50 } as Rect,
    to: { x: 0, y: 0, w: 468, h: 640 } as Rect,
    p: new Spring(0, 0.35, 0.9),
    x: new Spring(0, 0.35, 0.89),
    y: new Spring(0, 0.35, 0.89),
    w: new Spring(0, 0.35, 0.89),
    h: new Spring(0, 0.37, 0.88),
    step: (_dt: number): boolean => false,
  })

  const paint = () => {
    const s = stateRef.current
    const el = sheetRef.current
    const body = bodyRef.current
    const wrap = closeWrapRef.current
    if (!el || !body) return

    const p = clamp(s.p.value)
    const curW = Math.max(s.w.value, 1)
    const curH = Math.max(s.h.value, 1)
    const r = lerp(25, 30, smooth(0, 0.72, p))

    el.style.visibility = 'visible'
    el.style.left = '0px'
    el.style.top = '0px'
    el.style.transform = `translate3d(${s.x.value.toFixed(2)}px, ${s.y.value.toFixed(2)}px, 0)`
    el.style.width = `${curW.toFixed(2)}px`
    el.style.height = `${curH.toFixed(2)}px`
    el.style.borderRadius = `${r.toFixed(2)}px`
    el.style.opacity = clamp(p * 3.4).toFixed(3)

    const bodyAlpha = s.open ? smooth(0.28, 0.82, p) : smooth(0.45, 0.92, p)
    body.style.opacity = bodyAlpha.toFixed(3)
    body.style.transform = `translate3d(0, ${lerp(-6, 0, smooth(0.2, 0.9, p)).toFixed(2)}px, 0)`

    if (wrap) {
      wrap.style.visibility = 'visible'
      wrap.style.left = '0px'
      wrap.style.top = '0px'
      wrap.style.transform = `translate3d(${(s.x.value + curW / 2 - 22).toFixed(2)}px, ${(s.y.value + curH + 18).toFixed(2)}px, 0) scale(${lerp(0.78, 1, smooth(0.25, 0.9, p)).toFixed(3)})`
      wrap.style.opacity = (s.open ? smooth(0.35, 0.95, p) : smooth(0.45, 0.95, p)).toFixed(3)
    }
  }

  // Drop GPU transform layer at rest so Chromium renders crisp native text.
  const settleOpen = () => {
    const s = stateRef.current
    const el = sheetRef.current
    const body = bodyRef.current
    const wrap = closeWrapRef.current
    if (!el || !body) return

    const rx = Math.round(s.to.x)
    const ry = Math.round(s.to.y)
    const rw = Math.round(s.to.w)
    const rh = Math.round(s.to.h)

    el.style.visibility = 'visible'
    el.style.left = `${rx}px`
    el.style.top = `${ry}px`
    el.style.width = `${rw}px`
    el.style.height = `${rh}px`
    el.style.borderRadius = '30px'
    el.style.opacity = '1'
    el.style.transform = 'none'
    el.style.willChange = 'auto'

    body.style.opacity = '1'
    body.style.transform = 'none'
    body.style.willChange = 'auto'

    if (wrap) {
      wrap.style.visibility = 'visible'
      wrap.style.left = `${Math.round(rx + rw / 2 - 22)}px`
      wrap.style.top = `${Math.round(ry + rh + 18)}px`
      wrap.style.transform = 'none'
      wrap.style.opacity = '1'
      wrap.style.willChange = 'auto'
    }
  }

  const restoreMotionLayer = () => {
    const s = stateRef.current
    const el = sheetRef.current
    const body = bodyRef.current
    const wrap = closeWrapRef.current
    if (el) {
      el.style.left = '0px'
      el.style.top = '0px'
      el.style.willChange = 'transform, width, height, opacity'
      el.style.transform = `translate3d(${s.x.value.toFixed(2)}px, ${s.y.value.toFixed(2)}px, 0)`
    }
    if (body) {
      body.style.willChange = 'opacity, transform'
    }
    if (wrap) {
      wrap.style.left = '0px'
      wrap.style.top = '0px'
      wrap.style.willChange = 'transform, opacity'
    }
  }

  stateRef.current.step = (dt: number) => {
    const s = stateRef.current
    let active = s.p.step(dt)
    active = s.x.step(dt) || active
    active = s.y.step(dt) || active
    active = s.w.step(dt) || active
    active = s.h.step(dt) || active

    if (
      s.open &&
      s.p.value > 0.996 &&
      Math.abs(s.x.value - s.to.x) < 0.8 &&
      Math.abs(s.y.value - s.to.y) < 0.8 &&
      Math.abs(s.w.value - s.to.w) < 0.8 &&
      Math.abs(s.h.value - s.to.h) < 0.8
    ) {
      active = false
    }

    if (!s.open && s.p.value < 0.008 && Math.abs(s.w.value - s.from.w) < 2) {
      active = false
    }

    if (!active && s.open) {
      s.p.snap(1)
      s.x.snap(s.to.x)
      s.y.snap(s.to.y)
      s.w.snap(s.to.w)
      s.h.snap(s.to.h)
      settleOpen()
      return false
    }

    paint()
    if (!active && !s.open) {
      setMounted(false)
    }
    return active
  }

  useLayoutEffect(() => {
    if (!mounted || !bodyRef.current) return
    const s = stateRef.current
    const vw = window.innerWidth
    const vh = window.innerHeight
    const mobile = vw < 768
    const topSafe = mobile ? 84 : 120
    const bottomSafe = mobile ? 84 : 104
    const maxH = vh - topSafe - bottomSafe
    const w = Math.round(Math.min(468, vw - 28))

    bodyRef.current.style.width = `${w}px`
    const naturalH = bodyRef.current.scrollHeight || 620
    const h = Math.round(Math.min(naturalH, maxH))
    const target: Rect = {
      x: Math.round((vw - w) / 2),
      y: Math.round(topSafe + Math.max(0, (maxH - h) / 2)),
      w,
      h,
    }
    s.to = target

    if (open) {
      const origin = measure(triggerRef.current) ?? {
        x: vw / 2 - 30,
        y: 33,
        w: 61,
        h: 50,
      }
      const wasClosed = !s.open && s.p.value < 0.01
      s.open = true
      s.from = origin

      if (motion.reduced) {
        s.p.snap(1)
        s.x.snap(target.x)
        s.y.snap(target.y)
        s.w.snap(target.w)
        s.h.snap(target.h)
        settleOpen()
        return
      }

      if (wasClosed) {
        s.p.snap(0)
        s.x.snap(origin.x)
        s.y.snap(origin.y)
        s.w.snap(origin.w)
        s.h.snap(origin.h)
      }

      restoreMotionLayer()
      s.p.tune(0.35, 0.9).to(1)
      s.x.tune(0.35, 0.89).to(target.x)
      s.y.tune(0.35, 0.89).to(target.y)
      s.w.tune(0.35, 0.89).to(target.w)
      s.h.tune(0.37, 0.88).to(target.h)
      paint()
      animate(s.step)
    } else if (s.open) {
      s.open = false
      const back = measure(triggerRef.current) ?? s.from
      s.from = back

      if (motion.reduced) {
        s.p.snap(0)
        setMounted(false)
        return
      }

      restoreMotionLayer()
      s.p.tune(0.28, 0.96).to(0)
      s.x.tune(0.3, 0.94).to(back.x)
      s.y.tune(0.3, 0.94).to(back.y)
      s.w.tune(0.3, 0.94).to(back.w)
      s.h.tune(0.29, 0.95).to(back.h)
      paint()
      animate(s.step)
    }
  }, [open, mounted, triggerRef])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    const s = stateRef.current
    return () => {
      halt(s.step)
    }
  }, [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${PROFILE.email}`
    }
  }

  if (!mounted && !open) return null

  return (
    <>
      <div
        className="modal-scrim"
        data-open={open}
        aria-hidden="true"
        onClick={onClose}
      />

      <div
        ref={sheetRef}
        role="dialog"
        aria-modal={open}
        aria-label="About Lirik Rexhepi"
        className="shared-about-modal"
        style={{ visibility: 'hidden', pointerEvents: open ? 'auto' : 'none' }}
      >
        <div ref={bodyRef} className="about-sheet-inner">
          <div className="about-head">
            <strong className="hero-name">{PROFILE.name}</strong>
            <span className="about-location">{PROFILE.location}</span>
          </div>

          <p className="hero-copy about-lead">
            Full-stack software engineer at{' '}
            <strong className="ink-strong">Sharp Minds</strong>. I build{' '}
            <em className="ink-italic">end to end</em> across backends,{' '}
            <strong className="ink-strong">AI agents</strong>, real-time graphics, and
            clean product interfaces.
          </p>

          <div className="about-block">
            <p className="about-kicker">Experience</p>
            <div className="about-rows">
              {EXPERIENCE.map((item) => (
                <div key={item.company} className="about-row">
                  <BrandIcon id={item.iconId} />
                  <div className="about-row-main">
                    <div className="exp-company">{item.company}</div>
                    <div className="exp-role">{item.role}</div>
                  </div>
                  <span className="exp-period">{item.period}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="about-block">
            <p className="about-kicker">Honors &amp; Awards</p>
            <div className="about-rows">
              {AWARDS.map((item) => (
                <div key={item.title} className="about-row">
                  <BrandIcon id={item.iconId} />
                  <div className="about-row-main">
                    <div className="exp-company">{item.title}</div>
                    <div className="exp-role">
                      <em className="award-detail">{item.detail}</em>
                    </div>
                  </div>
                  <span className="exp-period">{item.period}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="about-block">
            <p className="about-kicker">Education</p>
            <div className="about-rows">
              <div className="about-row">
                <BrandIcon id={EDUCATION.iconId} />
                <div className="about-row-main">
                  <div className="exp-company">{EDUCATION.school}</div>
                  <div className="exp-role">{EDUCATION.degree}</div>
                </div>
                <span className="exp-period">{EDUCATION.period}</span>
              </div>
            </div>
          </div>

          <div className="about-block">
            <p className="about-kicker">Contact</p>
            <button
              type="button"
              className="about-row about-row-btn"
              data-copied={copied}
              onClick={copyEmail}
            >
              <span className="brand-tile brand-mail" aria-hidden="true">
                <Mail size={13} strokeWidth={2.2} />
              </span>
              <span className="about-row-main exp-company">{PROFILE.email}</span>
              <span className="copied-pill" data-visible={copied} aria-live="polite">
                <Check size={11} strokeWidth={2.5} />
                Copied
              </span>
            </button>
          </div>
        </div>
      </div>

      <div
        ref={closeWrapRef}
        className="floating-close-wrap"
        style={{ visibility: 'hidden', pointerEvents: open ? 'auto' : 'none' }}
      >
        <Glass
          as="button"
          type="button"
          surface="frost"
          size="small"
          radius={999}
          data-gel="soft fixed"
          aria-label="Close about"
          className="floating-close-orb"
          onClick={onClose}
        >
          <X size={16} strokeWidth={2} />
        </Glass>
      </div>
    </>
  )
}
