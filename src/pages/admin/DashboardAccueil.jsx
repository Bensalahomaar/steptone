import React, { useState, useEffect } from 'react'
import { Image as ImageIcon, RotateCcw, Save, LayoutGrid, Sparkles, Upload } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { DEFAULT_HERO_SLIDES, DEFAULT_HOME_CATEGORIES } from '../../config/site'
import toast from 'react-hot-toast'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

function readImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('IMAGE_TYPE'))
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      reject(new Error('IMAGE_SIZE'))
      return
    }
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('READ'))
    reader.readAsDataURL(file)
  })
}

export default function DashboardAccueil() {
  const {
    heroSlides, setHeroSlides, resetHeroSlides,
    homeCategories, setHomeCategories, resetHomeCategories,
    nouveautesProductIds, setNouveautesProductIds, resetNouveautesProductIds,
    allProducts,
  } = useStore()

  /* --- Hero --- */
  const [heroRows, setHeroRows] = useState(() => heroSlides.map((s) => ({ ...s })))
  const [heroSaved, setHeroSaved] = useState(false)

  useEffect(() => {
    setHeroRows(heroSlides.map((s) => ({ ...s })))
  }, [heroSlides])

  const updateHero = (index, field, value) => {
    setHeroRows((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], [field]: value }
      return next
    })
    setHeroSaved(false)
  }

  const saveHero = () => {
    const cleaned = heroRows
      .map((r, i) => ({
        id: r.id || `h${i + 1}`,
        src: (r.src || '').trim(),
        alt: (r.alt || '').trim(),
      }))
      .filter((r) => r.src)
    if (!cleaned.length) {
      toast.error('Ajoutez au moins une image (import fichier).')
      return
    }
    setHeroSlides(cleaned)
    setHeroSaved(true)
    setTimeout(() => setHeroSaved(false), 2500)
  }

  /* --- Collections --- */
  const [catRows, setCatRows] = useState(() => homeCategories.map((c) => ({ ...c })))
  const [catSaved, setCatSaved] = useState(false)

  useEffect(() => {
    setCatRows(homeCategories.map((c) => ({ ...c })))
  }, [homeCategories])

  const updateCat = (index, field, value) => {
    setCatRows((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], [field]: value }
      return next
    })
    setCatSaved(false)
  }

  const saveCategories = () => {
    const cleaned = catRows
      .map((r, i) => ({
        id: r.id || `c${i + 1}`,
        name: (r.name || '').trim(),
        desc: (r.desc || '').trim(),
        path: (r.path || '/shop').trim(),
        image: (r.image || '').trim(),
        count: Math.max(0, parseInt(r.count, 10) || 0),
      }))
      .filter((r) => r.name && r.image)
    if (!cleaned.length) {
      toast.error('Ajoutez au moins une collection avec nom et image.')
      return
    }
    setHomeCategories(cleaned)
    setCatSaved(true)
    setTimeout(() => setCatSaved(false), 2500)
  }

  /* --- Nouveautés (IDs produits), 4 emplacements --- */
  const padSlots = (ids) => {
    const a = [...ids].slice(0, 4)
    while (a.length < 4) a.push(null)
    return a
  }

  const [nvSlots, setNvSlots] = useState(() => padSlots(nouveautesProductIds))
  const [nvSaved, setNvSaved] = useState(false)

  useEffect(() => {
    setNvSlots(padSlots(nouveautesProductIds))
  }, [nouveautesProductIds])

  const saveNouveautes = () => {
    const ids = nvSlots.filter((id) => Number.isInteger(id) && id > 0)
    setNouveautesProductIds(ids)
    setNvSaved(true)
    setTimeout(() => setNvSaved(false), 2500)
  }

  return (
    <div className="max-w-3xl space-y-16 pb-12 text-neutral-900 dark:text-neutral-900">
      <div className="bg-amber-50/80 border border-amber-200/80 rounded-sm p-5 text-sm text-neutral-700 leading-relaxed space-y-3">
        <p className="font-medium text-xs tracking-widest uppercase text-gold-700">Comment gérer l&apos;accueil</p>
        <p>
          Ouvrez cette page via le menu à gauche <strong className="text-neutral-800">« Page d&apos;accueil »</strong> ou l&apos;URL{' '}
          <code className="text-gold-700 bg-white border border-neutral-200 px-1.5 py-0.5 text-xs">/admin/accueil</code>.
          Chaque bloc (carrousel, collections, nouveautés) a son propre bouton <strong className="text-neutral-800">Enregistrer</strong> — cliquez-le après vos modifications.
          Les réglages sont enregistrés dans le navigateur (localStorage) sur cet ordinateur.
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-xs border-t border-amber-200/60 pt-3">
          <li>
            <strong className="text-neutral-800">Nos collections</strong> : pour chaque carte, renseignez le nom, le sous-titre, le lien (ex.{' '}
            <code className="text-gold-700">/shop/pulls</code>), importez une <strong className="text-neutral-800">image depuis le disque</strong> et le nombre « articles » affiché. Ajoutez ou retirez des cartes, puis <strong className="text-neutral-800">Enregistrer collections</strong>.
          </li>
          <li>
            <strong className="text-neutral-800">Nouveautés</strong> : choisissez jusqu&apos;à 4 produits dans les listes (les produits viennent de <strong className="text-neutral-800">Produits</strong>). Si tout est sur « Automatique » ou après <strong className="text-neutral-800">Tout en automatique</strong>, la boutique affiche automatiquement les produits marqués nouveauté. Puis <strong className="text-neutral-800">Enregistrer nouveautés</strong>.
          </li>
        </ul>
      </div>

      {/* Hero */}
      <section>
        <div className="mb-8 rounded-sm border border-neutral-200 bg-white px-4 py-3 shadow-sm">
          <h1 className="text-xl font-semibold text-neutral-950 tracking-wide">Images du carrousel (haut de page)</h1>
          <p className="text-neutral-600 text-sm mt-1.5 leading-relaxed">
            Ordre du carrousel : première image = première affichée. Importez chaque visuel depuis votre ordinateur (JPG, PNG, WebP — max 5 Mo). Les données sont enregistrées dans le navigateur.
          </p>
        </div>

        <div className="space-y-4">
          {heroRows.map((row, i) => (
            <div key={row.id || i} className="bg-white border border-neutral-200 p-4 flex flex-col sm:flex-row gap-4 shadow-sm">
              <div className="w-full sm:w-28 h-36 bg-neutral-50 border border-neutral-200 flex-shrink-0 overflow-hidden flex items-center justify-center">
                {row.src ? (
                  <img src={row.src} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none' }} />
                ) : (
                  <ImageIcon className="text-neutral-400" size={28} />
                )}
              </div>
              <div className="flex-1 space-y-2 min-w-0">
                <label className="block text-[10px] uppercase tracking-wider text-neutral-600">Image {i + 1} — fichier</label>
                <label className="flex items-center gap-2 cursor-pointer w-full border border-dashed border-neutral-300 bg-neutral-50 px-3 py-2.5 hover:border-gold-400 hover:bg-amber-50/50 transition-colors">
                  <Upload size={14} className="text-gold-600 flex-shrink-0" />
                  <span className="text-xs text-neutral-600 truncate">Choisir une image…</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,image/*"
                    className="sr-only"
                    onChange={async (e) => {
                      const file = e.target.files?.[0]
                      e.target.value = ''
                      if (!file) return
                      try {
                        const dataUrl = await readImageFile(file)
                        updateHero(i, 'src', dataUrl)
                        toast.success('Image chargée')
                      } catch (err) {
                        if (err.message === 'IMAGE_TYPE') toast.error('Choisissez un fichier image (JPG, PNG, WebP…)')
                        else if (err.message === 'IMAGE_SIZE') toast.error('Image trop volumineuse (max 5 Mo)')
                        else toast.error('Lecture du fichier impossible')
                      }
                    }}
                  />
                </label>
                {row.src && (
                  <p className="text-[10px] text-emerald-600">Image enregistrée (aperçu à gauche)</p>
                )}
                <label className="block text-[10px] uppercase tracking-wider text-neutral-600">Texte alternatif</label>
                <input
                  type="text"
                  value={row.alt}
                  onChange={(e) => updateHero(i, 'alt', e.target.value)}
                  className="w-full bg-white border border-neutral-200 text-neutral-900 text-xs px-3 py-2 focus:outline-none focus:border-gold-500"
                />
                <button type="button" onClick={() => setHeroRows((p) => p.filter((_, j) => j !== i))} className="text-[11px] text-red-400/90 hover:text-red-300">
                  Retirer
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 mt-6">
          <button type="button" onClick={() => setHeroRows((p) => [...p, { id: `h${Date.now()}`, src: '', alt: '' }])} className="px-4 py-2 border border-neutral-200 text-neutral-700 text-xs hover:bg-neutral-50">
            + Ajouter une image
          </button>
          <button
            type="button"
            onClick={() => {
              resetHeroSlides()
              setHeroRows(DEFAULT_HERO_SLIDES.map((s) => ({ ...s })))
            }}
            className="inline-flex items-center gap-2 px-4 py-2 border border-neutral-200 text-neutral-600 text-xs hover:text-neutral-900 hover:bg-neutral-50"
          >
            <RotateCcw size={14} /> Réinitialiser images
          </button>
          <button type="button" onClick={saveHero} className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-gold-600 to-gold-500 text-white text-xs font-medium">
            <Save size={14} /> Enregistrer le carrousel
          </button>
          {heroSaved && <span className="text-green-500 text-xs self-center">Enregistré.</span>}
        </div>
      </section>

      {/* Collections */}
      <section>
        <div className="mb-8 rounded-sm border border-neutral-200 bg-white px-4 py-3 shadow-sm flex items-start gap-3">
          <LayoutGrid size={20} className="text-gold-600 flex-shrink-0 mt-0.5" aria-hidden />
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-neutral-950 tracking-wide">Bloc « Nos collections »</h2>
            <p className="text-neutral-600 text-sm mt-1.5 leading-relaxed">
              Titres, textes, lien (chemin boutique) et image importée depuis le disque pour chaque carte.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {catRows.map((row, i) => (
            <div key={row.id || i} className="bg-white border border-neutral-200 p-4 space-y-2 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] uppercase text-neutral-600 mb-1">Nom</label>
                  <input type="text" value={row.name} onChange={(e) => updateCat(i, 'name', e.target.value)} className="w-full bg-white border border-neutral-200 text-neutral-900 text-xs px-3 py-2 focus:outline-none focus:border-gold-500" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-neutral-600 mb-1">Sous-titre</label>
                  <input type="text" value={row.desc} onChange={(e) => updateCat(i, 'desc', e.target.value)} className="w-full bg-white border border-neutral-200 text-neutral-900 text-xs px-3 py-2 focus:outline-none focus:border-gold-500" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase text-neutral-600 mb-1">Lien (ex. /shop/pulls)</label>
                <input type="text" value={row.path} onChange={(e) => updateCat(i, 'path', e.target.value)} className="w-full bg-white border border-neutral-200 text-neutral-900 text-xs px-3 py-2 focus:outline-none focus:border-gold-500" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase text-neutral-600 mb-1">Image de la carte</label>
                  <div className="flex flex-col sm:flex-row gap-3 sm:items-start">
                    <div className="w-full sm:w-32 h-28 bg-neutral-50 border border-neutral-200 flex-shrink-0 overflow-hidden flex items-center justify-center">
                      {row.image ? (
                        <img src={row.image} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none' }} />
                      ) : (
                        <ImageIcon className="text-neutral-400" size={24} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer w-full border border-dashed border-neutral-300 bg-neutral-50 px-3 py-2.5 hover:border-gold-400 hover:bg-amber-50/50 transition-colors">
                        <Upload size={14} className="text-gold-600 flex-shrink-0" />
                        <span className="text-xs text-neutral-600 truncate">Importer une image…</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif,image/*"
                          className="sr-only"
                          onChange={async (e) => {
                            const file = e.target.files?.[0]
                            e.target.value = ''
                            if (!file) return
                            try {
                              const dataUrl = await readImageFile(file)
                              updateCat(i, 'image', dataUrl)
                              toast.success('Image de la collection chargée')
                            } catch (err) {
                              if (err.message === 'IMAGE_TYPE') toast.error('Choisissez un fichier image')
                              else if (err.message === 'IMAGE_SIZE') toast.error('Image trop volumineuse (max 5 Mo)')
                              else toast.error('Lecture du fichier impossible')
                            }
                          }}
                        />
                      </label>
                      {row.image && (
                        <p className="text-[10px] text-emerald-600">Image prête (enregistrez pour appliquer)</p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="sm:col-span-2 sm:max-w-xs">
                  <label className="block text-[10px] uppercase text-neutral-600 mb-1">Nombre affiché (articles)</label>
                  <input type="number" min={0} value={row.count} onChange={(e) => updateCat(i, 'count', e.target.value)} className="w-full bg-white border border-neutral-200 text-neutral-900 text-xs px-3 py-2 focus:outline-none focus:border-gold-500" />
                </div>
              </div>
              <button type="button" onClick={() => setCatRows((p) => p.filter((_, j) => j !== i))} className="text-[11px] text-red-400/90 hover:text-red-300">
                Retirer cette carte
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 mt-6">
          <button
            type="button"
            onClick={() => setCatRows((p) => [...p, { id: `c${Date.now()}`, name: '', desc: '', path: '/shop', image: '', count: 0 }])}
            className="px-4 py-2 border border-neutral-200 text-neutral-700 text-xs hover:bg-neutral-50"
          >
            + Ajouter une collection
          </button>
          <button
            type="button"
            onClick={() => {
              resetHomeCategories()
              setCatRows(DEFAULT_HOME_CATEGORIES.map((c) => ({ ...c })))
            }}
            className="inline-flex items-center gap-2 px-4 py-2 border border-neutral-200 text-neutral-600 text-xs hover:text-neutral-900 hover:bg-neutral-50"
          >
            <RotateCcw size={14} /> Réinitialiser collections
          </button>
          <button type="button" onClick={saveCategories} className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-gold-600 to-gold-500 text-white text-xs font-medium">
            <Save size={14} /> Enregistrer collections
          </button>
          {catSaved && <span className="text-green-500 text-xs self-center">Enregistré.</span>}
        </div>
      </section>

      {/* Nouveautés */}
      <section>
        <div className="mb-8 rounded-sm border border-neutral-200 bg-white px-4 py-3 shadow-sm flex items-start gap-3">
          <Sparkles size={20} className="text-gold-600 flex-shrink-0 mt-0.5" aria-hidden />
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-neutral-950 tracking-wide">Bloc « Nouveautés »</h2>
            <p className="text-neutral-600 text-sm mt-1.5 leading-relaxed">
              Choisissez jusqu&apos;à 4 produits par leur ID (voir liste produits). Laissez vide ou enregistrez sans sélection : affichage automatique des produits marqués nouveauté.
            </p>
          </div>
        </div>

        <div className="bg-white border border-neutral-200 p-4 space-y-3 shadow-sm">
          {nvSlots.map((val, i) => (
            <div key={i} className="flex flex-col sm:flex-row sm:items-center gap-2">
              <span className="text-[10px] uppercase text-neutral-600 w-24 shrink-0">Produit {i + 1}</span>
              <select
                className="flex-1 bg-white border border-neutral-200 text-neutral-900 text-xs px-3 py-2 focus:outline-none focus:border-gold-500"
                value={val == null ? '' : String(val)}
                onChange={(e) => {
                  const v = e.target.value
                  const n = v === '' ? null : parseInt(v, 10)
                  setNvSlots((prev) => {
                    const next = [...prev]
                    next[i] = Number.isInteger(n) ? n : null
                    return next
                  })
                  setNvSaved(false)
                }}
              >
                <option value="">— Automatique / aucun —</option>
                {allProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.id} — {p.name}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 mt-6">
          <button
            type="button"
            onClick={() => {
              resetNouveautesProductIds()
              setNvSlots([null, null, null, null])
              setNvSaved(false)
            }}
            className="inline-flex items-center gap-2 px-4 py-2 border border-neutral-200 text-neutral-600 text-xs hover:text-neutral-900 hover:bg-neutral-50"
          >
            <RotateCcw size={14} /> Tout en automatique
          </button>
          <button type="button" onClick={saveNouveautes} className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-gold-600 to-gold-500 text-white text-xs font-medium">
            <Save size={14} /> Enregistrer nouveautés
          </button>
          {nvSaved && <span className="text-green-500 text-xs self-center">Enregistré.</span>}
        </div>
      </section>
    </div>
  )
}
