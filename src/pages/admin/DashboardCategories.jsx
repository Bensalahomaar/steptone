import React, { useState, useEffect } from 'react'
import { Plus, Trash2, Save, RotateCcw } from 'lucide-react'
import toast from 'react-hot-toast'
import { useStore } from '../../context/StoreContext'
import { DEFAULT_CATEGORY_TREE } from '../../config/categoryTree'

function slugify(s) {
  return String(s || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'categorie'
}

function cloneTree(t) {
  return JSON.parse(JSON.stringify(t || { families: [] }))
}

export default function DashboardCategories() {
  const { categoryTree, setCategoryTree, resetCategoryTree } = useStore()
  const [draft, setDraft] = useState(() => cloneTree(categoryTree))
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    setDraft(cloneTree(categoryTree))
    setDirty(false)
  }, [categoryTree])

  const save = () => {
    const famSlugs = new Set()
    const subSlugs = new Set()
    for (const f of draft.families || []) {
      const fs = String(f.slug || '').trim()
      if (!fs) {
        toast.error('Chaque famille doit avoir un identifiant (slug).')
        return
      }
      if (famSlugs.has(fs)) {
        toast.error(`Slug famille en double : ${fs}`)
        return
      }
      famSlugs.add(fs)
      if (!(f.subs || []).length) {
        toast.error(`La famille « ${f.label || fs} » doit avoir au moins une sous-catégorie.`)
        return
      }
      for (const s of f.subs || []) {
        const ss = String(s.slug || '').trim()
        if (!ss) {
          toast.error('Chaque sous-catégorie doit avoir un identifiant (slug).')
          return
        }
        if (subSlugs.has(ss)) {
          toast.error(`Slug sous-catégorie en double (unique sur tout le site) : ${ss}`)
          return
        }
        subSlugs.add(ss)
      }
    }
    if (!(draft.families || []).length) {
      toast.error('Ajoutez au moins une famille.')
      return
    }
    setCategoryTree(draft)
    setDirty(false)
    toast.success('Catégories enregistrées')
  }

  const revert = () => {
    setDraft(cloneTree(categoryTree))
    setDirty(false)
  }

  const factoryReset = () => {
    if (!window.confirm('Réinitialiser l’arborescence par défaut (Chaussures H/F / Vêtements) ?')) return
    resetCategoryTree()
    setDraft(cloneTree(DEFAULT_CATEGORY_TREE))
    setDirty(false)
    toast.success('Arborescence par défaut restaurée')
  }

  const addFamily = () => {
    setDraft((d) => ({
      families: [
        ...(d.families || []),
        {
          slug: `famille-${Date.now()}`,
          label: 'Nouvelle famille',
          subs: [{ slug: `sous-${Date.now()}`, label: 'Sous-catégorie' }],
        },
      ],
    }))
    setDirty(true)
  }

  const removeFamily = (fi) => {
    setDraft((d) => ({
      families: (d.families || []).filter((_, i) => i !== fi),
    }))
    setDirty(true)
  }

  const updateFamily = (fi, patch) => {
    setDraft((d) => {
      const families = [...(d.families || [])]
      families[fi] = { ...families[fi], ...patch }
      return { families }
    })
    setDirty(true)
  }

  const addSub = (fi) => {
    setDraft((d) => {
      const families = [...(d.families || [])]
      const f = { ...families[fi], subs: [...(families[fi].subs || [])] }
      f.subs.push({ slug: `sous-${Date.now()}`, label: 'Sous-catégorie' })
      families[fi] = f
      return { families }
    })
    setDirty(true)
  }

  const removeSub = (fi, si) => {
    setDraft((d) => {
      const families = [...(d.families || [])]
      const f = { ...families[fi], subs: (families[fi].subs || []).filter((_, j) => j !== si) }
      families[fi] = f
      return { families }
    })
    setDirty(true)
  }

  const updateSub = (fi, si, patch) => {
    setDraft((d) => {
      const families = [...(d.families || [])]
      const subs = [...(families[fi].subs || [])]
      subs[si] = { ...subs[si], ...patch }
      families[fi] = { ...families[fi], subs }
      return { families }
    })
    setDirty(true)
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-light tracking-wide text-neutral-900">Catégories boutique</h1>
          <p className="text-neutral-500 text-sm mt-1">
            Familles (barre de navigation) et sous-catégories. Chaque produit doit avoir une famille et une sous-catégorie.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={factoryReset} className="btn-outline-gold text-xs py-2 px-3 flex items-center gap-1.5">
            <RotateCcw size={14} />
            Défaut
          </button>
          <button type="button" onClick={revert} disabled={!dirty} className="px-3 py-2 text-xs border border-neutral-200 text-neutral-600 disabled:opacity-40">
            Annuler
          </button>
          <button type="button" onClick={save} className="btn-gold text-xs py-2 px-4 flex items-center gap-1.5">
            <Save size={14} />
            Enregistrer
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {(draft.families || []).map((fam, fi) => (
          <div key={fi} className="bg-white border border-neutral-200 p-5 shadow-sm">
            <div className="flex flex-col sm:flex-row gap-4 sm:items-end justify-between mb-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                <div>
                  <label className="text-[10px] tracking-wider uppercase text-neutral-500 mb-1 block">Nom affiché (famille)</label>
                  <input
                    className="input-dark text-sm"
                    value={fam.label || ''}
                    onChange={(e) => {
                      const label = e.target.value
                      updateFamily(fi, { label, slug: fam.slug && fam.slug.length > 2 ? fam.slug : slugify(label) })
                    }}
                  />
                </div>
                <div>
                  <label className="text-[10px] tracking-wider uppercase text-neutral-500 mb-1 block">Slug URL (ex. chaussures)</label>
                  <input
                    className="input-dark text-xs font-mono"
                    value={fam.slug || ''}
                    onChange={(e) => updateFamily(fi, { slug: slugify(e.target.value) })}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeFamily(fi)}
                className="text-red-600 hover:text-red-800 text-xs flex items-center gap-1"
              >
                <Trash2 size={14} />
                Supprimer famille
              </button>
            </div>

            <p className="text-[10px] uppercase tracking-wider text-gold-700 mb-2">Sous-catégories</p>
            <div className="space-y-3">
              {(fam.subs || []).map((sub, si) => (
                <div key={si} className="flex flex-col sm:flex-row gap-3 sm:items-end pl-3 border-l-2 border-gold-500/40">
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-neutral-500 mb-1 block">Nom</label>
                      <input
                        className="input-dark text-sm"
                        value={sub.label || ''}
                        onChange={(e) => {
                          const label = e.target.value
                          updateSub(fi, si, { label, slug: sub.slug && sub.slug.length > 2 ? sub.slug : slugify(label) })
                        }}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-neutral-500 mb-1 block">Slug (unique)</label>
                      <input
                        className="input-dark text-xs font-mono"
                        value={sub.slug || ''}
                        onChange={(e) => updateSub(fi, si, { slug: slugify(e.target.value) })}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSub(fi, si)}
                    className="text-neutral-500 hover:text-red-600 p-1"
                    title="Retirer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => addSub(fi)} className="mt-3 text-xs text-gold-700 flex items-center gap-1 hover:underline">
              <Plus size={14} />
              Ajouter une sous-catégorie
            </button>
          </div>
        ))}
      </div>

      <button type="button" onClick={addFamily} className="btn-outline-gold flex items-center gap-2 text-sm">
        <Plus size={16} />
        Ajouter une famille
      </button>
    </div>
  )
}
