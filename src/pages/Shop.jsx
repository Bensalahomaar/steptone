import React, { useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Cart from '../components/Cart'
import ShopCatalogContent from '../components/ShopCatalogContent'
import { useStore } from '../context/StoreContext'
import { resolveShopFilter, applyShopFilter } from '../utils/shopFilter'
import { findFamilyBySlug, familyLabel, subLabel, findSubInTree } from '../config/categoryTree'

export default function Shop() {
  const { family, sub, category } = useParams()
  const { allProducts, categoryTree } = useStore()
  const seg1 = family || category || ''
  const seg2 = sub || ''
  const shopFilter = useMemo(
    () => resolveShopFilter(seg1 || undefined, seg2 || undefined, categoryTree),
    [seg1, seg2, categoryTree]
  )

  const titleAndBreadcrumb = useMemo(() => {
    if (shopFilter.type === 'all') {
      return { title: 'Toute la collection', crumb: null, subCrumb: null }
    }
    if (shopFilter.type === 'family') {
      const fl = familyLabel(categoryTree, shopFilter.family)
      return { title: fl, crumb: { to: `/shop/${shopFilter.family}`, label: fl }, subCrumb: null }
    }
    if (shopFilter.type === 'sub') {
      const sl = subLabel(categoryTree, shopFilter.sub)
      const hit = findSubInTree(categoryTree, shopFilter.sub)
      if (hit) {
        return {
          title: sl,
          crumb: { to: `/shop/${hit.family.slug}`, label: hit.family.label },
          subCrumb: { label: sl },
        }
      }
      return { title: sl, crumb: null, subCrumb: { label: sl } }
    }
    if (shopFilter.type === 'both') {
      const fl = familyLabel(categoryTree, shopFilter.family)
      const sl = subLabel(categoryTree, shopFilter.sub)
      return {
        title: sl,
        crumb: { to: `/shop/${shopFilter.family}`, label: fl },
        subCrumb: { label: sl },
      }
    }
    return { title: 'Boutique', crumb: null, subCrumb: null }
  }, [shopFilter, categoryTree])

  const familyForPills =
    shopFilter.type === 'family' ? findFamilyBySlug(categoryTree, shopFilter.family) : null

  return (
    <div className="min-h-screen bg-white dark:bg-[#0f0f0f]">
      <Navbar />
      <Cart />

      <div className="pt-28 pb-12 border-b border-neutral-200 bg-white dark:border-[#1a1a1a] dark:bg-[#0f0f0f]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-xs text-neutral-500 dark:text-gray-600 mb-6 flex-wrap">
            <Link to="/" className="hover:text-gold-600 dark:hover:text-gold-400 transition-colors">
              Accueil
            </Link>
            <span>/</span>
            <Link to="/#catalogue" className="hover:text-gold-600 dark:hover:text-gold-400 transition-colors">
              Collection
            </Link>
            {titleAndBreadcrumb.crumb && (
              <>
                <span>/</span>
                <Link
                  to={titleAndBreadcrumb.crumb.to}
                  className="hover:text-gold-600 dark:hover:text-gold-400 transition-colors"
                >
                  {titleAndBreadcrumb.crumb.label}
                </Link>
              </>
            )}
            {titleAndBreadcrumb.subCrumb && (
              <>
                <span>/</span>
                <span className="text-gold-600 dark:text-gold-400">{titleAndBreadcrumb.subCrumb.label}</span>
              </>
            )}
          </nav>
          <div className="flex items-end justify-between">
            <div>
              <h1 className="text-4xl font-light tracking-[0.2em] uppercase text-neutral-900 dark:text-white">
                {titleAndBreadcrumb.title}
              </h1>
              <div className="w-12 h-px bg-gold-500 mt-4" />
              <p className="text-neutral-600 dark:text-gray-500 text-sm mt-3">
                {applyShopFilter(allProducts, shopFilter).length} articles
              </p>
            </div>
          </div>

          {familyForPills && (familyForPills.subs || []).length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              <span className="text-[10px] uppercase tracking-wider text-neutral-500 self-center mr-2">
                Sous-catégories
              </span>
              {(familyForPills.subs || []).map((s) => (
                <Link
                  key={s.slug}
                  to={`/shop/${shopFilter.family}/${s.slug}`}
                  className="px-3 py-1.5 text-xs tracking-wide border border-neutral-300 text-neutral-700 hover:border-gold-500 hover:text-gold-700 transition-colors dark:border-[#2a2a2a] dark:text-gray-400 dark:hover:text-gold-400"
                >
                  {s.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <ShopCatalogContent shopFilter={shopFilter} emptyLinkTo="/#catalogue" />
      </div>

      <Footer />
    </div>
  )
}
