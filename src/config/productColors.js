/**
 * Couleurs produit : clés stables (stockage) + libellé FR + teinte pour pastille.
 * Variante bicolore stockée : "bi:cleGauche|cleDroite" (ex. bi:noir|blanc).
 * Ancien format hex (#rrggbb) toujours accepté.
 */

export const PRODUCT_COLOR_OPTIONS = [
  { key: 'noir', label: 'Noir', hex: '#1a1a1a' },
  { key: 'blanc', label: 'Blanc', hex: '#ffffff' },
  { key: 'blanc_casse', label: 'Blanc cassé', hex: '#f5f5f0' },
  { key: 'gris', label: 'Gris', hex: '#6b7280' },
  { key: 'gris_clair', label: 'Gris clair', hex: '#d1d5db' },
  { key: 'argent', label: 'Argenté', hex: '#c0c0c0' },
  { key: 'or', label: 'Or', hex: '#c8860f' },
  { key: 'marron', label: 'Marron', hex: '#5c4033' },
  { key: 'whisky', label: 'Whisky', hex: '#a67c52' },
  { key: 'camel', label: 'Camel', hex: '#c19a6b' },
  { key: 'beige', label: 'Beige', hex: '#d4c4a8' },
  { key: 'cognac', label: 'Cognac', hex: '#8b4513' },
  { key: 'bordeaux', label: 'Bordeaux', hex: '#722f37' },
  { key: 'bleu', label: 'Bleu', hex: '#2563eb' },
  { key: 'bleu_marine', label: 'Bleu marine', hex: '#1e3a5f' },
  { key: 'bleu_roi', label: 'Bleu roi', hex: '#4169e1' },
  { key: 'kaki', label: 'Kaki', hex: '#6b7c59' },
  { key: 'vert', label: 'Vert', hex: '#15803d' },
  { key: 'vert_armee', label: 'Vert armée', hex: '#3d4f3d' },
  { key: 'rose', label: 'Rose', hex: '#e8a0b1' },
  { key: 'rose_poudre', label: 'Rose poudré', hex: '#dcb8c0' },
  { key: 'violet', label: 'Violet', hex: '#7c3aed' },
  { key: 'rouge', label: 'Rouge', hex: '#b91c1c' },
  { key: 'orange', label: 'Orange', hex: '#ea580c' },
  { key: 'jaune', label: 'Jaune', hex: '#eab308' },
]

export const PRODUCT_COLOR_BY_KEY = Object.fromEntries(
  PRODUCT_COLOR_OPTIONS.map((o) => [o.key, o])
)

const HEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/

function expandShortHex(c) {
  if (!c || c[0] !== '#') return c
  if (c.length === 7) return c.toLowerCase()
  if (c.length === 4) return `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}`.toLowerCase()
  return c
}

/**
 * @param {string} token — clé nommée, bi:cle|cle, ou #hex
 * @returns {{ kind: 'solid'|'bicolor', hex?: string, leftHex?: string, rightHex?: string, label: string }}
 */
export function resolveProductColor(token) {
  if (token == null || token === '') {
    return { kind: 'solid', hex: '#d4d4d4', label: '—' }
  }
  const s = String(token).trim()

  if (s.startsWith('bi:')) {
    const rest = s.slice(3)
    const pipe = rest.indexOf('|')
    if (pipe === -1) {
      return { kind: 'solid', hex: '#a3a3a3', label: rest || 'Bicolore' }
    }
    const ka = rest.slice(0, pipe).trim()
    const kb = rest.slice(pipe + 1).trim()
    const A = PRODUCT_COLOR_BY_KEY[ka] || { label: ka, hex: '#888888' }
    const B = PRODUCT_COLOR_BY_KEY[kb] || { label: kb, hex: '#888888' }
    return {
      kind: 'bicolor',
      leftHex: A.hex,
      rightHex: B.hex,
      label: `${A.label} / ${B.label}`,
    }
  }

  if (HEX.test(s)) {
    const hex = expandShortHex(s)
    return { kind: 'solid', hex, label: hex }
  }

  const named = PRODUCT_COLOR_BY_KEY[s]
  if (named) {
    return { kind: 'solid', hex: named.hex, label: named.label }
  }

  return { kind: 'solid', hex: '#a3a3a3', label: s }
}

export function isLegacyHexColor(s) {
  return typeof s === 'string' && HEX.test(s.trim())
}
