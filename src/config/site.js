/** Coordonnées et liens StepTone (réutilisés sur la boutique) */
export const SITE = {
  facebookUrl: 'https://www.facebook.com/profile.php?id=61577373886355',
  phoneDisplay: '44849792',
  phoneTel: '+21644849792',
  city: 'Monastir, Tunisie',
  /** Texte de la barre d’annonce (haut de page) */
  announcementText: '✨ Découvrez notre collection — pièces exclusives & nouveautés ✨',
}

/** Accueil : pas d’images par défaut — tout se configure dans Admin → Page d’accueil */
export const DEFAULT_HERO_SLIDES = []

export const HERO_STORAGE_KEY = 'steptone-hero-slides'

/** Blocs « Nos collections » : vides par défaut — à remplir depuis l’admin */
export const DEFAULT_HOME_CATEGORIES = []

export const HOME_CATEGORIES_STORAGE_KEY = 'steptone-home-categories'
/** IDs produits affichés en « Nouveautés » — tableau vide = automatique (produits isNew) */
export const HOME_NOUVEAUTES_STORAGE_KEY = 'steptone-home-nouveautes'

/** Catalogue produits (sync admin ↔ boutique, navigateur) */
export const PRODUCTS_CATALOG_STORAGE_KEY = 'steptone-products-catalog'

/** Commandes passées — persistance pour l’admin (localStorage) */
export const ORDERS_STORAGE_KEY = 'steptone-orders'
