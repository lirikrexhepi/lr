import { useEffect, type MouseEvent, type PointerEvent } from 'react'
import {
  Glass,
  GlassProvider,
  GlassSegments,
  GlassSwitch,
  type GlassProps,
} from '@lirikrexhepi/liquid-glass/react'
import { asset } from '../lib/asset'

type Tone = NonNullable<GlassProps['tone']>

export type LensMode = 'regular' | 'clear' | 'soft'

const TONES: Record<LensMode, Tone> = {
  regular: {
    blur: 7,
    amount: -36,
    height: 16,
    black: 0.02,
    white: 1.24,
    chroma: 1.22,
    dispersion: 0.2,
    rim: 0.58,
    spec: 0.76,
    gloss: 0.24,
    fringe: 0.08,
    shadow: 0.24,
    shadowRadius: 24,
    shadowY: 10,
  },
  clear: {
    blur: 2.5,
    amount: -48,
    height: 18,
    black: 0.008,
    white: 0.62,
    chroma: 1.4,
    dispersion: 0.36,
    rim: 0.78,
    spec: 0.92,
    gloss: 0.34,
    fringe: 0.14,
    shadow: 0.26,
    shadowRadius: 26,
    shadowY: 10,
  },
  soft: {
    blur: 14,
    amount: -24,
    height: 14,
    black: 0.015,
    white: 1.38,
    chroma: 1.06,
    dispersion: 0.12,
    rim: 0.5,
    spec: 0.6,
    gloss: 0.16,
    fringe: 0.04,
    shadow: 0.2,
    shadowRadius: 22,
    shadowY: 8,
  },
}

const BACKDROP_COLOR: [number, number, number, number] = [0.22, 0.44, 0.64, 1]

export interface LiquidGlassCardProps {
  live?: boolean
  altPhoto: boolean
  onAltPhotoChange: (next: boolean) => void
  mode: LensMode
  onModeChange: (next: LensMode) => void
}

export function LiquidGlassCard({
  live = true,
  altPhoto,
  onAltPhotoChange,
  mode,
  onModeChange,
}: LiquidGlassCardProps) {
  const amalfiSrc = asset('assets/bg-dither-amalfi.png')
  const alpineSrc = asset('assets/bg-dither-alpine.png')
  const photo = altPhoto ? alpineSrc : amalfiSrc

  useEffect(() => {
    for (const src of [amalfiSrc, alpineSrc]) {
      const img = new Image()
      img.decoding = 'async'
      img.src = src
      img.decode().catch(() => {})
    }
  }, [amalfiSrc, alpineSrc])

  const stop = (e: MouseEvent | PointerEvent) => {
    e.stopPropagation()
  }

  const controls = (
    <div className="lg-card-overlay">
      <Glass
        surface={live ? 'lens' : 'frost'}
        radius={24}
        tone={TONES[mode]}
        data-mode={mode}
        data-interactive-stage="true"
        className="lg-card-dock"
        onPointerDown={stop}
        onClick={stop}
      >
        <div className="lg-card-dock-row">
          <button
            type="button"
            className="lg-card-dock-meta"
            onClick={() => onAltPhotoChange(!altPhoto)}
            aria-label="Toggle glass backdrop photo"
          >
            <span className="lg-card-dock-label">
              {altPhoto ? 'Alpine' : 'Amalfi'}
            </span>
            <span className="lg-card-dock-sub">WebGL2 refraction</span>
          </button>
          <GlassSwitch
            checked={altPhoto}
            onChange={onAltPhotoChange}
            width={60}
            height={28}
            aria-label="Swap glass backdrop photo"
            className="lg-card-switch"
          />
        </div>

        <GlassSegments
          active={mode}
          onPick={(value) => onModeChange(value as LensMode)}
          className="lg-card-segments"
          thumbClassName="lg-card-seg-thumb"
        >
          {(['regular', 'clear', 'soft'] as const).map((preset) => (
            <button
              key={preset}
              type="button"
              data-segment={preset}
              data-active={mode === preset}
              className="lg-card-seg"
              onClick={() => onModeChange(preset)}
            >
              {preset[0].toUpperCase() + preset.slice(1)}
            </button>
          ))}
        </GlassSegments>
      </Glass>
    </div>
  )

  if (!live) {
    return (
      <div className="lg-card-stage lg-card-stage-static" data-mode={mode}>
        <img
          src={amalfiSrc}
          alt=""
          aria-hidden="true"
          decoding="async"
          draggable={false}
          className="shot-backdrop-img lg-backdrop-layer"
          data-active={!altPhoto}
        />
        <img
          src={alpineSrc}
          alt=""
          aria-hidden="true"
          decoding="async"
          draggable={false}
          className="shot-backdrop-img lg-backdrop-layer"
          data-active={altPhoto}
        />
        {controls}
      </div>
    )
  }

  return (
    <div className="lg-card-stage lg-card-stage-live">
      <GlassProvider
        dark={false}
        backdrop={{ image: photo, color: BACKDROP_COLOR, strength: 0.98 }}
        tuning={{ light: 1 }}
      >
        {controls}
      </GlassProvider>
    </div>
  )
}
