import React, { useState, useRef } from 'react'
import { Plus, Search, Edit2, Trash2, Eye, X, Check, Package, ImagePlus, Trash, Database } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { PRODUCT_COLOR_OPTIONS, PRODUCT_COLOR_BY_KEY } from '../../config/productColors'
import ColorSwatch from '../../components/ColorSwatch'
import { getProductGallery } from '../../utils/productImages'
import { findFamilyBySlug, subLabel, findSubInTree } from '../../config/categoryTree'

/** Tailles chaussures (points) vs textile (S, M, L…) — clés = slug sous-catégorie */
const SUGGESTED_SIZES_BY_CATEGORY = {
  'claquettes-femme': '36, 37, 38, 39, 40, 41, 42',
  'claquettes-homme': '40, 41, 42, 43, 44, 45, 46',
  'chaussures-femme': '35, 36, 37, 38, 39, 40, 41, 42',
  'chaussures-homme': '40, 41, 42, 43, 44, 45, 46',
  claquettes: '36, 37, 38, 39, 40, 41, 42',
  chaussures: '35, 36, 37, 38, 39, 40, 41, 42',
  hoodies: 'XS, S, M, L, XL, XXL',
  pulls: 'XS, S, M, L, XL, XXL',
  't-shirts': 'XS, S, M, L, XL, XXL',
}

const DEFAULT_SIZES_TEXTILE = 'XS, S, M, L, XL, XXL'

function suggestedSizesForSub(subSlug) {
  return SUGGESTED_SIZES_BY_CATEGORY[subSlug] || DEFAULT_SIZES_TEXTILE
}

function parseSizesInput(text) {
  if (!text || !String(text).trim()) return []
  return String(text)
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (/^\d+$/.test(s) ? Number(s) : s))
}

function expandShortHex(c) {
  if (!c || c[0] !== '#') return c
  if (c.length === 7) return c.toLowerCase()
  if (c.length === 4) return `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}`.toLowerCase()
  return c
}

/** Charge les couleurs produit (hex, clés nommées, bi:cle|cle) vers le formulaire. */
function normalizeColorsToEntries(colors) {
  if (!Array.isArray(colors) || colors.length === 0) {
    return [{ mode: 'solid', key: 'noir' }]
  }
  return colors.map((c) => {
    const s = String(c).trim()
    if (s.startsWith('bi:')) {
      const rest = s.slice(3)
      const i = rest.indexOf('|')
      if (i === -1) return { mode: 'solid', key: 'noir' }
      const left = rest.slice(0, i).trim()
      const right = rest.slice(i + 1).trim()
      return {
        mode: 'bicolor',
        leftKey: PRODUCT_COLOR_BY_KEY[left] ? left : 'noir',
        rightKey: PRODUCT_COLOR_BY_KEY[right] ? right : 'blanc',
      }
    }
    if (/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(s)) {
      return { mode: 'legacyHex', hex: expandShortHex(s) }
    }
    if (PRODUCT_COLOR_BY_KEY[s]) return { mode: 'solid', key: s }
    return { mode: 'solid', key: 'noir' }
  })
}

function serializeColorEntries(entries) {
  return entries.map((e) => {
    if (e.mode === 'legacyHex') return expandShortHex(e.hex)
    if (e.mode === 'bicolor') return `bi:${e.leftKey}|${e.rightKey}`
    return e.key
  })
}

const MAX_GALLERY_IMAGES = 8

