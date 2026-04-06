import React, { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from './ProductCard'
import { useStore } from '../context/StoreContext'
import { applyShopFilter } from '../utils/shopFilter'

/** Filtre genre + grille produits (même logique que la page /shop). */
export default function ShopCatalogContent({ shopFilter, emptyLinkTo = '/#catalogue' }) {
  const { allProducts } = useStore()
  const [gender, setGender] = useState('tous')

  const baseFiltered = useMemo(
    () => applyShopFilter(allProducts, shopFilter),
    [allProducts, shopFilter]
  )

  const filtered = useMemo(() => {
    let list = [...baseFiltered]
    if (gender !== 'tous') {
      list = list.filter((p) => p.gender === gender)
    }
    return list
  }, [baseFiltered, gender])

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 mb-8">
        {['tous', 'femme', 'homme'].map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGender(g)}
            className={`px-4 py-1.5 text-xs tracking-[0.2em] uppercase border transition-all duration-200 ${
              gender === g
                ? 'border-gold-500 text-gold-600 bg-gold-500/10 dark:text-gold-400'
                : 'border-neutral-300 text-neutral-600 hover:border-neutral-500 hover:text-neutral-900 dark:border-[#2a2a2a] dark:text-gray-500 dark:hover:border-gray-500 dark:hover:text-gray-300'
            }`}
          >
            {g === 'tous' ? 'Tous' : g.charAt(0).toUpperCase() + g.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-neutral-600 dark:text-gray-500 text-lg">Aucun produit trouvé</p>
          <Link to={emptyLinkTo} className="btn-outline-gold inline-block mt-6">
            Voir toute la collection
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </>
  )
}
