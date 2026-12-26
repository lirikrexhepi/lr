import { useEffect, useLayoutEffect, useRef, useState } from 'react'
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
import { ArrowRight, ArrowUpRight, X } from 'lucide-react'
import type { Project } from '../data/projects'
import { LiquidGlassCard, type LensMode } from './LiquidGlassCard'
import { ProjectArtwork } from './ProjectArtwork'

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

interface GlassControlState {
  altPhoto: boolean
  onAltPhotoChange: (next: boolean) => void
  mode: LensMode
  onModeChange: (next: LensMode) => void
}

interface ProjectModalProps {
  project: Project | null
  triggerEl: HTMLElement | null
  glassState: GlassControlState
  onClosed: () => void
  onClose: () => void
  onNext: () => void
}

function measure(el: HTMLElement | null): Rect | null {
  if (!el || !el.isConnected) return null
  const r = el.getBoundingClientRect()
  if (r.width < 4 || r.height < 4) return null
  return { x: r.left, y: r.top, w: r.width, h: r.height }
}

function computeTarget(targetW: number, bodyHeight: number, artHeight: number): Rect {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const w = Math.round(targetW)
  const h = Math.round(Math.min(artHeight + bodyHeight, vh - 160))
  return {
    x: Math.round((vw - w) / 2),
    y: Math.round(Math.max(92, (vh - 58 - h) / 2)),
    w,
    h,
  }
}

