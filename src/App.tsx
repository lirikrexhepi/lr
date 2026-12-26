import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Lenis from 'lenis'
import { Check } from 'lucide-react'
import { AboutModal } from './components/AboutModal'
import { FloatingNav } from './components/FloatingNav'
import type { LensMode } from './components/LiquidGlassCard'
import { ProjectCarousel } from './components/ProjectCarousel'
import { ProjectModal } from './components/ProjectModal'
import { PROFILE, PROJECTS, type Project, type ProjectId } from './data/projects'

function formatLocalTime() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: PROFILE.timeZone,
    }).format(new Date())
  } catch {
    return ''
  }
}

export function App() {
  const aboutTriggerRef = useRef<HTMLButtonElement>(null)
  const cardGetterRef = useRef<(id: ProjectId) => HTMLElement | null>(() => null)
  const lenisRef = useRef<Lenis | null>(null)
  const [aboutOpen, setAboutOpen] = useState(false)
  const [hiddenProjectId, setHiddenProjectId] = useState<ProjectId | null>(null)
  const [selected, setSelected] = useState<{
    project: Project | null
    triggerEl: HTMLElement | null
  }>({ project: null, triggerEl: null })
  const [glassAltPhoto, setGlassAltPhoto] = useState(false)
  const [glassMode, setGlassMode] = useState<LensMode>('clear')
  const [copied, setCopied] = useState(false)
  const [localTime, setLocalTime] = useState(formatLocalTime)

  const glassState = useMemo(
    () => ({
      altPhoto: glassAltPhoto,
      onAltPhotoChange: setGlassAltPhoto,
      mode: glassMode,
      onModeChange: setGlassMode,
    }),
    [glassAltPhoto, glassMode],
  )

  useLayoutEffect(() => {
    document.documentElement.dataset.glass = 'light'
    document.documentElement.dataset.transparency = 'on'
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => setLocalTime(formatLocalTime()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.92,
    })
    lenisRef.current = lenis

    let rafId = 0
    const tick = (time: number) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(tick)
    }
    rafId = window.requestAnimationFrame(tick)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  useEffect(() => {
    const modalOpen = aboutOpen || Boolean(selected.project)
    if (modalOpen) {
      lenisRef.current?.stop()
    } else {
      lenisRef.current?.start()
    }
  }, [aboutOpen, selected.project])

  const registerCardMap = useCallback((getter: (id: ProjectId) => HTMLElement | null) => {
    cardGetterRef.current = getter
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

  const handleOpenAbout = () => {
    setSelected((prev) => ({ project: null, triggerEl: prev.triggerEl }))
    setAboutOpen(true)
  }

  const handleSelectWork = () => {
    setAboutOpen(false)
    setSelected((prev) => ({ project: null, triggerEl: prev.triggerEl }))
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0)
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleOpenProject = (project: Project, cardEl: HTMLElement | null) => {
    setAboutOpen(false)
    setHiddenProjectId(project.id)
    setSelected({ project, triggerEl: cardEl })
  }

  const handleNextProject = () => {
    if (!selected.project) return
    const idx = PROJECTS.findIndex((p) => p.id === selected.project?.id)
    const next = PROJECTS[(idx + 1) % PROJECTS.length]
    const nextEl = cardGetterRef.current(next.id)
    nextEl?.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' })
    setHiddenProjectId(next.id)
    setSelected({ project: next, triggerEl: nextEl })
  }

  const handleProjectClosed = useCallback(() => {
    setHiddenProjectId(null)
  }, [])

  return (
    <div className="page">
      <FloatingNav
        aboutOpen={aboutOpen}
        aboutTriggerRef={aboutTriggerRef}
        onSelectWork={handleSelectWork}
        onSelectAbout={handleOpenAbout}
      />

      <main>
        <section className="hero" aria-label="Introduction">
          <h1 className="sr-only">Lirik Rexhepi, Software Engineer</h1>
          <div className="hero-letter">
            <p className="hero-greeting">
              <strong className="hero-name">{PROFILE.name}</strong>
            </p>
            <p className="hero-copy">
              Software engineer at <strong className="ink-strong">Sharp Minds</strong>{' '}
              in {PROFILE.location}, building <em className="ink-italic">end to end</em>{' '}
              across the stack.
            </p>
            <p className="hero-copy">
              Passionate about <strong className="ink-strong">full-stack systems</strong>,{' '}
              <strong className="ink-strong">AI agents</strong>,{' '}
              <strong className="ink-strong">real-time graphics</strong>, and{' '}
              <em className="ink-italic">clean interfaces</em>. I like taking hard ideas
              all the way to production.
            </p>
            <p className="hero-status">
              Read{' '}
              <button type="button" className="inline-link" onClick={handleOpenAbout}>
                About
              </button>{' '}
              or reach out via{' '}
              <button type="button" className="dotted-link" onClick={copyEmail}>
                Email
              </button>
              <span
                className="copied-pill hero-copied-pill"
                data-visible={copied}
                aria-live="polite"
              >
                <Check size={11} strokeWidth={2.5} />
                Copied
              </span>
            </p>
          </div>
        </section>

        <ProjectCarousel
          projects={PROJECTS}
          hiddenProjectId={hiddenProjectId}
          glassState={glassState}
          onRegisterCardMap={registerCardMap}
          onOpenProject={handleOpenProject}
        />

        <footer className="contact-section" aria-label="Contact and links">
          <div className="contact-group">
            <p className="contact-label">Contact</p>
            <button
              type="button"
              className="contact-value copy-trigger"
              data-copied={copied}
              onClick={copyEmail}
            >
              <span>{PROFILE.email}</span>
              <span className="copied-pill" data-visible={copied} aria-live="polite">
                <Check size={11} strokeWidth={2.5} />
                Copied
              </span>
            </button>
          </div>

          <div className="contact-group">
            <p className="contact-label">Location</p>
            <p className="contact-value">
              <span>{PROFILE.location}</span>
              {localTime ? <span className="contact-time">{localTime}</span> : null}
            </p>
          </div>

          <div className="contact-group">
            <p className="contact-label">Elsewhere</p>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="contact-value"
            >
              GitHub
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="contact-value"
            >
              LinkedIn
            </a>
          </div>
        </footer>
      </main>

      <AboutModal
        open={aboutOpen}
        triggerRef={aboutTriggerRef}
        onClose={() => setAboutOpen(false)}
      />

      <ProjectModal
        project={selected.project}
        triggerEl={selected.triggerEl}
        glassState={glassState}
        onClosed={handleProjectClosed}
        onClose={() => setSelected((prev) => ({ project: null, triggerEl: prev.triggerEl }))}
        onNext={handleNextProject}
      />
    </div>
  )
}
