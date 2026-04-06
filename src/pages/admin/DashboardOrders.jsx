import React, { useState, useMemo } from 'react'
import { Search, Eye, X, ChevronDown, ShoppingCart, Trash2, Check } from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { useStore } from '../../context/StoreContext'
import toast from 'react-hot-toast'
import { resolveProductColor } from '../../config/productColors'
import ColorSwatch from '../../components/ColorSwatch'
import { buildMonthlyChartData, ordersByStatusCounts } from '../../utils/adminAnalytics'

const statusColors = {
  livré: { bg: 'bg-emerald-100', text: 'text-emerald-800', dot: 'bg-emerald-500', border: 'border-emerald-200' },
  en_cours: { bg: 'bg-blue-100', text: 'text-blue-800', dot: 'bg-blue-500', border: 'border-blue-200' },
  expédié: { bg: 'bg-amber-100', text: 'text-amber-800', dot: 'bg-amber-500', border: 'border-amber-200' },
  annulé: { bg: 'bg-red-100', text: 'text-red-800', dot: 'bg-red-500', border: 'border-red-200' },
}

const statusLabels = {
  livré: 'Livré',
  en_cours: 'En cours',
  expédié: 'Expédié',
  annulé: 'Annulé',
}

const STATUS_PIE_COLORS = {
  livré: '#10b981',
  expédié: '#f59e0b',
  en_cours: '#3b82f6',
  annulé: '#ef4444',
}

