/** Galerie produit : `images[]` ou repli sur `image` (anciens enregistrements). */

export function getProductGallery(product) {
  if (!product) return []
  if (Array.isArray(product.images) && product.images.length > 0) {
    return product.images.filter((u) => u != null && String(u).trim() !== '')
  }
  if (product.image != null && String(product.image).trim() !== '') {
    return [String(product.image)]
  }
  return []
}

export function getProductCoverUrl(product) {
  const g = getProductGallery(product)
  return g[0] || ''
}
