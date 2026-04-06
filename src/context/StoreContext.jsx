import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react'
import toast from 'react-hot-toast'
import {
  DEFAULT_HERO_SLIDES,
  HERO_STORAGE_KEY,
  DEFAULT_HOME_CATEGORIES,
  HOME_CATEGORIES_STORAGE_KEY,
  HOME_NOUVEAUTES_STORAGE_KEY,
  PRODUCTS_CATALOG_STORAGE_KEY,
  ORDERS_STORAGE_KEY,
} from '../config/site'
import {
  DEFAULT_CATEGORY_TREE,
  CATEGORY_TREE_STORAGE_KEY,
  findSubInTree,
  migrateShoeSubcategorySlug,
  isChaussuresFamilySub,
} from '../config/categoryTree'
import { idbCatalogGet, idbCatalogSet } from '../utils/productCatalogDb'
import { computeTshirtBundlePricing, cartLineKey } from '../config/tshirtBundle'

function loadCategoryTree() {
  try {
    const raw = localStorage.getItem(CATEGORY_TREE_STORAGE_KEY)
    if (!raw) return DEFAULT_CATEGORY_TREE
    const parsed = JSON.parse(raw)
    if (!parsed?.families?.length) return DEFAULT_CATEGORY_TREE
    return parsed
  } catch {
    return DEFAULT_CATEGORY_TREE
  }
}

/** Famille + sous-catégorie obligatoires ; migration depuis l’ancien champ `category`. */
function migrateProductCategory(p, tree = null) {
  const t = tree || (typeof window !== 'undefined' ? loadCategoryTree() : DEFAULT_CATEGORY_TREE)
  const rawSub = p.categorySlug || p.category
  const sub = migrateShoeSubcategorySlug(rawSub, p.gender, t)
  const cs = sub || 'claquettes-femme'
  /** Si la sous-cat existe dans l’arbre, la famille vient toujours de l’arbre (évite familySlug obsolète → invisible sur /famille/sous-cat). */
  const hit = findSubInTree(t, String(cs))
  let fam
  if (hit) {
    fam = hit.family.slug
  } else {
    fam = p.familySlug
    if (!fam && cs) {
      const s = String(cs)
      if (isChaussuresFamilySub(s)) fam = 'chaussures'
      else if (['hoodies', 'pulls', 't-shirts'].includes(s)) fam = 'vetements'
      else fam = 'chaussures'
    }
    if (!fam) fam = 'chaussures'
  }
  return { familySlug: fam, categorySlug: cs, category: cs }
}

function loadHeroSlides() {
  try {
    const raw = localStorage.getItem(HERO_STORAGE_KEY)
    if (!raw) return DEFAULT_HERO_SLIDES
    const parsed = JSON.parse(raw)
    // Tableau vide = choix utilisateur valide, ne pas réinjecter les visuels de démo.
    if (!Array.isArray(parsed)) return DEFAULT_HERO_SLIDES
    return parsed.map((s, i) => ({
      id: s.id || `h${i + 1}`,
      src: typeof s.src === 'string' ? s.src : DEFAULT_HERO_SLIDES[i]?.src,
      alt: typeof s.alt === 'string' ? s.alt : (DEFAULT_HERO_SLIDES[i]?.alt || ''),
    })).filter((s) => s.src)
  } catch {
    return DEFAULT_HERO_SLIDES
  }
}

function loadHomeCategories() {
  try {
    const raw = localStorage.getItem(HOME_CATEGORIES_STORAGE_KEY)
    if (!raw) return DEFAULT_HOME_CATEGORIES
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return DEFAULT_HOME_CATEGORIES
    return parsed.map((c, i) => ({
      id: c.id || `c${i + 1}`,
      name: String(c.name || ''),
      desc: String(c.desc || ''),
      path: String(c.path || '/shop'),
      image: String(c.image || ''),
      count: Number.isFinite(Number(c.count)) ? Number(c.count) : 0,
    })).filter((c) => c.name && c.image)
  } catch {
    return DEFAULT_HOME_CATEGORIES
  }
}

function loadNouveautesIds() {
  try {
    const raw = localStorage.getItem(HOME_NOUVEAUTES_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0)
  } catch {
    return []
  }
}

