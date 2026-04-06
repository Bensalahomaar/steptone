import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBasket, Eye } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { subLabel } from '../config/categoryTree'
import toast from 'react-hot-toast'
import ColorSwatch from './ColorSwatch'
import { getProductCoverUrl } from '../utils/productImages'

export default function ProductCard({ product }) {
  const { addToCart, categoryTree } = useStore()
  const subName = subLabel(categoryTree, product.categorySlug || product.category)
  const [hovered, setHovered] = useState(false)

  const handleAddToCart = (e) => {
    e.preventDefault()
    const defaultSize = product.sizes?.length ? product.sizes[0] : ''
    const defaultColor = product.colors?.length ? product.colors[0] : ''
    addToCart(product, defaultSize, defaultColor)
    toast.success(`${product.name} ajouté au panier !`)
  }

  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : null

  return (
    <Link to={`/product/${product.id}`} className="block">
      <div
        className="card-product group cursor-pointer"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Image */}
        <div className="relative aspect-[3/4] overflow-hidden bg-neutral-100 dark:bg-[#111] flex items-center justify-center">
          <img
            src={getProductCoverUrl(product)}
            alt={product.name}
            className="w-full h-full object-contain object-center transition-opacity duration-300 group-hover:opacity-95"
          />

          {/* Overlay */}
          <div className={`absolute inset-0 bg-black/30 flex items-center justify-center gap-3 transition-opacity duration-300 ${hovered ? 'opacity-100' : 'opacity-0'}`}>
            <button
              onClick={handleAddToCart}
              className="bg-white/95 hover:bg-gold-600 text-neutral-900 hover:text-white w-10 h-10 flex items-center justify-center transition-all duration-200 border border-neutral-300 hover:border-gold-600 hover:scale-110 dark:bg-[#0f0f0f]/90 dark:text-white dark:border-[#333]"
              title="Ajouter au panier"
            >
              <ShoppingBasket size={16} />
            </button>
            <div className="bg-white/95 text-neutral-900 w-10 h-10 flex items-center justify-center border border-neutral-300 hover:border-gold-600 hover:scale-110 transition-all duration-200 dark:bg-[#0f0f0f]/90 dark:text-white dark:border-[#333]">
              <Eye size={16} />
            </div>
          </div>

          {/* Badges */}
          {product.isNew && <span className="badge-new">Nouveau</span>}
          {discount && <span className="badge-sale">-{discount}%</span>}

          {/* Gender Tag */}
          <div className="absolute bottom-3 left-3">
            <span className="bg-white/90 text-neutral-700 text-[9px] font-medium px-2 py-0.5 tracking-widest uppercase border border-neutral-300 dark:bg-[#0f0f0f]/80 dark:text-gray-300 dark:border-[#333]">
              {product.gender}
            </span>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-[10px] tracking-[0.2em] uppercase text-gold-600 dark:text-gold-500 mb-1">{subName}</p>
              <h3 className="text-sm font-medium text-neutral-900 group-hover:text-gold-600 dark:text-white dark:group-hover:text-gold-300 transition-colors truncate">
                {product.name}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <span className="text-neutral-900 font-semibold dark:text-white">{product.price} DT</span>
            {product.oldPrice && (
              <span className="text-neutral-400 dark:text-gray-600 text-sm line-through">{product.oldPrice} DT</span>
            )}
          </div>
          {/* Color dots */}
          {product.colors && (
            <div className="flex gap-1.5 mt-3">
              {product.colors.map((color, i) => (
                <ColorSwatch key={i} token={color} sizeClass="w-3.5 h-3.5" />
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
