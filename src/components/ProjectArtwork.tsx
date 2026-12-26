import { useState, type PointerEvent } from 'react'
import { Check } from 'lucide-react'
import type { ProjectId } from '../data/projects'
import { asset } from '../lib/asset'

interface ProjectArtworkProps {
  id: ProjectId
  variant?: 'card' | 'modal'
}

export function ProjectArtwork({ id, variant = 'card' }: ProjectArtworkProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const isModal = variant === 'modal'

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (isModal || e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ rx: -py * 4, ry: px * 4.5 })
  }

  const handleLeave = () => {
    if (isModal) return
    setTilt({ rx: 0, ry: 0 })
  }

  const frameStyle = isModal
    ? undefined
    : {
        transform: `perspective(920px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
      }

  switch (id) {
    case 'orchestrator':
      return (
        <div
          className={`shot-stage shot-orchestrator ${isModal ? 'shot-modal' : ''}`}
          onPointerMove={handleMove}
          onPointerLeave={handleLeave}
        >
          <img
            src={asset('assets/bg-dither-hill.png')}
            alt=""
            aria-hidden="true"
            decoding="async"
            draggable={false}
            className="shot-backdrop-img"
          />
          <div className="shot-scrim-soft" aria-hidden="true" />
          <div
            className={`shot-frame shot-frame-orch ${isModal ? 'shot-frame-modal-orch' : ''}`}
            style={frameStyle}
          >
            <img
              src={asset('assets/orchestrator-home.webp')}
              alt="Orchestrator home screen"
              decoding="async"
              draggable={false}
              className="shot-img shot-img-orch"
            />
          </div>
        </div>
      )

    case 'falacy':
      return (
        <div
          className={`shot-stage shot-falacy ${isModal ? 'shot-modal' : ''}`}
          onPointerMove={handleMove}
          onPointerLeave={handleLeave}
        >
          <img
            src={asset('assets/bg-dither-clouds.webp')}
            alt=""
            aria-hidden="true"
            decoding="async"
            draggable={false}
            className="shot-backdrop-img"
          />
          <div
            className={`shot-frame shot-frame-falacy ${isModal ? 'shot-frame-modal-falacy' : ''}`}
            style={frameStyle}
          >
            <img
              src={asset('assets/falacy-app.webp')}
              alt="Falacy visual inspiration workspace"
              decoding="async"
              draggable={false}
              className="shot-img shot-img-falacy"
            />
          </div>
        </div>
      )

    case 'jira-lite':
      return (
        <div
          className={`shot-stage shot-jira ${isModal ? 'shot-modal' : ''}`}
          onPointerMove={handleMove}
          onPointerLeave={handleLeave}
        >
          <img
            src={asset('assets/bg-dither-cobalt.png')}
            alt=""
            aria-hidden="true"
            decoding="async"
            draggable={false}
            className="shot-backdrop-img"
          />
          <div className="shot-scrim-cobalt" aria-hidden="true" />
          <div
            className={`shot-frame shot-frame-terminal ${isModal ? 'shot-frame-modal-term' : ''}`}
            style={frameStyle}
          >
            <div className="term-body" aria-hidden="true">
              <div className="term-line">
                <span className="term-prompt">$</span>
                <span className="term-cmd">jira-lite status</span>
              </div>
              <div className="term-out term-ok">
                <Check size={11} strokeWidth={2.5} />
                <span>connected · 2.3 MB · 0.3 MB idle</span>
              </div>

              <div className="term-divider" />

              <div className="term-row">
                <span className="term-fn">search</span>
                <span className="term-arg">(&quot;assignee = me&quot;)</span>
              </div>
              <div className="term-meta">
                <span>20 tickets · 3,200 chars</span>
                <span className="term-dim">vs 45k raw</span>
              </div>

              <div className="term-row">
                <span className="term-fn">transition</span>
                <span className="term-arg">(&quot;PROJ-123&quot;, &quot;In Review&quot;)</span>
              </div>
              <div className="term-meta">
                <span className="term-accent">moved + commented</span>
              </div>

              <div className="term-row">
                <span className="term-fn">save_tool</span>
                <span className="term-arg">(&quot;set_due_date&quot;)</span>
              </div>
              <div className="term-meta">
                <span className="term-dim">saved to ~/.jira-lite/tools</span>
              </div>
            </div>
          </div>
        </div>
      )

    default:
      return null
  }
}
