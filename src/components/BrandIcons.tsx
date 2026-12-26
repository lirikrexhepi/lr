import type { BrandIconId } from '../data/projects'
import { asset } from '../lib/asset'

const LOGO_META: Record<
  BrandIconId,
  { src: string; alt: string; tileClass: string; imgClass?: string }
> = {
  'sharp-minds': {
    src: '/logos/sharp-minds.png',
    alt: 'Sharp Minds',
    tileClass: 'brand-light',
  },
  brigada: {
    src: '/logos/brigada.svg',
    alt: 'Brigada',
    tileClass: 'brand-cover',
    imgClass: 'brand-img-cover',
  },
  starlabs: {
    src: '/logos/starlabs.png',
    alt: 'StarLabs',
    tileClass: 'brand-light',
  },
  genpact: {
    src: '/logos/genpact.png',
    alt: 'Genpact',
    tileClass: 'brand-light',
  },
  junction: {
    src: '/logos/junction.png',
    alt: 'Junction',
    tileClass: 'brand-dark',
  },
  ict: {
    src: '/logos/ict-awards.png',
    alt: 'Albanian ICT Awards',
    tileClass: 'brand-light',
  },
  codefest: {
    src: '/logos/digital-school.png',
    alt: 'Shkolla Digjitale',
    tileClass: 'brand-light',
  },
  up: {
    src: '/logos/up.svg',
    alt: 'University of Prishtina',
    tileClass: 'brand-light',
  },
}

export function BrandIcon({ id }: { id: BrandIconId }) {
  const logo = LOGO_META[id]
  return (
    <span className={`brand-tile ${logo.tileClass}`} aria-hidden="true">
      <img
        src={asset(logo.src)}
        alt={logo.alt}
        loading="eager"
        decoding="async"
        className={`brand-img ${logo.imgClass ?? ''}`}
      />
    </span>
  )
}