export default function DashboardOrders() {
  const { orders: ordersList, updateOrderStatus, deleteOrder } = useStore()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('tous')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const confirmDeleteOrder = (orderId) => {
    deleteOrder(orderId)
    toast.success('Commande supprimée')
    setDeleteConfirmId(null)
    if (selectedOrder && String(selectedOrder.id) === String(orderId)) setSelectedOrder(null)
  }

  const q = search.toLowerCase().trim()
  const filtered = ordersList.filter((o) => {
    const hay = [
      o.customer,
      o.id,
      o.email,
      o.phone,
      o.city,
      o.governorate,
      o.address,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    const matchSearch = !q || hay.includes(q) || o.id.toLowerCase().includes(q)
    const matchStatus = filterStatus === 'tous' || o.status === filterStatus
    return matchSearch && matchStatus
  })

  const updateStatus = (id, newStatus) => {
    updateOrderStatus(id, newStatus)
    toast.success(`Statut mis à jour: ${statusLabels[newStatus]}`)
    if (selectedOrder?.id === id) setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus } : null))
  }

  const totalRevenue = ordersList.filter((o) => o.status !== 'annulé').reduce((s, o) => s + o.total, 0)
  const delivered = ordersList.filter((o) => o.status === 'livré').length
  const inProgress = ordersList.filter((o) => o.status === 'en_cours').length

  const monthlyData = useMemo(() => buildMonthlyChartData(ordersList, 6), [ordersList])
  const statusCounts = useMemo(() => ordersByStatusCounts(ordersList), [ordersList])
  const statusPieData = useMemo(
    () =>
      (['livré', 'expédié', 'en_cours', 'annulé']).map((k) => ({
        name: statusLabels[k],
        value: statusCounts[k] || 0,
        color: STATUS_PIE_COLORS[k],
        key: k,
      })),
    [statusCounts]
  )

  return (
    <div className="space-y-6 text-neutral-900 dark:text-neutral-900">
      <div>
        <h1 className="text-2xl font-light tracking-wide text-neutral-900">Commandes</h1>
        <p className="text-gray-500 text-sm mt-1">{ordersList.length} commandes au total</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total commandes', value: ordersList.length, color: 'text-neutral-900' },
          { label: 'Livrées', value: delivered, color: 'text-emerald-600' },
          { label: 'En cours', value: inProgress, color: 'text-blue-600' },
          { label: 'CA total', value: `${totalRevenue} DT`, color: 'text-gold-600' },
        ].map(s => (
          <div key={s.label} className="bg-white border border-neutral-200 p-4 shadow-sm">
            <p className={`text-xl font-light ${s.color}`}>{s.value}</p>
            <p className="text-gray-600 text-xs mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-neutral-200 p-5 shadow-sm">
          <h3 className="text-sm font-medium text-neutral-900 mb-1">CA par mois</h3>
          <p className="text-xs text-neutral-500 mb-4">Hors commandes annulées — 6 derniers mois</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
              <XAxis dataKey="month" tick={{ fill: '#525252', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fill: '#525252', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v))}
              />
              <Tooltip
                formatter={(v) => [`${Number(v).toLocaleString('fr-FR')} DT`, 'CA']}
                contentStyle={{ fontSize: '11px', border: '1px solid #e5e5e5' }}
              />
              <Bar dataKey="revenue" fill="#c8860f" radius={[2, 2, 0, 0]} name="CA" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white border border-neutral-200 p-5 shadow-sm">
          <h3 className="text-sm font-medium text-neutral-900 mb-1">Répartition par statut</h3>
          <p className="text-xs text-neutral-500 mb-4">Nombre de commandes</p>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={statusPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={2}
                >
                  {statusPieData.map((e) => (
                    <Cell key={e.key} fill={e.color} stroke="#fff" strokeWidth={1} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v, n) => [v, n]}
                  contentStyle={{ fontSize: '11px', border: '1px solid #e5e5e5' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <ul className="w-full sm:w-40 space-y-2 text-xs">
              {statusPieData.map((e) => (
                <li key={e.key} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: e.color }} />
                    <span className="text-neutral-600 truncate">{e.name}</span>
                  </span>
                  <span className="font-medium text-neutral-900 tabular-nums">{e.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 p-5 shadow-sm">
        <h3 className="text-sm font-medium text-neutral-900 mb-1">Volume de commandes</h3>
        <p className="text-xs text-neutral-500 mb-4">Tous statuts confondus</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={monthlyData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
            <XAxis dataKey="month" tick={{ fill: '#525252', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#525252', fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip formatter={(v) => [v, 'Commandes']} contentStyle={{ fontSize: '11px', border: '1px solid #e5e5e5' }} />
            <Bar dataKey="orders" fill="#94a3b8" radius={[2, 2, 0, 0]} name="Commandes" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
          <input
            type="text"
            placeholder="Rechercher une commande ou un client..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-dark pl-9 text-sm"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['tous', 'en_cours', 'expédié', 'livré', 'annulé'].map(s => {
            const colors = s !== 'tous' ? statusColors[s] : null
            return (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-2 text-xs border transition-colors ${
                  filterStatus === s
                    ? (colors ? `${colors.border} ${colors.text} ${colors.bg}` : 'border-gold-500 text-gold-700 bg-gold-50')
                    : 'border-neutral-200 text-neutral-600 hover:border-neutral-300'
                }`}
              >
                {s === 'tous' ? 'Tous' : statusLabels[s]}
              </button>
            )
          })}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-neutral-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th className="text-left px-5 py-3 text-[10px] tracking-[0.2em] uppercase text-gray-600">Commande</th>
                <th className="text-left px-4 py-3 text-[10px] tracking-[0.2em] uppercase text-gray-600 hidden sm:table-cell">Client</th>
                <th className="text-left px-4 py-3 text-[10px] tracking-[0.2em] uppercase text-gray-600 hidden md:table-cell">Date</th>
                <th className="text-left px-4 py-3 text-[10px] tracking-[0.2em] uppercase text-gray-600 hidden lg:table-cell">Articles</th>
                <th className="text-left px-4 py-3 text-[10px] tracking-[0.2em] uppercase text-gray-600">Total</th>
                <th className="text-left px-4 py-3 text-[10px] tracking-[0.2em] uppercase text-gray-600">Statut</th>
                <th className="text-right px-5 py-3 text-[10px] tracking-[0.2em] uppercase text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filtered.map(order => {
                const s = statusColors[order.status]
                return (
                  <tr key={order.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-5 py-4">
                      <span className="text-xs font-mono text-gold-600">{order.id}</span>
                    </td>
                    <td className="px-4 py-4 hidden sm:table-cell max-w-[200px]">
                      <div>
                        <p className="text-xs text-neutral-900">{order.customer}</p>
                        {order.phone ? (
                          <p className="text-[10px] text-gold-700 mt-0.5 font-mono">{order.phone}</p>
                        ) : null}
                        {order.email ? (
                          <p className="text-[10px] text-neutral-500 mt-0.5 truncate" title={order.email}>{order.email}</p>
                        ) : null}
                        {(order.city || order.governorate) ? (
                          <p className="text-[10px] text-neutral-500 mt-0.5 truncate">
                            {[order.city, order.governorate].filter(Boolean).join(' · ')}
                          </p>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-4 hidden md:table-cell">
                      <span className="text-xs text-neutral-600">{order.date}</span>
                    </td>
                    <td className="px-4 py-4 hidden lg:table-cell max-w-[180px]">
                      <span className="text-xs text-neutral-600">{order.items} article{order.items > 1 ? 's' : ''}</span>
                      {order.lineItems?.length > 0 && (
                        <p className="text-[10px] text-neutral-500 mt-1 line-clamp-2" title={order.lineItems.map((l) => l.name).join(', ')}>
                          {order.lineItems.map((l) => l.name).join(', ')}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-xs font-semibold text-neutral-900">{order.total} DT</span>
                    </td>
                    <td className="px-4 py-4">
                      <div className={`inline-flex items-center gap-1.5 px-2 py-1 ${s.bg} border ${s.border}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                        <span className={`text-[10px] font-medium ${s.text}`}>{statusLabels[order.status]}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="p-1.5 text-neutral-500 hover:text-gold-600 transition-colors"
                          title="Voir détails"
                        >
                          <Eye size={14} />
                        </button>
                        <div className="relative group">
                          <button type="button" className="p-1.5 text-neutral-500 hover:text-blue-600 transition-colors" title="Changer le statut">
                            <ChevronDown size={14} />
                          </button>
                          <div className="absolute right-0 top-8 bg-white border border-neutral-200 z-10 min-w-[140px] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto shadow-xl">
                            {Object.entries(statusLabels).map(([key, label]) => (
                              <button
                                key={key}
                                type="button"
                                onClick={() => updateStatus(order.id, key)}
                                className={`w-full text-left px-3 py-2 text-xs hover:bg-neutral-100 transition-colors ${
                                  order.status === key ? 'text-gold-700 font-medium' : 'text-neutral-600'
                                }`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>
                        {deleteConfirmId === order.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => confirmDeleteOrder(order.id)}
                              className="p-1.5 text-emerald-600 hover:text-emerald-700"
                              title="Confirmer la suppression"
                            >
                              <Check size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(null)}
                              className="p-1.5 text-neutral-500 hover:text-neutral-800"
                              title="Annuler"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(order.id)}
                            className="p-1.5 text-neutral-500 hover:text-red-600 transition-colors"
                            title="Supprimer la commande"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <ShoppingCart size={40} className="text-gray-700 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">Aucune commande trouvée</p>
            </div>
          )}
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <>
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
            onClick={() => {
              setSelectedOrder(null)
              setDeleteConfirmId(null)
            }}
          />
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div
              className="bg-white border border-neutral-200 w-full max-w-3xl my-8 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-5 border-b border-neutral-200">
                <div>
                  <h3 className="text-sm font-medium text-neutral-900">Détails de la commande</h3>
                  <p className="text-xs text-gold-600 mt-0.5 font-mono">{selectedOrder.id}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOrder(null)
                    setDeleteConfirmId(null)
                  }}
                  className="text-neutral-500 hover:text-neutral-900"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-5 space-y-5 max-h-[calc(100vh-8rem)] overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-neutral-50 border border-neutral-200 p-4">
                    <p className="text-[10px] text-neutral-500 tracking-wide uppercase mb-2">Client</p>
                    <p className="text-sm text-neutral-900 font-medium">{selectedOrder.customer}</p>
                    {selectedOrder.phone ? (
                      <p className="text-sm text-gold-700 mt-2">
                        <span className="text-neutral-500 text-xs uppercase tracking-wider mr-2">Tél.</span>
                        <a href={`tel:+216${selectedOrder.phone}`} className="font-mono hover:underline">
                          {selectedOrder.phone}
                        </a>
                      </p>
                    ) : (
                      <p className="text-xs text-neutral-500 mt-2">Téléphone non renseigné</p>
                    )}
                    {selectedOrder.email ? (
                      <p className="text-xs text-neutral-600 mt-2 break-all">
                        <a href={`mailto:${selectedOrder.email}`} className="hover:text-gold-700">
                          {selectedOrder.email}
                        </a>
                      </p>
                    ) : null}
                  </div>
                  <div className="bg-neutral-50 border border-neutral-200 p-4">
                    <p className="text-[10px] text-neutral-500 tracking-wide uppercase mb-2">Date</p>
                    <p className="text-sm text-neutral-900">{selectedOrder.date}</p>
                  </div>
                </div>

                <div className="bg-neutral-50 border border-neutral-200 p-4">
                  <p className="text-[10px] text-neutral-500 tracking-wide uppercase mb-2">Adresse de livraison complète</p>
                  {selectedOrder.address ? (
                    <p className="text-sm text-neutral-800 leading-relaxed whitespace-pre-wrap">{selectedOrder.address}</p>
                  ) : (
                    <p className="text-xs text-neutral-500">—</p>
                  )}
                  <p className="text-sm text-neutral-600 mt-2">
                    {[selectedOrder.city, selectedOrder.governorate].filter(Boolean).join(' · ') || '—'}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-neutral-500 tracking-wide uppercase mb-3">Produits commandés</p>
                  {selectedOrder.lineItems && selectedOrder.lineItems.length > 0 ? (
                    <div className="overflow-x-auto border border-neutral-200 rounded-sm">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-neutral-50 border-b border-neutral-200 text-left text-[10px] uppercase tracking-wider text-neutral-600">
                            <th className="px-3 py-2 font-medium">Produit</th>
                            <th className="px-3 py-2 font-medium">Taille</th>
                            <th className="px-3 py-2 font-medium">Couleur</th>
                            <th className="px-3 py-2 font-medium text-right">Qté</th>
                            <th className="px-3 py-2 font-medium text-right">P.U.</th>
                            <th className="px-3 py-2 font-medium text-right">Total ligne</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {selectedOrder.lineItems.map((line, i) => (
                            <tr key={i} className="hover:bg-neutral-50">
                              <td className="px-3 py-2.5 text-neutral-900">{line.name}</td>
                              <td className="px-3 py-2.5 text-neutral-600">{line.size || '—'}</td>
                              <td className="px-3 py-2.5">
                                {line.color ? (
                                  <span className="inline-flex items-center gap-2 flex-wrap">
                                    <ColorSwatch token={line.color} sizeClass="w-4 h-4" />
                                    <span className="text-neutral-600">{resolveProductColor(line.color).label}</span>
                                  </span>
                                ) : (
                                  '—'
                                )}
                              </td>
                              <td className="px-3 py-2.5 text-right text-neutral-800 tabular-nums">{line.qty}</td>
                              <td className="px-3 py-2.5 text-right text-neutral-600 tabular-nums">{line.unitPrice} DT</td>
                              <td className="px-3 py-2.5 text-right text-neutral-900 font-medium tabular-nums">{line.lineTotal} DT</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {(selectedOrder.products || []).map((p, i) => (
                        <div key={i} className="flex items-center gap-3 bg-neutral-50 border border-neutral-200 px-3 py-2">
                          <div className="w-1.5 h-1.5 bg-gold-500 rounded-full flex-shrink-0" />
                          <span className="text-xs text-neutral-800">{p}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-neutral-50 border border-neutral-200 p-4 space-y-2">
                  {selectedOrder.subtotal != null && !Number.isNaN(selectedOrder.subtotal) ? (
                    <div className="flex justify-between text-sm">
                      <span className="text-neutral-600">Sous-total articles</span>
                      <span className="text-neutral-900 tabular-nums">{selectedOrder.subtotal} DT</span>
                    </div>
                  ) : null}
                  {selectedOrder.shipping != null && !Number.isNaN(selectedOrder.shipping) ? (
                    <div className="flex justify-between text-sm">
                      <span className="text-neutral-600">Frais de livraison</span>
                      <span className="text-neutral-900 tabular-nums">{selectedOrder.shipping} DT</span>
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between pt-2 border-t border-neutral-200">
                    <span className="text-sm text-neutral-600">Total commande</span>
                    <span className="text-xl font-light text-gold-600 tabular-nums">{selectedOrder.total} DT</span>
                  </div>
                </div>

                <div>
                  <p className="text-[10px] text-neutral-500 tracking-wide uppercase mb-2">Changer le statut</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {Object.entries(statusLabels).map(([key, label]) => {
                      const s = statusColors[key]
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => updateStatus(selectedOrder.id, key)}
                          className={`py-2 text-xs border transition-colors ${
                            selectedOrder.status === key
                              ? `${s.bg} ${s.border} ${s.text}`
                              : 'border-neutral-200 text-neutral-600 hover:border-neutral-300 hover:bg-neutral-50'
                          }`}
                        >
                          {label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="border-t border-red-100 pt-5 mt-2">
                  <p className="text-[10px] text-red-700/90 tracking-wide uppercase mb-2">Zone sensible</p>
                  {deleteConfirmId === selectedOrder.id ? (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-red-50 border border-red-200 px-4 py-3">
                      <span className="text-xs text-red-900 flex-1">Supprimer définitivement cette commande ? Cette action est irréversible.</span>
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => confirmDeleteOrder(selectedOrder.id)}
                          className="px-3 py-1.5 text-xs font-medium bg-red-600 text-white hover:bg-red-700"
                        >
                          Oui, supprimer
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-3 py-1.5 text-xs border border-neutral-300 text-neutral-700 hover:bg-white bg-white"
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(selectedOrder.id)}
                      className="inline-flex items-center gap-2 px-3 py-2 text-xs border border-red-200 text-red-700 bg-white hover:bg-red-50"
                    >
                      <Trash2 size={14} aria-hidden />
                      Supprimer la commande
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