/** Catalogue boutique + admin : persistance localStorage */
function galleryFromProductPayload(p) {
  if (Array.isArray(p.images) && p.images.length > 0) {
    return p.images.map(String).filter(Boolean)
  }
  return p.image != null && String(p.image).trim() !== '' ? [String(p.image)] : []
}

function normalizeProductFromSeed(p) {
  const cat = migrateProductCategory(p)
  const gallery = galleryFromProductPayload(p)
  return {
    ...p,
    ...cat,
    images: gallery.length ? gallery : p.image ? [String(p.image)] : [],
    image: gallery[0] || p.image || '',
    deliveryFee: typeof p.deliveryFee === 'number' ? p.deliveryFee : 7,
    compositionCare: typeof p.compositionCare === 'string' ? p.compositionCare : '',
    deliveryReturns: typeof p.deliveryReturns === 'string' ? p.deliveryReturns : '',
  }
}

function mapStoredProductToState(p, i) {
  const gallery = galleryFromProductPayload(p)
  const cover = gallery[0] || (p.image != null ? String(p.image) : '')
  const cat = migrateProductCategory(p)
  return {
    ...p,
    ...cat,
    id: typeof p.id === 'number' && !Number.isNaN(p.id) ? p.id : Number(p.id) || i + 1,
    price: Number(p.price) || 0,
    stock: Number(p.stock) || 0,
    deliveryFee: Number(p.deliveryFee) >= 0 ? Number(p.deliveryFee) : 7,
    oldPrice: p.oldPrice != null ? Number(p.oldPrice) : null,
    isNew: Boolean(p.isNew),
    isSale: Boolean(p.isSale),
    sizes: Array.isArray(p.sizes) ? p.sizes : [],
    colors: Array.isArray(p.colors) ? p.colors : [],
    images: gallery.length ? gallery : cover ? [cover] : [],
    image: cover,
    compositionCare: typeof p.compositionCare === 'string' ? p.compositionCare : '',
    deliveryReturns: typeof p.deliveryReturns === 'string' ? p.deliveryReturns : '',
  }
}

/** Premier rendu : localStorage uniquement (léger). IndexedDB est fusionné juste après au montage. */
function loadProductsCatalogSyncLocalOnly(seedList) {
  const fallback = seedList.map(normalizeProductFromSeed)
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(PRODUCTS_CATALOG_STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return fallback
    return parsed.map(mapStoredProductToState)
  } catch {
    return fallback
  }
}

const StoreContext = createContext()