const defaultForm = {
  name: '',
  familySlug: 'chaussures',
  categorySlug: 'claquettes-femme',
  gender: 'femme',
  price: '',
  oldPrice: '',
  deliveryFee: '7',
  images: [],
  description: '',
  stock: '',
  isNew: false,
  isSale: false,
  sizesText: SUGGESTED_SIZES_BY_CATEGORY['claquettes-femme'],
  colorEntries: [{ mode: 'solid', key: 'noir' }],
  compositionCare: '',
  deliveryReturns: '',
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

export default function DashboardProducts() {
  const { allProducts, addProduct, deleteProduct, updateProduct, categoryTree, clearProductsCatalogAndOrders } = useStore()
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('tous')
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [form, setForm] = useState(defaultForm)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [purgeConfirm, setPurgeConfirm] = useState(false)
  const fileInputRef = useRef(null)

  const subSlugsFlat = (categoryTree?.families || []).flatMap((f) => (f.subs || []).map((s) => s.slug))

  const filtered = allProducts.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
    const cs = p.categorySlug || p.category
    const matchCat = filterCat === 'tous' || cs === filterCat
    return matchSearch && matchCat
  })

  const openAdd = () => {
    setEditingProduct(null)
    const fam0 = categoryTree?.families?.[0]
    const sub0 = fam0?.subs?.[0]
    setForm({
      ...defaultForm,
      familySlug: fam0?.slug || 'chaussures',
      categorySlug: sub0?.slug || 'claquettes-femme',
      sizesText: suggestedSizesForSub(sub0?.slug || 'claquettes-femme'),
    })
    if (fileInputRef.current) fileInputRef.current.value = ''
    setShowModal(true)
  }

  const readOneImageFile = (file) =>
    new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        reject(new Error('type'))
        return
      }
      if (file.size > MAX_IMAGE_BYTES) {
        reject(new Error('size'))
        return
      }
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(new Error('read'))
      reader.readAsDataURL(file)
    })

  const handleGalleryFiles = async (e) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (!files.length) return
    const room = MAX_GALLERY_IMAGES - form.images.length
    if (room <= 0) {
      toast.error(`Maximum ${MAX_GALLERY_IMAGES} photos par produit`)
      return
    }
    const toAdd = files.slice(0, room)
    const nextUrls = []
    for (const file of toAdd) {
      try {
        nextUrls.push(await readOneImageFile(file))
      } catch (err) {
        if (err.message === 'type') toast.error('Un fichier ignoré : ce n’est pas une image')
        else if (err.message === 'size') toast.error('Une image dépasse 5 Mo')
        else toast.error('Lecture impossible pour un fichier')
      }
    }
    if (nextUrls.length) {
      setForm((f) => ({ ...f, images: [...f.images, ...nextUrls] }))
      toast.success(`${nextUrls.length} photo(s) ajoutée(s)`)
    }
  }

  const removeGalleryImage = (index) => {
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== index) }))
  }

  const setCoverAtIndex = (index) => {
    if (index <= 0) return
    setForm((f) => {
      const copy = [...f.images]
      const [chosen] = copy.splice(index, 1)
      return { ...f, images: [chosen, ...copy] }
    })
  }

  const openEdit = (product) => {
    setEditingProduct(product)
    const sub = product.categorySlug || product.category || 'claquettes-femme'
    const hit = findSubInTree(categoryTree, sub)
    const fam = product.familySlug || hit?.family?.slug || categoryTree?.families?.[0]?.slug || 'chaussures'
    setForm({
      name: product.name ?? '',
      familySlug: fam,
      categorySlug: sub,
      gender: product.gender ?? 'femme',
      price: product.price != null && product.price !== '' ? product.price : '',
      oldPrice: product.oldPrice != null && product.oldPrice !== '' ? product.oldPrice : '',
      deliveryFee: product.deliveryFee != null ? String(product.deliveryFee) : '0',
      images: getProductGallery(product),
      description: product.description ?? '',
      stock: product.stock != null && product.stock !== '' ? product.stock : '',
      isNew: Boolean(product.isNew),
      isSale: Boolean(product.isSale),
      sizesText: Array.isArray(product.sizes) ? product.sizes.join(', ') : '',
      colorEntries: normalizeColorsToEntries(product.colors),
      compositionCare: product.compositionCare || '',
      deliveryReturns: product.deliveryReturns || '',
    })
    if (fileInputRef.current) fileInputRef.current.value = ''
    setShowModal(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.images?.length) {
      toast.error('Ajoutez au moins une photo du produit')
      return
    }
    const sizes = parseSizesInput(form.sizesText)
    for (const entry of form.colorEntries) {
      if (entry.mode === 'legacyHex') {
        const h = expandShortHex(String(entry.hex || '').trim())
        if (!/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(h)) {
          toast.error('Une couleur hex n’est pas valide (#RRGGBB). Corrigez ou passez en couleur nommée.')
          return
        }
      }
    }
    const colors = serializeColorEntries(form.colorEntries)
    if (!sizes.length) {
      toast.error('Indiquez au moins une taille (ex. 36, 37 ou XS, S, M — séparées par des virgules).')
      return
    }
    if (!colors.length) {
      toast.error('Indiquez au moins une couleur.')
      return
    }
    const fam = findFamilyBySlug(categoryTree, form.familySlug)
    const subOk = (fam?.subs || []).some((s) => s.slug === form.categorySlug)
    if (!fam || !subOk) {
      toast.error('Choisissez une famille et une sous-catégorie valides.')
      return
    }

    const data = {
      ...form,
      familySlug: form.familySlug,
      categorySlug: form.categorySlug,
      category: form.categorySlug,
      price: Number(form.price),
      oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
      deliveryFee: form.deliveryFee === '' || form.deliveryFee == null ? 0 : Math.max(0, Number(form.deliveryFee)),
      stock: Number(form.stock),
      sizes,
      colors,
      images: form.images,
      image: form.images[0],
      compositionCare: (form.compositionCare || '').trim(),
      deliveryReturns: (form.deliveryReturns || '').trim(),
    }
    delete data.sizesText
    delete data.colorEntries
    if (editingProduct) {
      updateProduct(editingProduct.id, data)
      toast.success('Produit modifié avec succès !')
    } else {
      addProduct(data)
      toast.success('Produit ajouté avec succès !')
    }
    setShowModal(false)
  }

  const handleDelete = (id) => {
    deleteProduct(id)
    setDeleteConfirm(null)
    toast.success('Produit supprimé')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-light tracking-wide text-neutral-900">Produits</h1>
          <p className="text-neutral-500 text-sm mt-1">{allProducts.length} produits au total</p>
        </div>
        <button onClick={openAdd} className="btn-gold flex items-center gap-2">
          <Plus size={15} />
          Ajouter un produit
        </button>
      </div>

      <div className="rounded-sm border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-neutral-800 space-y-3">
        <p className="text-xs text-neutral-600 leading-relaxed">
          Pour repartir de zéro sur <strong className="text-neutral-800">cet ordinateur / navigateur</strong> : supprimez tout le catalogue et toutes les commandes enregistrées localement, puis ajoutez vos produits.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {purgeConfirm ? (
            <>
              <span className="text-xs text-red-700 font-medium">Confirmer la suppression définitive ?</span>
              <button
                type="button"
                onClick={() => {
                  clearProductsCatalogAndOrders()
                  setPurgeConfirm(false)
                  setDeleteConfirm(null)
                  toast.success('Catalogue et commandes vidés. Vous pouvez ajouter vos produits.')
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-red-600 text-white hover:bg-red-700"
              >
                <Check size={14} /> Oui, tout vider
              </button>
              <button
                type="button"
                onClick={() => setPurgeConfirm(false)}
                className="px-3 py-1.5 text-xs border border-neutral-300 text-neutral-700 hover:bg-white"
              >
                Annuler
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setPurgeConfirm(true)}
              className="inline-flex items-center gap-2 px-3 py-2 text-xs border border-red-200 text-red-700 bg-white hover:bg-red-50"
            >
              <Database size={14} aria-hidden />
              Vider catalogue et commandes
            </button>
          )}
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
          <input
            type="text"
            placeholder="Rechercher un produit..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-dark pl-9 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilterCat('tous')}
            className={`px-3 py-2 text-xs border transition-colors ${
              filterCat === 'tous'
                ? 'border-gold-500 text-gold-700 bg-gold-50'
                : 'border-neutral-200 text-neutral-600 hover:border-neutral-300'
            }`}
          >
            Tous
          </button>
          {subSlugsFlat.map((slug) => (
            <button
              key={slug}
              type="button"
              onClick={() => setFilterCat(slug)}
              className={`px-3 py-2 text-xs border transition-colors ${
                filterCat === slug
                  ? 'border-gold-500 text-gold-700 bg-gold-50'
                  : 'border-neutral-200 text-neutral-600 hover:border-neutral-300'
              }`}
            >
              {subLabel(categoryTree, slug)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-neutral-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th className="text-left px-5 py-3 text-[10px] tracking-[0.2em] uppercase text-gray-600">Produit</th>
                <th className="text-left px-4 py-3 text-[10px] tracking-[0.2em] uppercase text-gray-600 hidden md:table-cell">Catégorie</th>
                <th className="text-left px-4 py-3 text-[10px] tracking-[0.2em] uppercase text-gray-600 hidden lg:table-cell">Genre</th>
                <th className="text-left px-4 py-3 text-[10px] tracking-[0.2em] uppercase text-gray-600">Prix</th>
                <th className="text-left px-4 py-3 text-[10px] tracking-[0.2em] uppercase text-gray-600 hidden md:table-cell">Liv.</th>
                <th className="text-left px-4 py-3 text-[10px] tracking-[0.2em] uppercase text-gray-600 hidden sm:table-cell">Stock</th>
                <th className="text-left px-4 py-3 text-[10px] tracking-[0.2em] uppercase text-gray-600 hidden lg:table-cell">Tags</th>
                <th className="text-right px-5 py-3 text-[10px] tracking-[0.2em] uppercase text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filtered.map(product => (
                <tr key={product.id} className="hover:bg-neutral-50 transition-colors group">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-neutral-100 border border-neutral-200 overflow-hidden flex-shrink-0 flex items-center justify-center">
                        <img src={product.image} alt={product.name} className="max-w-full max-h-full w-auto h-auto object-contain" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-neutral-900">{product.name}</p>
                        <p className="text-[10px] text-gray-600 mt-0.5 hidden sm:block">{product.description?.slice(0, 40)}...</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 hidden md:table-cell">
                    <span className="text-xs text-gold-700 capitalize">
                      {subLabel(categoryTree, product.categorySlug || product.category)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 hidden lg:table-cell">
                    <span className="text-xs text-neutral-600 capitalize">{product.gender}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div>
                      <span className="text-xs font-semibold text-neutral-900">{product.price} DT</span>
                      {product.oldPrice && (
                        <span className="text-[10px] text-gray-600 line-through ml-2">{product.oldPrice} DT</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 hidden md:table-cell">
                    <span className="text-xs text-neutral-600">{(product.deliveryFee != null ? product.deliveryFee : 0)} DT</span>
                  </td>
                  <td className="px-4 py-3.5 hidden sm:table-cell">
                    <span className={`text-xs ${product.stock < 10 ? 'text-red-400' : product.stock < 20 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {product.stock} unités
                    </span>
                  </td>
                  <td className="px-4 py-3.5 hidden lg:table-cell">
                    <div className="flex gap-1">
                      {product.isNew && <span className="text-[9px] bg-gold-500/20 text-gold-400 px-1.5 py-0.5">Nouveau</span>}
                      {product.isSale && <span className="text-[9px] bg-red-500/20 text-red-400 px-1.5 py-0.5">Solde</span>}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/product/${product.id}`}
                        className="p-1.5 text-gray-600 hover:text-gold-400 transition-colors"
                        title="Voir"
                      >
                        <Eye size={14} />
                      </Link>
                      <button
                        onClick={() => openEdit(product)}
                        className="p-1.5 text-gray-600 hover:text-blue-400 transition-colors"
                        title="Modifier"
                      >
                        <Edit2 size={14} />
                      </button>
                      {deleteConfirm === product.id ? (
                        <div className="flex gap-1">
                          <button onClick={() => handleDelete(product.id)} className="p-1.5 text-emerald-400 hover:text-emerald-300">
                            <Check size={14} />
                          </button>
                          <button onClick={() => setDeleteConfirm(null)} className="p-1.5 text-gray-500 hover:text-gray-300">
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirm(product.id)}
                          className="p-1.5 text-gray-600 hover:text-red-400 transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <Package size={40} className="text-gray-700 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">Aucun produit trouvé</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <>
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" onClick={() => setShowModal(false)} />
          <div className="fixed inset-y-0 right-0 w-full max-w-lg bg-white border-l border-neutral-200 z-50 flex flex-col overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-neutral-200 sticky top-0 bg-white z-10">
              <h2 className="text-lg font-light tracking-wide text-neutral-900">{editingProduct ? 'Modifier le produit' : 'Ajouter un produit'}</h2>
              <button type="button" onClick={() => setShowModal(false)} className="text-neutral-500 hover:text-neutral-900">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 p-6 space-y-4">
              <div>
                <label className="text-xs text-neutral-600 tracking-wide mb-1.5 block">Nom du produit *</label>
                <input
                  required
                  value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})}
                  className="input-dark text-sm"
                  placeholder="Ex: Escarpins Signature Gold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-600 tracking-wide mb-1.5 block">Famille *</label>
                  <select
                    value={form.familySlug}
                    onChange={(e) => {
                      const familySlug = e.target.value
                      const fam = findFamilyBySlug(categoryTree, familySlug)
                      const firstSub = fam?.subs?.[0]?.slug || form.categorySlug
                      setForm((f) => ({
                        ...f,
                        familySlug,
                        categorySlug: firstSub,
                        sizesText: suggestedSizesForSub(firstSub),
                      }))
                    }}
                    className="input-dark text-sm appearance-none"
                  >
                    {(categoryTree?.families || []).map((fam) => (
                      <option key={fam.slug} value={fam.slug}>
                        {fam.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-neutral-600 tracking-wide mb-1.5 block">Sous-catégorie *</label>
                  <select
                    value={form.categorySlug}
                    onChange={(e) => {
                      const categorySlug = e.target.value
                      setForm((f) => ({
                        ...f,
                        categorySlug,
                        sizesText: suggestedSizesForSub(categorySlug),
                      }))
                    }}
                    className="input-dark text-sm appearance-none"
                  >
                    {((findFamilyBySlug(categoryTree, form.familySlug) || categoryTree?.families?.[0])?.subs || []).map(
                      (s) => (
                        <option key={s.slug} value={s.slug}>
                          {s.label}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-600 tracking-wide mb-1.5 block">Genre *</label>
                  <select
                    value={form.gender}
                    onChange={e => setForm({...form, gender: e.target.value})}
                    className="input-dark text-sm appearance-none"
                  >
                    <option value="femme">Femme</option>
                    <option value="homme">Homme</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-600 tracking-wide mb-1.5 block">Prix (DT) *</label>
                  <input
                    required
                    type="number"
                    value={form.price}
                    onChange={e => setForm({...form, price: e.target.value})}
                    className="input-dark text-sm"
                    placeholder="120"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-600 tracking-wide mb-1.5 block">Ancien prix (DT)</label>
                  <input
                    type="number"
                    value={form.oldPrice}
                    onChange={e => setForm({...form, oldPrice: e.target.value})}
                    className="input-dark text-sm"
                    placeholder="150"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-neutral-600 tracking-wide mb-1.5 block">Frais de livraison (DT) *</label>
                <input
                  required
                  type="number"
                  min={0}
                  step={0.5}
                  value={form.deliveryFee}
                  onChange={e => setForm({ ...form, deliveryFee: e.target.value })}
                  className="input-dark text-sm"
                  placeholder="7"
                />
                <p className="text-[10px] text-gray-600 mt-1">Au panier, un seul forfait par commande : le plus élevé parmi les articles (non cumulé par quantité).</p>
              </div>

              <div>
                <label className="text-xs text-neutral-600 tracking-wide mb-1.5 block">Stock *</label>
                <input
                  required
                  type="number"
                  value={form.stock}
                  onChange={e => setForm({...form, stock: e.target.value})}
                  className="input-dark text-sm"
                  placeholder="25"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-600 tracking-wide mb-1.5 flex items-center gap-2">
                  <ImagePlus size={14} className="text-gold-500" />
                  Photos du produit * (jusqu&apos;à {MAX_GALLERY_IMAGES})
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/gif,image/*"
                  onChange={handleGalleryFiles}
                  className="block w-full text-xs text-neutral-600 file:mr-3 file:py-2 file:px-3 file:border file:border-neutral-200 file:bg-neutral-50 file:text-gold-700 file:text-xs file:uppercase file:tracking-wider file:cursor-pointer hover:file:border-gold-500"
                />
                <p className="text-[10px] text-gray-600 mt-1.5">
                  Plusieurs fichiers possibles. La 1<sup>re</sup> photo = image principale (liste boutique, panier). JPG, PNG, WebP — max 5 Mo par fichier, stockage navigateur.
                </p>
                {form.images.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {form.images.map((src, i) => (
                      <div key={i} className="relative border border-neutral-200 bg-neutral-50 p-1 group">
                        <img src={src} alt="" className="w-full h-28 object-contain object-center" />
                        <span className="absolute top-1 left-1 text-[9px] bg-white/90 px-1 border border-neutral-200">
                          {i === 0 ? 'Couverture' : `#${i + 1}`}
                        </span>
                        <div className="flex gap-1 mt-1 justify-end">
                          {i > 0 && (
                            <button
                              type="button"
                              onClick={() => setCoverAtIndex(i)}
                              className="text-[10px] text-gold-700 border border-gold-300 px-1.5 py-0.5 hover:bg-amber-50"
                            >
                              Couverture
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => removeGalleryImage(i)}
                            className="text-[10px] text-red-600 border border-red-200 px-1.5 py-0.5 hover:bg-red-50"
                          >
                            Retirer
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs text-neutral-600 tracking-wide mb-1.5 block">Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                  className="input-dark text-sm resize-none"
                  rows={3}
                  placeholder="Description du produit..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-600 tracking-wide mb-1.5 block">Tailles *</label>
                  <textarea
                    required
                    value={form.sizesText}
                    onChange={e => setForm({ ...form, sizesText: e.target.value })}
                    className="input-dark text-sm resize-none font-mono"
                    rows={2}
                    placeholder="36, 37, 38 ou XS, S, M"
                  />
                  <p className="text-[10px] text-gray-600 mt-1">
                    Séparées par des virgules. Chaussures / claquettes : pointures (ex. 36, 37). Hoodies / pulls : tailles
                    vêtements (ex. XS, S, M, L, XL) — le modèle change selon la catégorie ci-dessus.
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs text-neutral-600 tracking-wide block">Couleurs proposées *</label>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          colorEntries: [...f.colorEntries, { mode: 'solid', key: 'noir' }],
                        }))
                      }
                      className="text-[10px] text-gold-700 border border-gold-300 px-2 py-1 hover:bg-gold-50"
                    >
                      + variante
                    </button>
                  </div>
                  <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                    {form.colorEntries.map((entry, idx) => (
                      <div
                        key={idx}
                        className="border border-neutral-200 bg-neutral-50/80 p-3 space-y-2 shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] uppercase tracking-wider text-neutral-500">Couleur {idx + 1}</span>
                          {form.colorEntries.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setForm((f) => ({
                                  ...f,
                                  colorEntries: f.colorEntries.filter((_, j) => j !== idx),
                                }))
                              }
                              className="text-neutral-400 hover:text-red-500 p-0.5"
                              title="Retirer"
                            >
                              <Trash size={14} />
                            </button>
                          )}
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          <label className="flex items-center gap-1.5 text-[10px] text-neutral-600 cursor-pointer">
                            <input
                              type="radio"
                              name={`cmode-${idx}`}
                              checked={entry.mode === 'solid' || entry.mode === 'legacyHex'}
                              onChange={() =>
                                setForm((f) => {
                                  const next = [...f.colorEntries]
                                  next[idx] = { mode: 'solid', key: 'noir' }
                                  return { ...f, colorEntries: next }
                                })
                              }
                              className="accent-gold-500"
                            />
                            Une teinte
                          </label>
                          <label className="flex items-center gap-1.5 text-[10px] text-neutral-600 cursor-pointer">
                            <input
                              type="radio"
                              name={`cmode-${idx}`}
                              checked={entry.mode === 'bicolor'}
                              onChange={() =>
                                setForm((f) => {
                                  const next = [...f.colorEntries]
                                  next[idx] = { mode: 'bicolor', leftKey: 'noir', rightKey: 'blanc' }
                                  return { ...f, colorEntries: next }
                                })
                              }
                              className="accent-gold-500"
                            />
                            Bicolore (deux teintes)
                          </label>
                        </div>
                        {entry.mode === 'legacyHex' && (
                          <div className="space-y-2">
                            <label className="text-[10px] text-neutral-500">Ancien format hex (modifiable)</label>
                            <input
                              type="text"
                              value={entry.hex}
                              onChange={(e) => {
                                const v = e.target.value.trim()
                                setForm((f) => {
                                  const next = [...f.colorEntries]
                                  next[idx] = { mode: 'legacyHex', hex: v }
                                  return { ...f, colorEntries: next }
                                })
                              }}
                              className="input-dark text-sm font-mono w-full"
                              placeholder="#1a1a1a"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setForm((f) => {
                                  const next = [...f.colorEntries]
                                  next[idx] = { mode: 'solid', key: 'noir' }
                                  return { ...f, colorEntries: next }
                                })
                              }
                              className="text-[10px] text-gold-700 underline"
                            >
                              Utiliser la palette par nom à la place
                            </button>
                          </div>
                        )}
                        {entry.mode === 'solid' && (
                          <div className="flex items-center gap-2 flex-wrap">
                            <select
                              value={entry.key}
                              onChange={(e) => {
                                const key = e.target.value
                                setForm((f) => {
                                  const next = [...f.colorEntries]
                                  next[idx] = { mode: 'solid', key }
                                  return { ...f, colorEntries: next }
                                })
                              }}
                              className="input-dark text-sm flex-1 min-w-[140px]"
                            >
                              {PRODUCT_COLOR_OPTIONS.map((o) => (
                                <option key={o.key} value={o.key}>
                                  {o.label}
                                </option>
                              ))}
                            </select>
                            <ColorSwatch token={entry.key} sizeClass="w-8 h-8" />
                          </div>
                        )}
                        {entry.mode === 'bicolor' && (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <select
                                value={entry.leftKey}
                                onChange={(e) => {
                                  const leftKey = e.target.value
                                  setForm((f) => {
                                    const next = [...f.colorEntries]
                                    next[idx] = { ...next[idx], leftKey }
                                    return { ...f, colorEntries: next }
                                  })
                                }}
                                className="input-dark text-sm flex-1 min-w-[120px]"
                              >
                                {PRODUCT_COLOR_OPTIONS.map((o) => (
                                  <option key={o.key} value={o.key}>
                                    {o.label}
                                  </option>
                                ))}
                              </select>
                              <span className="text-gold-600 text-xs">+</span>
                              <select
                                value={entry.rightKey}
                                onChange={(e) => {
                                  const rightKey = e.target.value
                                  setForm((f) => {
                                    const next = [...f.colorEntries]
                                    next[idx] = { ...next[idx], rightKey }
                                    return { ...f, colorEntries: next }
                                  })
                                }}
                                className="input-dark text-sm flex-1 min-w-[120px]"
                              >
                                {PRODUCT_COLOR_OPTIONS.map((o) => (
                                  <option key={o.key} value={o.key}>
                                    {o.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="flex items-center gap-2">
                              <ColorSwatch token={`bi:${entry.leftKey}|${entry.rightKey}`} sizeClass="w-8 h-8" />
                              <span className="text-[10px] text-neutral-500">
                                Aperçu client : deux teintes sur la même variante
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-gray-600">
                    Choisissez les teintes par nom (Marron, Whisky, Noir…). Le mode <strong>bicolore</strong> sert aux
                    articles qui mélangent deux couleurs (ex. noir & blanc).
                  </p>
                </div>
              </div>

              <div>
                <label className="text-xs text-neutral-600 tracking-wide mb-1.5 block">Composition &amp; entretien</label>
                <textarea
                  value={form.compositionCare}
                  onChange={e => setForm({ ...form, compositionCare: e.target.value })}
                  className="input-dark text-sm resize-none"
                  rows={4}
                  placeholder="Matières, lavage, conseils d'entretien..."
                />
                <p className="text-[10px] text-gray-600 mt-1">Affiché sur la fiche produit (section dédiée).</p>
              </div>

              <div>
                <label className="text-xs text-neutral-600 tracking-wide mb-1.5 block">Livraison &amp; retours</label>
                <textarea
                  value={form.deliveryReturns}
                  onChange={e => setForm({ ...form, deliveryReturns: e.target.value })}
                  className="input-dark text-sm resize-none"
                  rows={4}
                  placeholder="Délais, modalités de retour, etc."
                />
                <p className="text-[10px] text-gray-600 mt-1">Texte personnalisé pour la section Livraison &amp; retours côté client.</p>
              </div>

              <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isNew}
                    onChange={e => setForm({...form, isNew: e.target.checked})}
                    className="accent-gold-500"
                  />
                  <span className="text-xs text-neutral-700">Nouveau</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isSale}
                    onChange={e => setForm({...form, isSale: e.target.checked})}
                    className="accent-gold-500"
                  />
                  <span className="text-xs text-neutral-700">En promotion</span>
                </label>
              </div>

              <div className="flex gap-3 pt-4 sticky bottom-0 bg-white py-4 border-t border-neutral-200">
                <button type="submit" className="btn-gold flex-1">
                  {editingProduct ? 'Enregistrer les modifications' : 'Ajouter le produit'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline-gold px-6">
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  )
}
