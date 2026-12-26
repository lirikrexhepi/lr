import type { RefObject } from 'react'
import { Glass, GlassSegments } from '@lirikrexhepi/liquid-glass/react'
import { Folder, User } from 'lucide-react'

interface FloatingNavProps {
  aboutOpen: boolean
  aboutTriggerRef: RefObject<HTMLButtonElement | null>
  onSelectWork: () => void
  onSelectAbout: () => void
}

export function FloatingNav({
  aboutOpen,
  aboutTriggerRef,
  onSelectWork,
  onSelectAbout,
}: FloatingNavProps) {
  const active = aboutOpen ? 'about' : 'work'

  const handlePick = (value: string) => {
    if (value === 'about') onSelectAbout()
    else onSelectWork()
  }

  return (
    <header className="floating-nav-wrap">
      <Glass
        as="nav"
        aria-label="Primary"
        surface="frost"
        size="small"
        radius={999}
        className="floating-nav"
      >
        <GlassSegments
          active={active}
          onPick={handlePick}
          className="floating-nav-segments"
          thumbClassName="floating-nav-thumb"
        >
          <button
            type="button"
            data-segment="work"
            data-gel="soft"
            aria-label="Work"
            aria-pressed={!aboutOpen}
            className="nav-seg-btn"
            onClick={onSelectWork}
          >
            <Folder size={17} strokeWidth={2.1} fill="currentColor" />
          </button>
          <button
            ref={aboutTriggerRef}
            type="button"
            data-segment="about"
            data-gel="soft"
            aria-label="About"
            aria-pressed={aboutOpen}
            className="nav-seg-btn"
            onClick={onSelectAbout}
          >
            <User size={17} strokeWidth={2.1} fill="currentColor" />
          </button>
        </GlassSegments>
      </Glass>
    </header>
  )
}
