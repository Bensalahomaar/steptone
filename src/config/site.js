/** Coordonnées et liens StepTone (réutilisés sur la boutique) */
export const SITE = {
  facebookUrl: 'https://www.facebook.com/profile.php?id=61577373886355',
  phoneDisplay: '44849792',
  phoneTel: '+21644849792',
  city: 'Monastir, Tunisie',
  /** Texte de la barre d’annonce (haut de page) */
  announcementText: '✨ Découvrez notre collection — pièces exclusives & nouveautés ✨',
}

/** Images hero par défaut — pulls en premier, puis visuels boutique */
export const DEFAULT_HERO_SLIDES = [
  { id: 'h1', src: '/hero/hero-pull-1.png', alt: 'Pulls & pièces luxe StepTone' },
  { id: 'h2', src: '/hero/hero-2.png', alt: 'Nouvelle collection' },
  { id: 'h3', src: '/hero/hero-3.png', alt: 'Claquettes & chaussures' },
  { id: 'h4', src: '/hero/hero-4.png', alt: 'Claquettes & chaussures' },
  { id: 'h5', src: '/hero/hero-5.png', alt: 'Claquettes & chaussures' },
]

export const HERO_STORAGE_KEY = 'steptone-hero-slides'

/** Blocs « Nos collections » sur l’accueil (image + lien + texte) */
export const DEFAULT_HOME_CATEGORIES = [
  { id: 'c1', name: 'Claquettes', desc: 'Femme & Homme', path: '/shop/chaussures', image: 'https://images.unsplash.com/photo-1603808033192-082d6919d3e1?w=800&q=80', count: 4 },
  { id: 'c2', name: 'Chaussures', desc: 'Femme & Homme', path: '/shop/chaussures', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&q=80', count: 6 },
  { id: 'c3', name: 'Hoodies', desc: 'Confort & Style', path: '/shop/hoodies', image: 'https://images.unsplash.com/photo-1556821840-3a63f15732d2?w=800&q=80', count: 4 },
  { id: 'c4', name: 'Pulls', desc: 'Cachemire & Laine', path: '/shop/pulls', image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=800&q=80', count: 4 },
]

export const HOME_CATEGORIES_STORAGE_KEY = 'steptone-home-categories'
/** IDs produits affichés en « Nouveautés » — tableau vide = automatique (produits isNew) */
export const HOME_NOUVEAUTES_STORAGE_KEY = 'steptone-home-nouveautes'

/** Catalogue produits (sync admin ↔ boutique, navigateur) */
export const PRODUCTS_CATALOG_STORAGE_KEY = 'steptone-products-catalog'

/** Commandes passées — persistance pour l’admin (localStorage) */
export const ORDERS_STORAGE_KEY = 'steptone-orders'
