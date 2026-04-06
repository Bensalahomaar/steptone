import React, { useMemo, useState } from 'react'
import { Search, Users, Mail, Phone, MapPin, ShoppingBag, Star, Receipt } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { aggregateCustomersFromOrders, orderRevenue } from '../../utils/adminAnalytics'

export default function DashboardCustomers() {
  const { orders } = useStore()
  const [search, setSearch] = useState('')
  const [filterVip, setFilterVip] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState(null)

  const customers = useMemo(() => {
    const list = aggregateCustomersFromOrders(orders)
    return list.sort((a, b) => {
      const da = a.lastOrder || ''
      const db = b.lastOrder || ''
      return db.localeCompare(da)
    })
  }, [orders])

  const totals = useMemo(() => {
    const nonCancelled = orders.filter((o) => o.status !== 'annulé')
    const totalRevenue = nonCancelled.reduce((s, o) => s + orderRevenue(o), 0)
    const avgOrder = nonCancelled.length ? Math.round(totalRevenue / nonCancelled.length) : 0
    const vipCount = customers.filter((c) => c.isVip).length
    return { totalRevenue, avgOrder, vipCount }
  }, [orders, customers])

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase().trim()
    const matchSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      (c.email && c.email.toLowerCase().includes(q)) ||
      (c.city && c.city.toLowerCase().includes(q)) ||
      (c.phone && c.phone.includes(q))
    const matchVip = !filterVip || c.isVip
    return matchSearch && matchVip
  })

  return (
    <div className="space-y-6 text-neutral-900 dark:text-neutral-900">
      <div>
        <h1 className="text-2xl font-light tracking-wide text-neutral-900">Clients</h1>
        <p className="text-gray-500 text-sm mt-1">
          {customers.length} client{customers.length > 1 ? 's' : ''} identifié{customers.length > 1 ? 's' : ''}{' '}
          à partir des commandes
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total clients', value: customers.length, icon: Users, color: 'text-neutral-900', bg: 'bg-neutral-100' },
          { label: 'Clients VIP', value: totals.vipCount, icon: Star, color: 'text-gold-600', bg: 'bg-gold-50' },
          {
            label: 'CA généré',
            value: `${totals.totalRevenue.toLocaleString('fr-FR')} DT`,
            icon: ShoppingBag,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50',
          },
          {
            label: 'Panier moyen',
            value: `${totals.avgOrder.toLocaleString('fr-FR')} DT`,
            icon: Receipt,
            color: 'text-blue-600',
            bg: 'bg-blue-50',
          },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white border border-neutral-200 p-4 shadow-sm">
            <div className={`w-8 h-8 ${bg} flex items-center justify-center mb-3`}>
              <Icon size={15} className={color} />
            </div>
            <p className={`text-xl font-light ${color}`}>{value}</p>
            <p className="text-gray-600 text-xs mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
          <input
            type="text"
            placeholder="Rechercher un client..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-dark pl-9 text-sm"
          />
        </div>
        <button
          type="button"
          onClick={() => setFilterVip(!filterVip)}
          className={`flex items-center gap-2 px-4 py-2 text-xs border transition-colors ${
            filterVip ? 'border-gold-500 text-gold-700 bg-gold-50' : 'border-neutral-200 text-neutral-600 hover:border-gold-300'
          }`}
        >
          <Star size={13} className={filterVip ? 'fill-gold-400 text-gold-400' : ''} />
          Clients VIP uniquement
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((customer) => (
          <div
            key={customer.id}
            role="button"
            tabIndex={0}
            onClick={() => setSelectedCustomer(customer)}
            onKeyDown={(e) => e.key === 'Enter' && setSelectedCustomer(customer)}
            className={`bg-white border p-5 cursor-pointer hover:border-gold-400 transition-all duration-200 hover:bg-neutral-50 shadow-sm ${
              customer.isVip ? 'border-gold-300' : 'border-neutral-200'
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 bg-gradient-to-br from-gold-700 to-gold-500 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                  {customer.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-neutral-900 truncate">{customer.name}</p>
                  <p className="text-xs text-neutral-500 mt-0.5 truncate">{customer.email || '—'}</p>
                </div>
              </div>
              {customer.isVip && (
                <div className="flex items-center gap-1 bg-gold-50 border border-gold-200 px-2 py-0.5 flex-shrink-0">
                  <Star size={9} className="fill-gold-600 text-gold-600" />
                  <span className="text-[9px] text-gold-700 font-bold tracking-widest uppercase">VIP</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-neutral-50 border border-neutral-200 p-3">
                <p className="text-lg font-light text-neutral-900">{customer.orders}</p>
                <p className="text-[10px] text-neutral-500 mt-0.5">Commandes</p>
              </div>
              <div className="bg-neutral-50 border border-neutral-200 p-3">
                <p className="text-lg font-light text-gold-600">{customer.totalSpent.toLocaleString('fr-FR')} DT</p>
                <p className="text-[10px] text-gray-600 mt-0.5">Total dépensé</p>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-neutral-600">
              <div className="flex items-center gap-2">
                <MapPin size={11} className="text-neutral-500 flex-shrink-0" />
                <span className="truncate">{customer.city || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={11} className="text-neutral-500 flex-shrink-0" />
                <span className="truncate">{customer.phone || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShoppingBag size={11} className="text-neutral-500 flex-shrink-0" />
                Dernière commande: {customer.lastOrder || '—'}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-16 text-center bg-white border border-neutral-200 shadow-sm">
          <Users size={40} className="text-neutral-400 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Aucun client trouvé</p>
        </div>
      )}

      {selectedCustomer && (
        <>
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" onClick={() => setSelectedCustomer(null)} />
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white border border-neutral-200 w-full max-w-md shadow-2xl">
              <div className="p-6 border-b border-neutral-200">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-gold-700 to-gold-500 flex items-center justify-center text-white text-xl font-semibold">
                    {selectedCustomer.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-neutral-900 font-medium">{selectedCustomer.name}</h3>
                      {selectedCustomer.isVip && (
                        <span className="text-[9px] bg-gold-50 text-gold-700 px-1.5 py-0.5 border border-gold-200 font-bold tracking-wider">
                          VIP
                        </span>
                      )}
                    </div>
                    <p className="text-neutral-500 text-sm mt-0.5">{selectedCustomer.email || '—'}</p>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-neutral-50 border border-neutral-200 p-4">
                    <p className="text-2xl font-light text-neutral-900">{selectedCustomer.orders}</p>
                    <p className="text-xs text-neutral-500 mt-1">Commandes totales</p>
                  </div>
                  <div className="bg-neutral-50 border border-neutral-200 p-4">
                    <p className="text-2xl font-light text-gold-600">{selectedCustomer.totalSpent.toLocaleString('fr-FR')}</p>
                    <p className="text-xs text-gray-600 mt-1">DT dépensés</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {[
                    { icon: Phone, label: 'Téléphone', value: selectedCustomer.phone || '—' },
                    { icon: MapPin, label: 'Ville', value: selectedCustomer.city || '—' },
                    { icon: Mail, label: 'Email', value: selectedCustomer.email || '—' },
                    { icon: ShoppingBag, label: 'Dernière commande', value: selectedCustomer.lastOrder || '—' },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-center justify-between py-2 border-b border-neutral-100 gap-2">
                      <div className="flex items-center gap-2 text-neutral-500">
                        <Icon size={13} />
                        <span className="text-xs">{label}</span>
                      </div>
                      <span className="text-xs text-neutral-900 text-right break-all">{value}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3 pt-2">
                  {selectedCustomer.email ? (
                    <a href={`mailto:${selectedCustomer.email}`} className="btn-gold flex-1 flex items-center justify-center gap-2 text-xs">
                      <Mail size={13} />
                      Contacter
                    </a>
                  ) : (
                    <span className="flex-1 text-center text-xs text-neutral-400 py-3">Pas d&apos;email</span>
                  )}
                  <button type="button" onClick={() => setSelectedCustomer(null)} className="btn-outline-gold px-6 text-xs">
                    Fermer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