export const products = [
  // Claquettes Femme
  { id: 1, name: 'Claquette Velvet Gold', category: 'claquettes-femme', gender: 'femme', price: 89, oldPrice: 120, image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=500&q=80', isNew: true, isSale: true, sizes: [36,37,38,39,40,41], colors: ['#1a1a1a','#c8860f','#fff'], description: 'Claquette en cuir végan avec semelle rembourrée. Élégance et confort au quotidien.', stock: 15 },
  { id: 2, name: 'Slide Premium Noir', category: 'claquettes-femme', gender: 'femme', price: 75, oldPrice: null, image: 'https://images.unsplash.com/photo-1603808033192-082d6919d3e1?w=500&q=80', isNew: false, isSale: false, sizes: [36,37,38,39,40], colors: ['#1a1a1a','#8B4513'], description: 'Slide minimaliste en cuir pleine fleur, doublure confort.', stock: 22 },
  // Claquettes Homme
  { id: 3, name: 'Claquette Sport Elite', category: 'claquettes-homme', gender: 'homme', price: 65, oldPrice: 85, image: 'https://images.unsplash.com/photo-1556906781-9a412961d28e?w=500&q=80', isNew: false, isSale: true, sizes: [40,41,42,43,44,45,46], colors: ['#1a1a1a','#2d4a7a','#fff'], description: 'Claquette sport avec bande logo emblématique et semelle antidérapante.', stock: 30 },
  { id: 4, name: 'Slide Cuir Tressé', category: 'claquettes-homme', gender: 'homme', price: 95, oldPrice: null, image: 'https://images.unsplash.com/photo-1603808033192-082d6919d3e1?w=500&q=80', isNew: true, isSale: false, sizes: [41,42,43,44,45], colors: ['#8B4513','#1a1a1a'], description: 'Slide artisanal en cuir tressé, finition dorée. Allure luxe.', stock: 10 },
  // Chaussures Femme
  { id: 5, name: 'Escarpins Signature', category: 'chaussures-femme', gender: 'femme', price: 189, oldPrice: 250, image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=500&q=80', isNew: true, isSale: true, sizes: [35,36,37,38,39,40,41], colors: ['#1a1a1a','#c8860f','#8B0000'], description: 'Escarpins taille aiguille en cuir nappa. La quintessence du luxe.', stock: 8 },
  { id: 6, name: 'Sneaker Luxe Blanc', category: 'chaussures-femme', gender: 'femme', price: 145, oldPrice: null, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80', isNew: false, isSale: false, sizes: [35,36,37,38,39,40,41], colors: ['#fff','#f5f5dc','#c8c8c8'], description: 'Sneaker haut de gamme en cuir blanc, semelle plateforme légère.', stock: 20 },
  { id: 7, name: 'Loafer Velours Rose', category: 'chaussures-femme', gender: 'femme', price: 135, oldPrice: 165, image: 'https://images.unsplash.com/photo-1518894781321-630e638d0742?w=500&q=80', isNew: false, isSale: true, sizes: [36,37,38,39,40], colors: ['#c8a0a0','#1a1a1a','#c8860f'], description: 'Loafer en velours avec mors doré. Élégance décontractée.', stock: 12 },
  // Chaussures Homme
  { id: 8, name: 'Oxford Classic Noir', category: 'chaussures-homme', gender: 'homme', price: 220, oldPrice: null, image: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=500&q=80', isNew: true, isSale: false, sizes: [40,41,42,43,44,45,46], colors: ['#1a1a1a','#8B4513'], description: 'Derby en cuir de veau lisse, couture blake pour légèreté maximale.', stock: 15 },
  { id: 9, name: 'Chelsea Boot Premium', category: 'chaussures-homme', gender: 'homme', price: 195, oldPrice: 240, image: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=500&q=80', isNew: false, isSale: true, sizes: [41,42,43,44,45], colors: ['#1a1a1a','#4a3728'], description: 'Chelsea boot en cuir brossé avec élastiques renforcés. Style urbain premium.', stock: 18 },
  { id: 10, name: 'Sneaker Runner Gold', category: 'chaussures-homme', gender: 'homme', price: 160, oldPrice: null, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80', isNew: true, isSale: false, sizes: [40,41,42,43,44,45,46], colors: ['#1a1a1a','#c8860f','#fff'], description: 'Sneaker running haut de gamme avec empiècements cuir et accents dorés.', stock: 25 },
  // Hoodies Femme
  { id: 11, name: 'Hoodie Velours Femme', category: 'hoodies', gender: 'femme', price: 120, oldPrice: 150, image: 'https://images.unsplash.com/photo-1556821840-3a63f15732d2?w=500&q=80', isNew: true, isSale: true, sizes: ['XS','S','M','L','XL'], colors: ['#2d4a7a','#1a1a1a','#8B4513','#c8a0a0'], description: 'Hoodie oversize en velours doux. Logo brodé ton sur ton. Confort absolu.', stock: 35 },
  { id: 12, name: 'Zip Hoodie Satin Trim', category: 'hoodies', gender: 'femme', price: 135, oldPrice: null, image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&q=80', isNew: false, isSale: false, sizes: ['XS','S','M','L','XL'], colors: ['#1a1a1a','#fff','#c8860f'], description: 'Hoodie zippé avec finitions satin et logo StepTone en or.', stock: 28 },
  // Hoodies Homme
  { id: 13, name: 'Hoodie Heavy Cotton', category: 'hoodies', gender: 'homme', price: 110, oldPrice: 140, image: 'https://images.unsplash.com/photo-1556821840-3a63f15732d2?w=500&q=80', isNew: false, isSale: true, sizes: ['S','M','L','XL','XXL'], colors: ['#1a1a1a','#2d4a7a','#3d3d3d','#fff'], description: 'Hoodie 420gsm premium. Coton épais et broderie chest logo signature.', stock: 40 },
  { id: 14, name: 'Tech Hoodie Noir', category: 'hoodies', gender: 'homme', price: 145, oldPrice: null, image: 'https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?w=500&q=80', isNew: true, isSale: false, sizes: ['S','M','L','XL','XXL'], colors: ['#1a1a1a','#c8860f'], description: 'Hoodie technique avec tissu stretch et détails réfléchissants. Sport & style.', stock: 22 },
  // Pulls Femme
  { id: 15, name: 'Pull Cachemire Femme', category: 'pulls', gender: 'femme', price: 180, oldPrice: 220, image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=500&q=80', isNew: true, isSale: true, sizes: ['XS','S','M','L','XL'], colors: ['#c8a0a0','#1a1a1a','#c8860f','#fff'], description: 'Pull 100% cachemire grade A. Douceur et chaleur incomparables.', stock: 18 },
  { id: 16, name: 'Turtleneck Silk Blend', category: 'pulls', gender: 'femme', price: 155, oldPrice: null, image: 'https://images.unsplash.com/photo-1551489186-cf8726f514f8?w=500&q=80', isNew: false, isSale: false, sizes: ['XS','S','M','L'], colors: ['#1a1a1a','#2d4a7a','#fff'], description: 'Col roulé en mélange soie. Tombé parfait, textures luxueuses.', stock: 20 },
  // Pulls Homme
  { id: 17, name: 'Pull Laine Mérinos', category: 'pulls', gender: 'homme', price: 165, oldPrice: 200, image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=500&q=80', isNew: false, isSale: true, sizes: ['S','M','L','XL','XXL'], colors: ['#3d3d3d','#1a1a1a','#2d4a7a','#4a3728'], description: 'Pull en laine mérinos extra-fine. Régulation thermique naturelle.', stock: 30 },
  { id: 18, name: 'Crewneck Signature Gold', category: 'pulls', gender: 'homme', price: 130, oldPrice: null, image: 'https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?w=500&q=80', isNew: true, isSale: false, sizes: ['S','M','L','XL','XXL'], colors: ['#1a1a1a','#c8860f','#3d3d3d'], description: 'Crewneck épais avec broderie signature dorée sur la poitrine.', stock: 25 },
]

const seedOrders = [
  { id: '#ST-1042', customer: 'Amira Ben Salem', email: 'amira@email.com', items: 3, total: 389, status: 'livré', date: '2026-04-02', products: ['Escarpins Signature', 'Pull Cachemire', 'Hoodie Velours'] },
  { id: '#ST-1041', customer: 'Khalil Trabelsi', email: 'khalil@email.com', items: 2, total: 220, status: 'en_cours', date: '2026-04-03', products: ['Oxford Classic', 'Pull Laine Mérinos'] },
  { id: '#ST-1040', customer: 'Nour Mansouri', email: 'nour@email.com', items: 1, total: 145, status: 'expédié', date: '2026-04-01', products: ['Tech Hoodie Noir'] },
  { id: '#ST-1039', customer: 'Youssef Gharbi', email: 'youssef@email.com', items: 4, total: 540, status: 'livré', date: '2026-03-30', products: ['Chelsea Boot', 'Hoodie Heavy', 'Pull Mérinos', 'Slide Cuir'] },
  { id: '#ST-1038', customer: 'Salma Bouaziz', email: 'salma@email.com', items: 2, total: 265, status: 'annulé', date: '2026-03-29', products: ['Sneaker Luxe Blanc', 'Loafer Velours'] },
  { id: '#ST-1037', customer: 'Amine Hamdi', email: 'amine@email.com', items: 1, total: 160, status: 'en_cours', date: '2026-04-04', products: ['Sneaker Runner Gold'] },
]

function normalizeLineItem(li) {
  const unit = Number(li.unitPrice)
  const qty = Number(li.qty) || 0
  const lineTotal = Number(li.lineTotal) >= 0 ? Number(li.lineTotal) : unit * qty
  return {
    name: String(li.name ?? ''),
    qty,
    unitPrice: Number.isFinite(unit) ? unit : 0,
    lineTotal: Number.isFinite(lineTotal) ? lineTotal : 0,
    size: li.size != null && li.size !== '' ? String(li.size) : '',
    color: li.color != null && li.color !== '' ? String(li.color) : '',
  }
}

function normalizeOrder(o, i) {
  const status = ['livré', 'en_cours', 'expédié', 'annulé'].includes(o.status) ? o.status : 'en_cours'
  const lineItems = Array.isArray(o.lineItems) ? o.lineItems.map(normalizeLineItem) : []
  const subtotal = o.subtotal != null ? Number(o.subtotal) : null
  const shipping = o.shipping != null ? Number(o.shipping) : null
  return {
    id: String(o.id || `#ST-${Date.now()}-${i}`),
    customer: String(o.customer ?? ''),
    email: String(o.email ?? ''),
    phone: String(o.phone ?? ''),
    address: String(o.address ?? ''),
    city: String(o.city ?? ''),
    governorate: String(o.governorate ?? ''),
    items: Number(o.items) || 0,
    total: Number(o.total) || 0,
    subtotal: subtotal != null && !Number.isNaN(subtotal) ? subtotal : null,
    shipping: shipping != null && !Number.isNaN(shipping) ? shipping : null,
    status,
    date: typeof o.date === 'string' ? o.date.slice(0, 10) : new Date().toISOString().slice(0, 10),
    products: Array.isArray(o.products) ? o.products.map(String) : [],
    lineItems,
  }
}

function loadOrders() {
  if (typeof window === 'undefined') return seedOrders.map((o, i) => normalizeOrder(o, i))
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY)
    if (!raw) return seedOrders.map((o, i) => normalizeOrder(o, i))
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) return seedOrders.map((o, i) => normalizeOrder(o, i))
    return parsed.map((o, i) => normalizeOrder(o, i))
  } catch {
    return seedOrders.map((o, i) => normalizeOrder(o, i))
  }
}

/** Données initiales (démo) — l’état réel des commandes est dans le StoreProvider + localStorage */
export const orders = seedOrders

/** Forfait livraison pour toute la commande : le montant le plus élevé parmi les lignes du panier */
export function shippingFeeForCartItems(items) {
  if (!items?.length) return 0
  const fees = items.map((i) => (Number(i.deliveryFee) >= 0 ? Number(i.deliveryFee) : 0))
  return Math.max(0, ...fees)
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [allProducts, setAllProducts] = useState(() => loadProductsCatalogSyncLocalOnly(products))
  const [catalogHydrated, setCatalogHydrated] = useState(false)
  const [categoryTree, setCategoryTreeState] = useState(() => loadCategoryTree())

  const setCategoryTree = useCallback((tree) => {
    const next = tree?.families?.length ? tree : DEFAULT_CATEGORY_TREE
    setCategoryTreeState(next)
    try {
      localStorage.setItem(CATEGORY_TREE_STORAGE_KEY, JSON.stringify(next))
    } catch {
      /* ignore */
    }
  }, [])

  const resetCategoryTree = useCallback(() => {
    setCategoryTree(DEFAULT_CATEGORY_TREE)
  }, [setCategoryTree])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const fromIdb = await idbCatalogGet()
        if (cancelled) return
        if (fromIdb !== undefined && Array.isArray(fromIdb)) {
          setAllProducts(fromIdb.map(mapStoredProductToState))
        } else {
          setAllProducts((cur) => {
            idbCatalogSet(cur).catch(() => {})
            return cur
          })
        }
      } catch {
        /* IndexedDB indisponible : garder le state sync (LS / seed) */
      } finally {
        if (!cancelled) setCatalogHydrated(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  /** Après hydratation ou changement d’arborescence : réaligner famille/sous-catégorie (surtout sous-catés ajoutées en admin). */
  useEffect(() => {
    if (!catalogHydrated) return
    setAllProducts((prev) =>
      prev.map((p) => ({ ...p, ...migrateProductCategory(p, categoryTree) }))
    )
  }, [categoryTree, catalogHydrated])

  useEffect(() => {
    if (!catalogHydrated) return
    let cancelled = false
    ;(async () => {
      try {
        await idbCatalogSet(allProducts)
        if (cancelled) return
        try {
          localStorage.setItem(PRODUCTS_CATALOG_STORAGE_KEY, JSON.stringify(allProducts))
        } catch {
          /* quota LS fréquent avec images base64 — IDB reste la source de vérité */
        }
      } catch {
        if (!cancelled) {
          toast.error(
            'Impossible d’enregistrer le catalogue (IndexedDB). Vérifiez l’espace disque ou les permissions du site.',
            { duration: 6000 }
          )
          try {
            localStorage.setItem(PRODUCTS_CATALOG_STORAGE_KEY, JSON.stringify(allProducts))
          } catch {
            toast.error(
              'Sauvegarde impossible : images trop volumineuses. Réduisez la taille ou le nombre de photos par produit.',
              { duration: 8000 }
            )
          }
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [allProducts, catalogHydrated])

  const addToCart = (product, size, color) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id && item.size === size && item.color === color)
      if (existing) {
        return prev.map(item =>
          item.id === product.id && item.size === size && item.color === color
            ? { ...item, qty: item.qty + 1 }
            : item
        )
      }
      return [...prev, { ...product, size, color, qty: 1 }]
    })
    setCartOpen(true)
  }

  const removeFromCart = (id, size, color) => {
    setCart(prev => prev.filter(item => !(item.id === id && item.size === size && item.color === color)))
  }

  const updateQty = (id, size, color, qty) => {
    if (qty < 1) return removeFromCart(id, size, color)
    setCart(prev => prev.map(item =>
      item.id === id && item.size === size && item.color === color
        ? { ...item, qty }
        : item
    ))
  }

  const toggleWishlist = (id) => {
    setWishlist(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const cartPricing = useMemo(() => computeTshirtBundlePricing(cart), [cart])
  const cartTotal = cartPricing.merchandiseTotal
  /** Un seul forfait livraison par commande : le plus élevé parmi les articles */
  const cartShippingTotal = shippingFeeForCartItems(cart)
  const cartGrandTotal = cartTotal + cartShippingTotal
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)

  const getCartLineSubtotal = useCallback(
    (item) => {
      const k = cartLineKey(item)
      if (cartPricing.lineDisplay.has(k)) return cartPricing.lineDisplay.get(k)
      return (Number(item.price) || 0) * (Number(item.qty) || 0)
    },
    [cartPricing]
  )

  const addProduct = (product) => {
    const gallery = galleryFromProductPayload(product)
    const cover = gallery[0] || ''
    const cat = migrateProductCategory(product, categoryTree)
    setAllProducts((prev) => [
      ...prev,
      {
        ...product,
        ...cat,
        id: Date.now(),
        images: gallery.length ? gallery : cover ? [cover] : [],
        image: cover,
        deliveryFee: Number(product.deliveryFee) >= 0 ? Number(product.deliveryFee) : 0,
      },
    ])
  }

  const deleteProduct = (id) => {
    setAllProducts((prev) => prev.filter((p) => String(p.id) !== String(id)))
  }

  const updateProduct = (id, updates) => {
    const rest = { ...updates }
    delete rest.id
    setAllProducts((prev) => {
      const hit = prev.some((p) => String(p.id) === String(id))
      if (!hit) {
        toast.error('Impossible de modifier : produit introuvable. Réessayez ou actualisez la page.')
        return prev
      }
      return prev.map((p) => {
        if (String(p.id) !== String(id)) return p
        const merged = { ...p, ...rest, id: p.id }
        return { ...merged, ...migrateProductCategory(merged, categoryTree) }
      })
    })
  }

  const [orders, setOrders] = useState(() => loadOrders())

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders))
    } catch {
      /* quota ou navigation privée */
    }
  }, [orders])

  const [heroSlides, setHeroSlidesState] = useState(loadHeroSlides)

  const setHeroSlides = useCallback((slides) => {
    const next = Array.isArray(slides) ? slides : DEFAULT_HERO_SLIDES
    setHeroSlidesState(next)
    try {
      localStorage.setItem(HERO_STORAGE_KEY, JSON.stringify(next))
    } catch {
      toast.error(
        'Impossible d’enregistrer le carrousel (souvent : images trop lourdes pour le navigateur). Réduisez la taille ou le nombre d’images.',
        { duration: 6000 }
      )
    }
  }, [])

  const resetHeroSlides = useCallback(() => {
    setHeroSlides(DEFAULT_HERO_SLIDES)
  }, [setHeroSlides])

  const [homeCategories, setHomeCategoriesState] = useState(loadHomeCategories)

  const setHomeCategories = useCallback((cats) => {
    const next = Array.isArray(cats) ? cats : DEFAULT_HOME_CATEGORIES
    setHomeCategoriesState(next)
    try {
      localStorage.setItem(HOME_CATEGORIES_STORAGE_KEY, JSON.stringify(next))
    } catch {
      toast.error(
        'Impossible d’enregistrer les collections (quota navigateur). Utilisez des images plus légères ou moins de cartes.',
        { duration: 6000 }
      )
    }
  }, [])

  const resetHomeCategories = useCallback(() => {
    setHomeCategories(DEFAULT_HOME_CATEGORIES)
  }, [setHomeCategories])

  const [nouveautesProductIds, setNouveautesProductIdsState] = useState(loadNouveautesIds)

  const setNouveautesProductIds = useCallback((ids) => {
    const next = Array.isArray(ids) ? ids.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0) : []
    setNouveautesProductIdsState(next)
    try {
      localStorage.setItem(HOME_NOUVEAUTES_STORAGE_KEY, JSON.stringify(next))
    } catch { /* ignore */ }
  }, [])

  const resetNouveautesProductIds = useCallback(() => {
    setNouveautesProductIds([])
  }, [setNouveautesProductIds])

  /** Catalogue vide + plus aucune commande (navigateur). Panier / favoris / nouveautés réinitialisés. */
  const clearProductsCatalogAndOrders = useCallback(() => {
    setAllProducts([])
    setOrders([])
    setCart([])
    setWishlist([])
    setNouveautesProductIds([])
    idbCatalogSet([]).catch(() => {})
    try {
      localStorage.setItem(PRODUCTS_CATALOG_STORAGE_KEY, JSON.stringify([]))
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([]))
      localStorage.setItem(HOME_NOUVEAUTES_STORAGE_KEY, JSON.stringify([]))
    } catch {
      /* quota — l’état React reste vide ; les effets réessaieront */
    }
  }, [setNouveautesProductIds])

  const placeOrder = (customer, cartItems) => {
    if (!cartItems.length) return false
    const pricing = computeTshirtBundlePricing(cartItems)
    const itemsSubtotal = pricing.merchandiseTotal
    const shipping = shippingFeeForCartItems(cartItems)
    const total = itemsSubtotal + shipping
    const itemCount = cartItems.reduce((s, i) => s + i.qty, 0)
    const lineItems = cartItems.map((i) => {
      const q = Number(i.qty) || 0
      const k = cartLineKey(i)
      const lineTotal = pricing.lineDisplay.has(k)
        ? pricing.lineDisplay.get(k)
        : (Number(i.price) || 0) * q
      const unitPrice = q > 0 ? lineTotal / q : 0
      return {
        name: i.name,
        qty: q,
        unitPrice,
        lineTotal,
        size: i.size != null && i.size !== '' ? String(i.size) : '',
        color: i.color != null && i.color !== '' ? String(i.color) : '',
      }
    })
    const newOrder = {
      id: `#ST-${Date.now()}`,
      customer: `${customer.prenom.trim()} ${customer.nom.trim()}`,
      email: customer.email?.trim() || '',
      phone: customer.phone.trim(),
      address: customer.address.trim(),
      city: customer.city.trim(),
      governorate: customer.governorate,
      items: itemCount,
      subtotal: itemsSubtotal,
      shipping,
      total,
      status: 'en_cours',
      date: new Date().toISOString().slice(0, 10),
      products: cartItems.map((i) => `${i.name} ×${i.qty}`),
      lineItems,
    }
    setOrders((prev) => [newOrder, ...prev])
    setCart([])
    return true
  }

  const updateOrderStatus = (orderId, status) => {
    setOrders((prev) => prev.map((o) => (String(o.id) === String(orderId) ? { ...o, status } : o)))
  }

  const deleteOrder = useCallback((orderId) => {
    setOrders((prev) => prev.filter((o) => String(o.id) !== String(orderId)))
  }, [])

  return (
    <StoreContext.Provider value={{
      cart, cartOpen, setCartOpen, addToCart, removeFromCart, updateQty,
      cartTotal, cartShippingTotal, cartGrandTotal, cartCount, wishlist, toggleWishlist,
      getCartLineSubtotal, cartTshirtQty: cartPricing.tshirtQty,
      allProducts, addProduct, deleteProduct, updateProduct,
      orders, placeOrder, updateOrderStatus, deleteOrder, clearProductsCatalogAndOrders,
      heroSlides, setHeroSlides, resetHeroSlides,
      homeCategories, setHomeCategories, resetHomeCategories,
      nouveautesProductIds, setNouveautesProductIds, resetNouveautesProductIds,
      categoryTree, setCategoryTree, resetCategoryTree,
    }}>
      {children}
    </StoreContext.Provider>
  )
}

export const useStore = () => useContext(StoreContext)
