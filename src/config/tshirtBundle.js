/**
 * Lot dégressif T-shirts (panier) : 1→34, 2→60, 3→78, 4→100 DT (puis +22 DT / pièce au-delà).
 * Un produit est éligible si sa sous-catégorie est listée ci-dessous OU si son nom ressemble à un T-shirt.
 */

export const TSHIRT_BUNDLE_CATEGORY_SLUGS = new Set(['t-shirts', 'tshirt', 'tee-shirts'])

/** Détection par nom si tu n’as pas créé la sous-catégorie « T-shirts » */
const TSHIRT_NAME_REGEX = /t[\s.-]?shirt|tee-?shirt/i

export function isTshirtBundleItem(item) {
  if (!item) return false
  const sub = String(item.categorySlug || item.category || '').toLowerCase()
  if (TSHIRT_BUNDLE_CATEGORY_SLUGS.has(sub)) return true
  if (TSHIRT_NAME_REGEX.test(String(item.name || ''))) return true
  return false
}

export function tshirtBundleTotalForQty(qty) {
  const n = Math.max(0, Math.floor(Number(qty) || 0))
  if (n <= 0) return 0
  if (n === 1) return 34
  if (n === 2) return 60
  if (n === 3) return 78
  if (n === 4) return 100
  const extra = n - 4
  return 100 + extra * 22
}

export function cartLineKey(item) {
  return `${item.id}-${item.size}-${item.color}`
}

/**
 * @param {Array} cart lignes panier (product + size, color, qty, price…)
 * @returns {{ merchandiseTotal: number, tshirtQty: number, bundleTotal: number, otherSubtotal: number, lineDisplay: Map<string, number> }}
 */
export function computeTshirtBundlePricing(cart) {
  const lines = Array.isArray(cart) ? cart : []
  const tshirtLines = lines.filter(isTshirtBundleItem)
  const tshirtQty = tshirtLines.reduce((s, i) => s + (Number(i.qty) || 0), 0)
  const bundleTotal = tshirtBundleTotalForQty(tshirtQty)

  const otherSubtotal = lines
    .filter((i) => !isTshirtBundleItem(i))
    .reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 0), 0)

  const lineDisplay = new Map()
  if (tshirtQty > 0) {
    const perUnit = bundleTotal / tshirtQty
    for (const line of tshirtLines) {
      const q = Number(line.qty) || 0
      lineDisplay.set(cartLineKey(line), perUnit * q)
    }
  }

  return {
    merchandiseTotal: bundleTotal + otherSubtotal,
    tshirtQty,
    bundleTotal,
    otherSubtotal,
    lineDisplay,
  }
}
