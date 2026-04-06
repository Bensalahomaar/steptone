import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import AnnouncementBar from '../components/AnnouncementBar'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Cart from '../components/Cart'
import ProductCard from '../components/ProductCard'
import ShopCatalogContent from '../components/ShopCatalogContent'
import { useStore } from '../context/StoreContext'

export default function Home() {
  const { allProducts, heroSlides, homeCategories, nouveautesProductIds } = useStore()

  /** Produits sélectionnés manuellement en premier ; emplacements libres complétés par les « Nouveau » (les derniers ajoutés en priorité). */
  const nouveautesProducts = useMemo(() => {
    const manualIds = (nouveautesProductIds || []).filter((id) => Number.isInteger(id) && id > 0)
    if (manualIds.length === 0) {
      return allProducts
        .filter((p) => p.isNew)
        .sort((a, b) => b.id - a.id)
        .slice(0, 4)
    }
    const byId = new Map(allProducts.map((p) => [p.id, p]))
    const picked = manualIds.map((id) => byId.get(id)).filter(Boolean)
    const used = new Set(picked.map((p) => p.id))
    const fill = allProducts
      .filter((p) => p.isNew && !used.has(p.id))
      .sort((a, b) => b.id - a.id)
    return [...picked, ...fill].slice(0, 4)
  }, [allProducts, nouveautesProductIds])

  const shownHero = heroSlides.length ? heroSlides : []
  const [heroIndex, setHeroIndex] = useState(0)

  useEffect(() => {
    setHeroIndex((i) => (shownHero.length ? Math.min(i, shownHero.length - 1) : 0))
  }, [heroSlides, shownHero.length])

  const goPrev = useCallback(() => {
    if (!shownHero.length) return
    setHeroIndex((i) => (i - 1 + shownHero.length) % shownHero.length)
  }, [shownHero.length])

  const goNext = useCallback(() => {
    if (!shownHero.length) return
    setHeroIndex((i) => (i + 1) % shownHero.length)
  }, [shownHero.length])

  const currentSlide = shownHero[heroIndex]

  return (
    <div className="min-h-screen bg-white dark:bg-[#0f0f0f]">
      <AnnouncementBar />
      <Navbar offsetTop />
      <Cart />

      {/* Carrousel : fond blanc (mode clair), image entière visible (object-contain), flèches */}
      <section className="relative bg-white dark:bg-[#0f0f0f] pt-[124px]">
        <div className="bg-white dark:bg-[#0f0f0f]">
          <div className="relative max-w-[1600px] mx-auto">
            <div className="relative w-full h-[min(36vh,320px)] sm:h-[min(38vh,360px)] md:h-[min(40vh,400px)] overflow-hidden bg-white dark:bg-[#141414]">
              {currentSlide ? (
                <img
                  key={currentSlide.id}
                  src={currentSlide.src}
                  alt={currentSlide.alt || 'StepTone'}
                  className="absolute inset-0 w-full h-full object-contain object-center transition-opacity duration-300"
                  loading={heroIndex === 0 ? 'eager' : 'lazy'}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-neutral-500 text-sm px-4 text-center">
                  Ajoutez des images dans l&apos;admin (Page d&apos;accueil).
                </div>
              )}

              {shownHero.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white/95 text-neutral-800 border border-neutral-200 shadow-md dark:bg-[#1a1a1a]/95 dark:text-gray-100 dark:border-[#333] dark:shadow-lg transition hover:border-gold-500/50 hover:text-gold-700 dark:hover:text-gold-400"
                    aria-label="Image précédente"
                  >
                    <ChevronLeft size={22} strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white/95 text-neutral-800 border border-neutral-200 shadow-md dark:bg-[#1a1a1a]/95 dark:text-gray-100 dark:border-[#333] dark:shadow-lg transition hover:border-gold-500/50 hover:text-gold-700 dark:hover:text-gold-400"
                    aria-label="Image suivante"
                  >
                    <ChevronRight size={22} strokeWidth={2} />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {homeCategories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center mb-14">
            <h2 className="section-title">Nos Collections</h2>
            <div className="gold-line" />
            <p className="text-neutral-600 dark:text-gray-500 text-sm tracking-wide mt-4">
              Explorez notre univers de style et d&apos;élégance
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {homeCategories.map((cat) => (
              <Link key={cat.id} to={cat.path} className="group relative overflow-hidden aspect-[3/4]">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                <div className="absolute inset-0 bg-gold-500/0 group-hover:bg-gold-500/10 transition-colors duration-300" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <span className="text-gold-400 text-[9px] tracking-[0.3em] uppercase">{cat.count} articles</span>
                  <h3 className="text-white text-xl font-light tracking-wider mt-1">{cat.name}</h3>
                  <p className="text-gray-400 text-xs mt-0.5">{cat.desc}</p>
                  <div className="flex items-center gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span className="text-gold-400 text-xs tracking-widest uppercase">Voir tout</span>
                    <ArrowRight size={12} className="text-gold-400" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {nouveautesProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="section-title">Nouveautés</h2>
              <div className="w-12 h-px bg-gold-500 mt-3" />
            </div>
            <Link
              to="/#catalogue"
              className="flex items-center gap-2 text-gold-600 hover:text-gold-500 dark:text-gold-400 dark:hover:text-gold-300 text-xs tracking-widest uppercase transition-colors"
            >
              Tout voir <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {nouveautesProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <section
        id="catalogue"
        className="border-t border-neutral-200 dark:border-[#1a1a1a] scroll-mt-28 bg-white dark:bg-[#0f0f0f]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-20">
          <div className="text-center mb-12">
            <h2 className="section-title">Toute la collection</h2>
            <div className="gold-line" />
            <p className="text-neutral-600 dark:text-gray-500 text-sm tracking-wide mt-4">
              Tous nos produits — filtrez par genre
            </p>
          </div>
          <ShopCatalogContent shopFilter={{ type: 'all' }} emptyLinkTo="/" />
        </div>
      </section>

      <Footer />
    </div>
  )
}
