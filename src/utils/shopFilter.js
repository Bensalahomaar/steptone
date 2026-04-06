import { getAllSubSlugs, getFamilySlugs } from '../config/categoryTree'

/** Anciens liens /shop/claquettes ou /shop/chaussures (sous-cat unique) → page famille Chaussures. */
const LEGACY_TOP_LEVEL_TO_FAMILY = {
  claquettes: 'chaussures',
  chaussures: 'chaussures',
}

/**
 * Résout les segments d’URL boutique : /shop, /shop/chaussures, /shop/vetements/hoodies
 * ou ancien lien /shop/hoodies (un seul segment = sous-catégorie).
 */
export function resolveShopFilter(seg1, seg2, tree) {
  const families = getFamilySlugs(tree)
  const allSubs = getAllSubSlugs(tree)

  if (!seg1) return { type: 'all' }

  if (seg2) {
    return { type: 'both', family: seg1, sub: seg2 }
  }

  if (families.includes(seg1)) {
    return { type: 'family', family: seg1 }
  }

  if (allSubs.has(seg1)) {
    return { type: 'sub', sub: seg1 }
  }

  const legacyFam = LEGACY_TOP_LEVEL_TO_FAMILY[seg1]
  if (legacyFam && families.includes(legacyFam)) {
    return { type: 'family', family: legacyFam }
  }

  return { type: 'all' }
}

export function applyShopFilter(products, filter) {
  if (filter.type === 'all') return [...products]
  if (filter.type === 'family') {
    return products.filter((p) => (p.familySlug || '') === filter.family)
  }
  if (filter.type === 'sub') {
    const sub = filter.sub
    return products.filter((p) => (p.categorySlug || p.category) === sub)
  }
  if (filter.type === 'both') {
    return products.filter(
      (p) =>
        (p.familySlug || '') === filter.family &&
        (p.categorySlug || p.category) === filter.sub
    )
  }
  return [...products]
}
