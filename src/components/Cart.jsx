import React, { useState } from 'react'
import { X, Plus, Minus, ShoppingBasket, ArrowRight, ArrowLeft } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { TUNISIA_GOVERNORATES } from '../constants/tunisia'
import toast from 'react-hot-toast'
import { resolveProductColor } from '../config/productColors'
import ColorSwatch from './ColorSwatch'

const emptyCheckout = {
  prenom: '',
  nom: '',
  address: '',
  city: '',
  governorate: '',
  phone: '',
}

export default function Cart() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    removeFromCart,
    updateQty,
    cartTotal,
    cartShippingTotal,
    cartGrandTotal,
    placeOrder,
    getCartLineSubtotal,
    cartTshirtQty,
  } = useStore()
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [form, setForm] = useState(emptyCheckout)

  const openCheckout = () => {
    setForm(emptyCheckout)
    setCheckoutOpen(true)
  }

  const closeCheckout = () => {
    setCheckoutOpen(false)
  }

  const handleSubmitOrder = (e) => {
    e.preventDefault()
    if (!form.governorate) {
      toast.error('Choisissez un gouvernorat')
      return
    }
    const digits = form.phone.replace(/\D/g, '')
    if (digits.length !== 8) {
      toast.error('Le téléphone doit contenir exactement 8 chiffres')
      return
    }
    const ok = placeOrder(
      {
        prenom: form.prenom,
        nom: form.nom,
        address: form.address,
        city: form.city,
        governorate: form.governorate,
        phone: digits,
      },
      cart
    )
    if (ok) {
      toast.success('Commande enregistrée ! Nous vous contacterons bientôt.')
      setCheckoutOpen(false)
      setForm(emptyCheckout)
      setCartOpen(false)
    }
  }

  if (!cartOpen) return null

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 dark:bg-black/70"
        onClick={() => {
          if (!checkoutOpen) setCartOpen(false)
        }}
      />

      <div className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white border-l border-neutral-200 z-50 flex flex-col shadow-2xl animate-slide-up dark:bg-[#0f0f0f] dark:border-[#1a1a1a]">
        <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-200 dark:border-[#1a1a1a]">
          <div>
            <h2 className="text-lg font-light tracking-[0.2em] uppercase text-neutral-900 dark:text-white">
              {checkoutOpen ? 'Livraison' : 'Mon Panier'}
            </h2>
            <p className="text-xs text-neutral-500 dark:text-gray-500 mt-0.5">
              {checkoutOpen ? 'Renseignez vos coordonnées' : `${cart.length} article${cart.length !== 1 ? 's' : ''}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {checkoutOpen && (
              <button
                type="button"
                onClick={closeCheckout}
                className="text-neutral-500 hover:text-neutral-900 dark:text-gray-400 dark:hover:text-white transition-colors p-1"
                title="Retour au panier"
              >
                <ArrowLeft size={20} />
              </button>
            )}
            <button
              onClick={() => {
                setCheckoutOpen(false)
                setCartOpen(false)
              }}
              className="text-neutral-500 hover:text-neutral-900 dark:text-gray-400 dark:hover:text-white transition-colors p-1"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {!checkoutOpen && (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                  <ShoppingBasket size={48} className="text-neutral-300 dark:text-gray-700" strokeWidth={1.25} />
                  <p className="text-neutral-600 dark:text-gray-500 text-sm tracking-wide">Votre panier est vide</p>
                  <button
                    onClick={() => setCartOpen(false)}
                    className="btn-outline-gold text-xs"
                  >
                    Continuer mes achats
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={`${item.id}-${item.size}-${item.color}`} className="flex gap-4 pb-4 border-b border-neutral-200 dark:border-[#1a1a1a]">
                    <div className="w-20 h-20 bg-neutral-100 overflow-hidden flex-shrink-0 dark:bg-[#1a1a1a] flex items-center justify-center">
                      <img src={item.image} alt={item.name} className="max-w-full max-h-full w-auto h-auto object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-neutral-900 truncate dark:text-white">{item.name}</h4>
                      <div className="flex gap-3 mt-1">
                        {item.size && <span className="text-xs text-neutral-500 dark:text-gray-500">Taille: {item.size}</span>}
                        {item.color && (
                          <span className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-gray-500 flex-wrap">
                            <span>Couleur:</span>
                            <ColorSwatch token={item.color} sizeClass="w-3.5 h-3.5" />
                            <span className="text-neutral-600 dark:text-gray-400">{resolveProductColor(item.color).label}</span>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-2 border border-neutral-300 dark:border-[#2a2a2a]">
                          <button
                            onClick={() => updateQty(item.id, item.size, item.color, item.qty - 1)}
                            className="w-7 h-7 flex items-center justify-center text-neutral-500 hover:text-gold-600 hover:bg-neutral-100 dark:text-gray-400 dark:hover:text-gold-400 dark:hover:bg-[#1a1a1a] transition-colors"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="text-sm w-6 text-center text-neutral-900 dark:text-white">{item.qty}</span>
                          <button
                            onClick={() => updateQty(item.id, item.size, item.color, item.qty + 1)}
                            className="w-7 h-7 flex items-center justify-center text-neutral-500 hover:text-gold-600 hover:bg-neutral-100 dark:text-gray-400 dark:hover:text-gold-400 dark:hover:bg-[#1a1a1a] transition-colors"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <div className="text-right">
                          <span className="text-gold-600 dark:text-gold-400 font-semibold">
                            {getCartLineSubtotal(item).toFixed(0)} DT
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        removeFromCart(item.id, item.size, item.color)
                        toast.success('Article retiré du panier')
                      }}
                      className="text-neutral-400 hover:text-red-500 dark:text-gray-600 dark:hover:text-red-400 transition-colors self-start mt-1"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="px-6 py-6 border-t border-neutral-200 dark:border-[#1a1a1a] space-y-3">
                {cartTshirtQty > 0 && (
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-500/90 leading-snug bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-900/60 px-3 py-2">
                    Lot T-shirts : tarif dégressif appliqué sur {cartTshirtQty} pièce
                    {cartTshirtQty > 1 ? 's' : ''} (1→34, 2→60, 3→78, 4→100 DT).
                  </p>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-600 dark:text-gray-400">Sous-total articles</span>
                  <span className="text-neutral-900 dark:text-white tabular-nums">{cartTotal.toFixed(0)} DT</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-600 dark:text-gray-400">Frais de livraison</span>
                  <span className="text-neutral-900 dark:text-white tabular-nums">{cartShippingTotal.toFixed(0)} DT</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-neutral-200 dark:border-[#1a1a1a]">
                  <span className="text-neutral-600 dark:text-gray-400 text-sm tracking-wide uppercase font-medium">Total</span>
                  <span className="text-xl font-light gold-text tabular-nums">{cartGrandTotal.toFixed(0)} DT</span>
                </div>
                <button type="button" onClick={openCheckout} className="btn-gold w-full flex items-center justify-center gap-2">
                  Passer la commande <ArrowRight size={14} />
                </button>
                <button
                  onClick={() => setCartOpen(false)}
                  className="btn-outline-gold w-full text-center"
                >
                  Continuer mes achats
                </button>
              </div>
            )}
          </>
        )}

        {checkoutOpen && (
          <form onSubmit={handleSubmitOrder} className="flex-1 flex flex-col min-h-0 overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-neutral-500 dark:text-gray-500 block mb-1">Prénom *</label>
                  <input
                    required
                    value={form.prenom}
                    onChange={(e) => setForm((f) => ({ ...f, prenom: e.target.value }))}
                    className="input-dark text-sm py-2.5"
                    placeholder="Prénom"
                    autoComplete="given-name"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-neutral-500 dark:text-gray-500 block mb-1">Nom *</label>
                  <input
                    required
                    value={form.nom}
                    onChange={(e) => setForm((f) => ({ ...f, nom: e.target.value }))}
                    className="input-dark text-sm py-2.5"
                    placeholder="Nom"
                    autoComplete="family-name"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-wider text-neutral-500 dark:text-gray-500 block mb-1">Gouvernorat *</label>
                <select
                  required
                  value={form.governorate}
                  onChange={(e) => setForm((f) => ({ ...f, governorate: e.target.value }))}
                  className="input-dark text-sm py-2.5 appearance-none cursor-pointer"
                >
                  <option value="">— Choisir —</option>
                  {TUNISIA_GOVERNORATES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-wider text-neutral-500 dark:text-gray-500 block mb-1">Ville *</label>
                <input
                  required
                  value={form.city}
                  onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                  className="input-dark text-sm py-2.5"
                  placeholder="Ville"
                  autoComplete="address-level2"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-wider text-neutral-500 dark:text-gray-500 block mb-1">Adresse complète *</label>
                <textarea
                  required
                  rows={3}
                  value={form.address}
                  onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                  className="input-dark text-sm resize-none py-2.5"
                  placeholder="Rue, numéro, immeuble, étage…"
                  autoComplete="street-address"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-wider text-neutral-500 dark:text-gray-500 block mb-1">Téléphone *</label>
                <input
                  required
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  value={form.phone}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, '').slice(0, 8)
                    setForm((f) => ({ ...f, phone: v }))
                  }}
                  className="input-dark text-sm py-2.5 tracking-widest"
                  placeholder="12345678"
                  autoComplete="tel-national"
                />
                <p className="text-[10px] text-neutral-400 dark:text-gray-600 mt-1">8 chiffres (numéro tunisien)</p>
              </div>

              <div className="mt-4 p-4 bg-neutral-50 border border-neutral-200 dark:bg-[#141414] dark:border-[#2a2a2a] space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-600 dark:text-gray-400">Sous-total articles</span>
                  <span className="tabular-nums">{cartTotal.toFixed(0)} DT</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-600 dark:text-gray-400">Frais de livraison</span>
                  <span className="tabular-nums">{cartShippingTotal.toFixed(0)} DT</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-neutral-200 dark:border-[#2a2a2a]">
                  <span className="text-sm font-medium uppercase tracking-wider text-neutral-800 dark:text-gray-200">Total à payer</span>
                  <span className="text-xl font-semibold gold-text tabular-nums">{cartGrandTotal.toFixed(0)} DT</span>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-neutral-200 dark:border-[#1a1a1a] space-y-2 flex-shrink-0">
              <button type="submit" className="btn-gold w-full flex items-center justify-center gap-2">
                Confirmer la commande <ArrowRight size={14} />
              </button>
              <button type="button" onClick={closeCheckout} className="btn-outline-gold w-full text-center">
                Retour au panier
              </button>
            </div>
          </form>
        )}
      </div>
    </>
  )
}
