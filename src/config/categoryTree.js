/** Arborescence boutique : familles (navbar) → sous-catégories (produits). Persistée via StoreContext + localStorage. */

export const CATEGORY_TREE_STORAGE_KEY = 'steptone-category-tree'

/**
 * Slugs chaussures : homme / femme séparés (navigation & produits).
 * Si l’arbre contient une vraie sous-catégorie nommée exactement `claquettes` ou `chaussures`, on ne la remappe pas
 * (sinon « claquettes » ortho / custom devenait claquettes-femme|homme).
 */
export function migrateShoeSubcategorySlug(rawSub, gender, tree = null) {
  const s = String(rawSub || '').trim()
  if (!s) return 'claquettes-femme'
  if (/^(claquettes|chaussures)-(femme|homme)$/.test(s)) return s
  const g = String(gender || 'femme').toLowerCase()
  if ((s === 'claquettes' || s === 'chaussures') && tree) {
    const hit = findSubInTree(tree, s)
    if (hit) return s
  }
  if (s === 'claquettes') return g === 'homme' ? 'claquettes-homme' : 'claquettes-femme'
  if (s === 'chaussures') return g === 'homme' ? 'chaussures-homme' : 'chaussures-femme'
  return s
}

/** Sous-catégorie rattachée à la famille Chaussures (y compris anciens slugs). */
export function isChaussuresFamilySub(slug) {
  const s = String(slug || '')
  return (
    /^(claquettes|chaussures)(-femme|-homme)$/.test(s) || s === 'claquettes' || s === 'chaussures'
  )
}

/** Structure par défaut : Chaussures (HF séparés) / Vêtements. */
export const DEFAULT_CATEGORY_TREE = {
  families: [
    {
      slug: 'chaussures',
      label: 'Chaussures',
      subs: [
        { slug: 'claquettes-femme', label: 'Claquettes femme' },
        { slug: 'chaussures-femme', label: 'Chaussures femme' },
        { slug: 'claquettes-homme', label: 'Claquettes homme' },
        { slug: 'chaussures-homme', label: 'Chaussures homme' },
      ],
    },
    {
      slug: 'vetements',
      label: 'Vêtements',
      subs: [
        { slug: 'hoodies', label: 'Hoodies' },
        { slug: 'pulls', label: 'Pulls' },
        { slug: 't-shirts', label: 'T-shirts' },
      ],
    },
  ],
}

export function getAllSubSlugs(tree) {
  const set = new Set()
  for (const fam of tree?.families || []) {
    for (const s of fam.subs || []) set.add(s.slug)
  }
  return set
}

export function getFamilySlugs(tree) {
  return (tree?.families || []).map((f) => f.slug)
}

export function findFamilyBySlug(tree, slug) {
  return (tree?.families || []).find((f) => f.slug === slug) || null
}

export function findSubInTree(tree, subSlug) {
  for (const fam of tree?.families || []) {
    const sub = (fam.subs || []).find((s) => s.slug === subSlug)
    if (sub) return { family: fam, sub }
  }
  return null
}

export function subLabel(tree, subSlug) {
  const hit = findSubInTree(tree, subSlug)
  return hit?.sub?.label || subSlug
}

export function familyLabel(tree, familySlug) {
  return findFamilyBySlug(tree, familySlug)?.label || familySlug
}
