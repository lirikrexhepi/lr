import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { Glass } from '@lirikrexhepi/liquid-glass/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Project, ProjectId } from '../data/projects'
import { useSquircle } from '../hooks/useSquircle'
import { LiquidGlassCard, type LensMode } from './LiquidGlassCard'
import { ProjectArtwork } from './ProjectArtwork'

interface GlassControlState {
  altPhoto: boolean
  onAltPhotoChange: (next: boolean) => void
  mode: LensMode
  onModeChange: (next: LensMode) => void
}

interface ProjectCardProps {
  project: Project
  hidden: boolean
  glassState: GlassControlState
  registerRef: (id: ProjectId, el: HTMLElement | null) => void
  onOpen: (project: Project, cardEl: HTMLElement | null) => void
}

function ProjectCard({
  project,
  hidden,
  glassState,
  registerRef,
  onOpen,
}: ProjectCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  useSquircle(cardRef, 26)

  useEffect(() => {
    registerRef(project.id, cardRef.current)
    return () => registerRef(project.id, null)
  }, [project.id, registerRef])

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onOpen(project, cardRef.current)
    }
  }

  return (
    <article className="project-item">
      <div
        ref={cardRef}
        role="button"
        tabIndex={0}
        aria-label={`Open ${project.title} project details`}
        className="project-card"
        data-morph-hidden={hidden}
        style={{ background: project.cardBg }}
        onClick={() => onOpen(project, cardRef.current)}
        onKeyDown={handleKeyDown}
      >
        {project.id === 'liquid-glass' ? (
          <LiquidGlassCard {...glassState} />
        ) : (
          <ProjectArtwork id={project.id} />
        )}
      </div>

      <div className="project-caption">
        <div>
          <h2 className="project-title">{project.title}</h2>
          <div className="project-subtitle-row">
            <p className="project-subtitle">{project.subtitle}</p>
            {project.note ? (
              <span className="margin-note" aria-hidden="true">
                {project.note} ↗
              </span>
            ) : null}
          </div>
        </div>
        <span className="project-year">{project.year}</span>
      </div>
    </article>
  )
}

interface ProjectCarouselProps {
  projects: Project[]
  hiddenProjectId: ProjectId | null
  glassState: GlassControlState
  onRegisterCardMap?: (getter: (id: ProjectId) => HTMLElement | null) => void
  onOpenProject: (project: Project, cardEl: HTMLElement | null) => void
}

export function ProjectCarousel({
  projects,
  hiddenProjectId,
  glassState,
  onRegisterCardMap,
  onOpenProject,
}: ProjectCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const cardMapRef = useRef<Partial<Record<ProjectId, HTMLElement | null>>>({})
  const drag = useRef({
    active: false,
    startX: 0,
    startScroll: 0,
    lastX: 0,
    lastT: 0,
    velocity: 0,
    moved: false,
  })
  const momentumRaf = useRef<number | null>(null)
  const [dragging, setDragging] = useState(false)
  const [edges, setEdges] = useState({ left: false, right: true })

  const registerRef = useCallback((id: ProjectId, el: HTMLElement | null) => {
    cardMapRef.current[id] = el
  }, [])

  useEffect(() => {
    onRegisterCardMap?.((id: ProjectId) => cardMapRef.current[id] ?? null)
  }, [onRegisterCardMap])

  const stopMomentum = useCallback(() => {
    if (momentumRaf.current !== null) {
      window.cancelAnimationFrame(momentumRaf.current)
      momentumRaf.current = null
    }
  }, [])

  const updateEdges = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    setEdges({
      left: el.scrollLeft > 12,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 12,
    })
  }, [])

  useEffect(() => {
    updateEdges()
    window.addEventListener('resize', updateEdges)
    return () => {
      window.removeEventListener('resize', updateEdges)
      stopMomentum()
    }
  }, [updateEdges, stopMomentum])

  const scrollByCard = (dir: -1 | 1) => {
    const el = trackRef.current
    if (!el) return
    stopMomentum()
    const card = el.querySelector('.project-item') as HTMLElement | null
    const step = (card?.offsetWidth ?? 420) + 20
    el.scrollBy({ left: dir * step, behavior: 'smooth' })
  }

  const startMomentum = () => {
    const el = trackRef.current
    if (!el) return
    let v = drag.current.velocity
    if (Math.abs(v) < 0.08) return
    const tick = () => {
      if (!trackRef.current) return
      v *= 0.92
      if (Math.abs(v) < 0.04) {
        momentumRaf.current = null
        return
      }
      trackRef.current.scrollLeft -= v * 16
      momentumRaf.current = window.requestAnimationFrame(tick)
    }
    momentumRaf.current = window.requestAnimationFrame(tick)
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || e.pointerType === 'touch') return
    const target = e.target as HTMLElement
    if (target.closest('[data-interactive-stage="true"]')) return
    const el = trackRef.current
    if (!el) return
    stopMomentum()
    drag.current = {
      active: true,
      startX: e.clientX,
      startScroll: el.scrollLeft,
      lastX: e.clientX,
      lastT: e.timeStamp,
      velocity: 0,
      moved: false,
    }
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    const el = trackRef.current
    if (!d.active || !el) return
    const dx = e.clientX - d.startX
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true
      setDragging(true)
    }
    if (d.moved) {
      const dt = Math.max(8, e.timeStamp - d.lastT)
      d.velocity = (e.clientX - d.lastX) / dt
      d.lastX = e.clientX
      d.lastT = e.timeStamp
      el.scrollLeft = d.startScroll - dx
    }
  }

  const endDrag = () => {
    const d = drag.current
    if (!d.active) return
    d.active = false
    setDragging(false)
    if (d.moved) {
      const swallow = (click: MouseEvent) => {
        click.stopPropagation()
        click.preventDefault()
      }
      window.addEventListener('click', swallow, { capture: true, once: true })
      window.setTimeout(() => window.removeEventListener('click', swallow, true), 0)
      d.moved = false
      startMomentum()
    }
  }

  return (
    <section className="projects-section" aria-label="Selected projects">
      <div className="carousel-controls">
        <Glass
          as="button"
          type="button"
          surface="frost"
          size="small"
          radius={999}
          data-gel="soft"
          data-hidden={!edges.left}
          aria-label="Scroll projects left"
          className="carousel-orb"
          onClick={() => scrollByCard(-1)}
        >
          <ChevronLeft size={18} strokeWidth={2} />
        </Glass>
        <Glass
          as="button"
          type="button"
          surface="frost"
          size="small"
          radius={999}
          data-gel="soft"
          data-hidden={!edges.right}
          aria-label="Scroll projects right"
          className="carousel-orb"
          onClick={() => scrollByCard(1)}
        >
          <ChevronRight size={18} strokeWidth={2} />
        </Glass>
      </div>

      <div
        ref={trackRef}
        data-dragging={dragging}
        className="projects-track"
        onScroll={updateEdges}
        onWheel={stopMomentum}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
      >
        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            hidden={hiddenProjectId === project.id}
            glassState={glassState}
            registerRef={registerRef}
            onOpen={onOpenProject}
          />
        ))}
      </div>
    </section>
  )
}