export function ProjectModal({
  project,
  triggerEl,
  glassState,
  onClosed,
  onClose,
  onNext,
}: ProjectModalProps) {
  const [mounted, setMounted] = useState(Boolean(project))
  const [frozen, setFrozen] = useState<Project | null>(project)
  const cardRef = useRef<HTMLDivElement>(null)
  const artRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const closeWrapRef = useRef<HTMLDivElement>(null)
  const onClosedRef = useRef(onClosed)
  onClosedRef.current = onClosed

  // Sync mount and frozen project BEFORE first paint to eliminate (0,0) frame flashes.
  if (project && !mounted) setMounted(true)
  if (project && project !== frozen) setFrozen(project)

  const stateRef = useRef({
    open: false,
    from: { x: 0, y: 0, w: 420, h: 460 } as Rect,
    to: { x: 0, y: 0, w: 820, h: 620 } as Rect,
    artTarget: 420,
    p: new Spring(0, 0.36, 0.9),
    x: new Spring(0, 0.36, 0.89),
    y: new Spring(0, 0.36, 0.89),
    w: new Spring(0, 0.36, 0.89),
    h: new Spring(0, 0.38, 0.88),
    step: (_dt: number): boolean => false,
  })

  const open = Boolean(project)

  const paint = () => {
    const s = stateRef.current
    const el = cardRef.current
    const art = artRef.current
    const body = bodyRef.current
    const wrap = closeWrapRef.current
    if (!el || !art || !body) return

    const p = clamp(s.p.value)
    const curW = Math.max(s.w.value, 1)
    const curH = Math.max(s.h.value, 1)
    const r = lerp(26, 30, smooth(0, 0.78, p))

    el.style.visibility = 'visible'
    el.style.left = '0px'
    el.style.top = '0px'
    el.style.transform = `translate3d(${s.x.value.toFixed(2)}px, ${s.y.value.toFixed(2)}px, 0)`
    el.style.width = `${curW.toFixed(2)}px`
    el.style.height = `${curH.toFixed(2)}px`
    el.style.borderRadius = `${r.toFixed(2)}px`

    const artH = lerp(curH, s.artTarget, smooth(0.14, 0.96, p))
    art.style.height = `${Math.max(artH, Math.min(curH, s.artTarget)).toFixed(2)}px`
    art.style.borderBottomColor = `rgba(239, 239, 239, ${smooth(0.45, 0.92, p).toFixed(3)})`

    const bodyAlpha = s.open ? smooth(0.28, 0.86, p) : smooth(0.38, 0.92, p)
    const bodyLift = lerp(12, 0, smooth(0.22, 0.92, p))
    body.style.opacity = bodyAlpha.toFixed(3)
    body.style.transform = `translate3d(0, ${bodyLift.toFixed(2)}px, 0)`

    if (wrap) {
      wrap.style.visibility = 'visible'
      wrap.style.left = '0px'
      wrap.style.top = '0px'
      wrap.style.transform = `translate3d(${(s.x.value + curW / 2 - 22).toFixed(2)}px, ${(s.y.value + curH + 16).toFixed(2)}px, 0) scale(${lerp(0.78, 1, smooth(0.25, 0.9, p)).toFixed(3)})`
      wrap.style.opacity = (s.open ? smooth(0.35, 0.95, p) : smooth(0.45, 0.95, p)).toFixed(3)
    }
  }

  // Drop GPU transform layer at rest so Chromium renders razor-sharp native text.
  const settleOpen = () => {
    const s = stateRef.current
    const el = cardRef.current
    const art = artRef.current
    const body = bodyRef.current
    const wrap = closeWrapRef.current
    if (!el || !art || !body) return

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
    el.style.transform = 'none'
    el.style.willChange = 'auto'

    art.style.height = `${Math.round(s.artTarget)}px`
    art.style.borderBottomColor = 'rgba(239, 239, 239, 1)'

    body.style.opacity = '1'
    body.style.transform = 'none'
    body.style.willChange = 'auto'

    if (wrap) {
      wrap.style.visibility = 'visible'
      wrap.style.left = `${Math.round(rx + rw / 2 - 22)}px`
      wrap.style.top = `${Math.round(ry + rh + 16)}px`
      wrap.style.transform = 'none'
      wrap.style.opacity = '1'
      wrap.style.willChange = 'auto'
    }
  }

  const restoreMotionLayer = () => {
    const s = stateRef.current
    const el = cardRef.current
    const body = bodyRef.current
    const wrap = closeWrapRef.current
    if (el) {
      el.style.left = '0px'
      el.style.top = '0px'
      el.style.willChange = 'transform, width, height'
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
      onClosedRef.current()
      setMounted(false)
      setFrozen(null)
    }
    return active
  }

  useLayoutEffect(() => {
    if (!mounted || !frozen || !bodyRef.current) return
    const s = stateRef.current
    const vw = window.innerWidth
    const vh = window.innerHeight
    const targetW = Math.round(vw < 768 ? vw - 24 : Math.min(820, vw - 48))
    const artTarget =
      vw < 768 ? 236 : Math.round((targetW - 48) * (10 / 16)) + 48

    // Lock body width BEFORE measuring scrollHeight so text never reflows mid-morph.
    bodyRef.current.style.width = `${targetW}px`
    const measuredBodyH = bodyRef.current.scrollHeight || 200
    const clampedArt = Math.round(
      Math.min(artTarget, Math.max(200, vh - 160 - measuredBodyH)),
    )
    s.artTarget = clampedArt
    const target = computeTarget(targetW, measuredBodyH, clampedArt)
    s.to = target

    if (open) {
      const origin = measure(triggerEl) ?? {
        x: target.x + target.w * 0.06,
        y: target.y + target.h * 0.06,
        w: target.w * 0.88,
        h: target.h * 0.88,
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
      s.p.tune(0.36, 0.9).to(1)
      s.x.tune(0.36, 0.89).to(target.x)
      s.y.tune(0.36, 0.89).to(target.y)
      s.w.tune(0.36, 0.89).to(target.w)
      s.h.tune(0.38, 0.88).to(target.h)
      paint()
      animate(s.step)
    } else if (s.open) {
      s.open = false
      const back = measure(triggerEl) ?? {
        x: target.x + target.w * 0.08,
        y: target.y + target.h * 0.08,
        w: target.w * 0.84,
        h: target.h * 0.84,
      }
      s.from = back

      if (motion.reduced) {
        s.p.snap(0)
        onClosedRef.current()
        setMounted(false)
        setFrozen(null)
        return
      }

      restoreMotionLayer()
      s.p.tune(0.28, 0.96).to(0)
      s.x.tune(0.3, 0.94).to(back.x)
      s.y.tune(0.3, 0.94).to(back.y)
      s.w.tune(0.3, 0.94).to(back.w)
      s.h.tune(0.3, 0.94).to(back.h)
      paint()
      animate(s.step)
    }
  }, [open, mounted, frozen?.id, triggerEl])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose, onNext])

  useEffect(() => {
    const s = stateRef.current
    return () => {
      halt(s.step)
    }
  }, [])

  if ((!mounted && !open) || !frozen) return null

  return (
    <>
      <div
        className="modal-scrim"
        data-open={open}
        aria-hidden="true"
        onClick={onClose}
      />

      <div
        ref={cardRef}
        role="dialog"
        aria-modal={open}
        aria-label={`${frozen.title} details`}
        className="shared-project-modal"
        style={{
          visibility: 'hidden',
          background: '#ffffff',
          pointerEvents: open ? 'auto' : 'none',
        }}
      >
        <div
          ref={artRef}
          className="shared-project-art"
          style={{ background: frozen.cardBg }}
        >
          {frozen.id === 'liquid-glass' ? (
            <LiquidGlassCard live={false} {...glassState} />
          ) : (
            <ProjectArtwork id={frozen.id} variant="modal" />
          )}
        </div>

        <div ref={bodyRef} className="shared-project-body">
          <div className="project-modal-header">
            <h2 className="project-modal-title">{frozen.title}</h2>
            <span className="project-year">{frozen.year}</span>
          </div>

          <p className="project-modal-summary">{frozen.summary}</p>

          <div className="metrics-grid">
            {frozen.metrics.map((metric) => (
              <div key={metric.label} className="metric-cell">
                <span className="metric-label">{metric.label}</span>
                <span className="metric-value">{metric.value}</span>
              </div>
            ))}
          </div>

          <div className="project-modal-actions">
            {frozen.repoUrl ? (
              <Glass
                surface="frost"
                size="small"
                radius={999}
                data-gel="soft fixed"
                className="action-pill-glass action-pill-glass-dark action-pill-glass-wrap"
              >
                <a
                  href={frozen.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="action-pill-inner-link"
                >
                  <span>{frozen.repoLabel ?? 'View on GitHub'}</span>
                  <ArrowUpRight size={14} strokeWidth={2} />
                </a>
              </Glass>
            ) : (
              <Glass
                surface="frost"
                size="small"
                radius={999}
                className="action-pill-glass action-pill-glass-muted"
              >
                <span>{frozen.repoLabel ?? 'Personal project'}</span>
              </Glass>
            )}

            <Glass
              as="button"
              type="button"
              surface="frost"
              size="small"
              radius={999}
              data-gel="soft fixed"
              className="action-pill-glass"
              onClick={onNext}
            >
              <span>Next</span>
              <ArrowRight size={14} strokeWidth={2} />
            </Glass>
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
          aria-label="Close project details"
          className="floating-close-orb"
          onClick={onClose}
        >
          <X size={16} strokeWidth={2} />
        </Glass>
      </div>
    </>
  )
}
