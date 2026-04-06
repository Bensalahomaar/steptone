import React from 'react'
import { resolveProductColor } from '../config/productColors'

/**
 * Pastille couleur (mono ou bicolore) pour cartes, fiche produit, panier.
 */
export default function ColorSwatch({ token, sizeClass = 'w-3.5 h-3.5', borderClass = 'border border-neutral-300 dark:border-[#333]' }) {
  const r = resolveProductColor(token)

  if (r.kind === 'bicolor') {
    return (
      <span
        className={`inline-flex rounded-full overflow-hidden flex-shrink-0 ${sizeClass} ${borderClass}`}
        title={r.label}
        aria-label={r.label}
      >
        <span className="flex-1 min-w-[50%] h-full" style={{ background: r.leftHex }} />
        <span className="flex-1 min-w-[50%] h-full" style={{ background: r.rightHex }} />
      </span>
    )
  }

  return (
    <span
      className={`inline-block rounded-full flex-shrink-0 ${sizeClass} ${borderClass}`}
      style={{ background: r.hex }}
      title={r.label}
      aria-label={r.label}
    />
  )
}
