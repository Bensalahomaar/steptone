import React, { useState, useEffect, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ShoppingBasket, Truck, Shield, ChevronDown, ChevronUp } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Cart from '../components/Cart'
import ProductCard from '../components/ProductCard'
import { useStore } from '../context/StoreContext'
import toast from 'react-hot-toast'
import { resolveProductColor } from '../config/productColors'
import ColorSwatch from '../components/ColorSwatch'
import { getProductGallery } from '../utils/productImages'
import { familyLabel, subLabel, findSubInTree } from '../config/categoryTree'

/** Seuil (DT) au-delà duquel la livraison est offerte sur la commande */
const FREE_SHIPPING_THRESHOLD_DT = 200

export default function ProductDetail() {
  const { id } = useParams()
  const { allProducts, addToCart, categoryTree } = useStore()

  const product = allProducts.find(p => p.id === Number(id))
  const [selectedSize, setSelectedSize] = useState(null)
  const [selectedColor, setSelectedColor] = useState(null)
  const [qty, setQty] = useState(1)
  const [expandedSection, setExpandedSection] = useState('description')
  const [mainImageIdx, setMainImageIdx] = useState(0)

  const gallery = useMemo(() => (product ? getProductGallery(product) : []), [product])

  useEffect(() => {
    const p = allProducts.find((pr) => pr.id === Number(id))
    setSelectedSize(null)
    setSelectedColor(p?.colors?.length ? p.colors[0] : null)
    setQty(1)
    setExpandedSection('description')
    setMainImageIdx(0)
  }, [id, allProducts])

  if (!product) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0f0f0f] flex items-center justify-center">
        <div className="text-center">
          <p className="text-neutral-600 dark:text-gray-400 text-lg">Produit introuvable</p>
          <Link to="/" className="btn-gold inline-block mt-4">Retour à l&apos;accueil</Link>
        </div>
      </div>
    )
  }

  const subSlug = product.categorySlug || product.category
  const famSlug =
    product.familySlug || findSubInTree(categoryTree, subSlug)?.family?.slug || categoryTree?.families?.[0]?.slug

  const related = allProducts
    .filter(
      (p) => (p.categorySlug || p.category) === subSlug && p.id !== product.id
    )
    .slice(0, 4)

  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : null

  const needSize = Array.isArray(product.sizes) && product.sizes.length > 0
  const needColor = Array.isArray(product.colors) && product.colors.length > 0

  const handleAddToCart = () => {
    if (needSize && !selectedSize) {
      toast.error('Veuillez sélectionner une taille')
      return
    }
    if (needColor && !selectedColor) {
      toast.error('Veuillez sélectionner une couleur')
      return
    }
    const sizeForCart = needSize ? selectedSize : ''
    const colorForCart = needColor ? selectedColor : ''
    for (let i = 0; i < qty; i++) {
      addToCart(product, sizeForCart, colorForCart)
    }
    toast.success(`${product.name} ajouté au panier !`)
  }

  const AccordionSection = ({ id, title, children }) => (
    <div className="border-t border-neutral-200 dark:border-[#1a1a1a]">
      <button
        onClick={() => setExpandedSection(expandedSection === id ? null : id)}
        className="w-full flex items-center justify-between py-4 text-left"
      >
        <span className="text-xs tracking-[0.2em] uppercase font-medium text-neutral-900 dark:text-white">{title}</span>
        {expandedSection === id ? <ChevronUp size={14} className="text-gold-600 dark:text-gold-400" /> : <ChevronDown size={14} className="text-neutral-500 dark:text-gray-500" />}
      </button>
      {expandedSection === id && (
        <div className="pb-4 text-neutral-600 dark:text-gray-400 text-sm leading-relaxed animate-fade-in">
          {children}
        </div>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-white dark:bg-[#0f0f0f]">
      <Navbar />
      <Cart />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-gray-600 mb-8 flex-wrap">
          <Link to="/" className="hover:text-gold-600 dark:hover:text-gold-400 transition-colors">Accueil</Link>
          <span>/</span>
          <Link to="/#catalogue" className="hover:text-gold-600 dark:hover:text-gold-400 transition-colors">
            Collection
          </Link>
          {famSlug && (
            <>
              <span>/</span>
              <Link
                to={`/shop/${famSlug}`}
                className="hover:text-gold-600 dark:hover:text-gold-400 transition-colors"
              >
                {familyLabel(categoryTree, famSlug)}
              </Link>
            </>
          )}
          <span>/</span>
          <Link
            to={`/shop/${famSlug}/${subSlug}`}
            className="hover:text-gold-600 dark:hover:text-gold-400 transition-colors"
          >
            {subLabel(categoryTree, subSlug)}
          </Link>
          <span>/</span>
          <span className="text-neutral-700 dark:text-gray-400">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20">
          {/* Images */}
          <div className="space-y-3">
            <div className="relative flex items-center justify-center bg-neutral-100 dark:bg-[#111] rounded-sm overflow-hidden min-h-[280px]">
              <img
                src={gallery[mainImageIdx] || product.image}
                alt={product.name}
                className="w-full max-w-full h-auto max-h-[min(92vh,1200px)] object-contain object-center"
              />
              {product.isNew && <span className="badge-new">Nouveau</span>}
              {discount && <span className="badge-sale">-{discount}%</span>}
              <div className="absolute bottom-3 right-3 bg-white/90 dark:bg-[#0f0f0f]/80 px-3 py-1.5 text-[10px] tracking-widest uppercase text-neutral-600 border border-neutral-200 dark:text-gray-400 dark:border-[#2a2a2a]">
                {product.gender}
              </div>
            </div>
            {gallery.length > 1 && (
              <div className={`grid gap-2 ${gallery.length <= 4 ? 'grid-cols-4' : 'grid-cols-4 sm:grid-cols-5'}`}>
                {gallery.map((url, i) => (
                  <button
                    key={`${url}-${i}`}
                    type="button"
                    onClick={() => setMainImageIdx(i)}
                    className={`aspect-square overflow-hidden bg-neutral-100 dark:bg-[#111] border-2 flex items-center justify-center transition-colors ${
                      i === mainImageIdx ? 'border-gold-500' : 'border-transparent hover:border-neutral-400 dark:hover:border-[#333]'
                    }`}
                  >
                    <img src={url} alt="" className="max-w-full max-h-full w-auto h-auto object-contain opacity-90 hover:opacity-100" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-gold-600 dark:text-gold-500 text-[10px] tracking-[0.3em] uppercase">{product.category}</span>
                <span className="text-neutral-400 dark:text-gray-600">·</span>
                <span className="text-neutral-600 dark:text-gray-500 text-[10px] tracking-[0.2em] uppercase capitalize">{product.gender}</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-light tracking-wide text-neutral-900 dark:text-white">{product.name}</h1>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-4 flex-wrap">
              <span className="text-3xl font-light gold-text">{product.price} DT</span>
              {product.oldPrice && (
                <>
                  <span className="text-xl text-neutral-400 dark:text-gray-600 line-through">{product.oldPrice} DT</span>
                  <span className="bg-red-500/20 text-red-400 text-xs px-2 py-0.5">-{discount}%</span>
                </>
              )}
            </div>
            <p className="text-sm text-neutral-600 dark:text-gray-400 mt-2">
              Livraison (réf. article) :{' '}
              <span className="text-gold-600 dark:text-gold-400 font-medium">
                {Number(product.deliveryFee) > 0 ? `${Number(product.deliveryFee)} DT` : 'offerte'}
              </span>
            </p>

            <div className="w-full h-px bg-gradient-to-r from-gold-500/30 to-transparent" />

            {/* Colors */}
            {product.colors?.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs tracking-[0.2em] uppercase text-neutral-600 dark:text-gray-400">Couleur</span>
                  {selectedColor && (
                    <span className="text-xs text-gold-600 dark:text-gold-400">
                      {resolveProductColor(selectedColor).label}
                    </span>
                  )}
                </div>
                <div className="flex gap-3">
                  {product.colors.map((color, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      title={resolveProductColor(color).label}
                      className={`rounded-full p-0.5 border-2 transition-all duration-200 hover:scale-110 ${
                        selectedColor === color ? 'border-gold-500 scale-110' : 'border-transparent'
                      }`}
                    >
                      <ColorSwatch token={color} sizeClass="w-8 h-8" borderClass="border border-neutral-300 dark:border-[#333]" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {product.sizes?.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs tracking-[0.2em] uppercase text-neutral-600 dark:text-gray-400">Taille</span>
                  <button className="text-xs text-gold-600 dark:text-gold-400 hover:text-gold-500 dark:hover:text-gold-300 underline underline-offset-2">Guide des tailles</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[44px] h-10 px-3 text-xs border transition-all duration-200 ${
                        selectedSize === size
                          ? 'border-gold-500 bg-gold-500/20 text-gold-700 dark:text-gold-400'
                          : 'border-neutral-300 text-neutral-600 hover:border-neutral-500 hover:text-neutral-900 dark:border-[#2a2a2a] dark:text-gray-400 dark:hover:border-gray-500 dark:hover:text-gray-200'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Qty */}
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-neutral-300 dark:border-[#2a2a2a]">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-10 h-10 flex items-center justify-center text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-[#1a1a1a] transition-colors"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm text-neutral-900 dark:text-white">{qty}</span>
                <button
                  onClick={() => setQty(Math.min(product.stock, qty + 1))}
                  className="w-10 h-10 flex items-center justify-center text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-[#1a1a1a] transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* CTA */}
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                className="btn-gold w-full flex items-center justify-center gap-2"
              >
                <ShoppingBasket size={16} />
                Ajouter au panier
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3 bg-white border border-neutral-200 p-3 dark:bg-[#0a0a0a] dark:border-[#1a1a1a]">
                <Truck size={16} className="text-gold-600 dark:text-gold-500 flex-shrink-0" />
                <div>
                  <p className="text-neutral-900 dark:text-white text-xs font-medium">Livraison</p>
                  <p className="text-neutral-600 dark:text-gray-500 text-[10px] mt-0.5 leading-snug">
                    Gratuite dès {FREE_SHIPPING_THRESHOLD_DT}&nbsp;DT d&apos;achat
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white border border-neutral-200 p-3 dark:bg-[#0a0a0a] dark:border-[#1a1a1a]">
                <Shield size={16} className="text-gold-600 dark:text-gold-500 flex-shrink-0" />
                <div>
                  <p className="text-neutral-900 dark:text-white text-xs font-medium">Garantie satisfaction</p>
                  <p className="text-neutral-600 dark:text-gray-500 text-[10px] mt-0.5 leading-snug">
                    Remboursement sous 3 jours ouvrés, selon nos conditions
                  </p>
                </div>
              </div>
            </div>

            {/* Accordion */}
            <div className="space-y-0">
              <AccordionSection id="description" title="Description">
                <p>{product.description}</p>
              </AccordionSection>
              <AccordionSection id="composition" title="Composition & Entretien">
                {product.compositionCare?.trim() ? (
                  <p className="whitespace-pre-wrap">{product.compositionCare}</p>
                ) : (
                  <p className="text-neutral-500 dark:text-gray-500 text-sm italic">Aucune information renseignée pour ce produit.</p>
                )}
              </AccordionSection>
              <AccordionSection id="livraison" title="Livraison & Retours">
                {product.deliveryReturns?.trim() ? (
                  <p className="whitespace-pre-wrap">{product.deliveryReturns}</p>
                ) : (
                  <p className="text-neutral-500 dark:text-gray-500 text-sm italic">Aucune information renseignée pour ce produit.</p>
                )}
              </AccordionSection>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-24">
            <div className="text-center mb-10">
              <h2 className="section-title">Vous aimerez aussi</h2>
              <div className="gold-line" />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
