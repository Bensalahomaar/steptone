import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  TrendingUp, ShoppingCart, Package, Users, ArrowUp, ArrowDown,
  ArrowRight, Star,
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { useStore } from '../../context/StoreContext'
import {
  buildMonthlyChartData,
  buildCategoryPieData,
  topProductsByRevenue,
  orderRevenue,
  uniqueCustomerCount,
  revenueForCalendarMonth,
  orderCountForCalendarMonth,
  distinctCustomersForCalendarMonth,
  percentTrend,
  previousTwoCalendarMonths,
} from '../../utils/adminAnalytics'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-neutral-200 shadow-md px-4 py-3 text-xs">
        <p className="text-neutral-500 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-medium">
            {p.name === 'revenue' || p.dataKey === 'revenue'
              ? `CA : ${Number(p.value).toLocaleString('fr-FR')} DT`
              : p.name === 'orders' || p.dataKey === 'orders'
                ? `Commandes : ${p.value}`
                : `${p.name}: ${p.value}`}
          </p>
        ))}
      </div>
    )
  }
  return null
}

const PieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const p = payload[0].payload
    return (
      <div className="bg-white border border-neutral-200 shadow-md px-3 py-2 text-xs text-neutral-800">
        <p className="font-medium">{p.name}</p>
        <p className="text-neutral-600 mt-0.5">
          {typeof p.revenue === 'number' ? `${p.revenue.toLocaleString('fr-FR')} DT` : '—'}
          {typeof p.value === 'number' ? ` · ${p.value}%` : ''}
        </p>
      </div>
    )
  }
  return null
}

export default function DashboardHome() {
  const { allProducts, orders } = useStore()

  const monthlyData = useMemo(() => buildMonthlyChartData(orders, 7), [orders])
  const pieData = useMemo(() => buildCategoryPieData(orders, allProducts), [orders, allProducts])
  const topList = useMemo(() => topProductsByRevenue(orders, allProducts, 5), [orders, allProducts])

  const totals = useMemo(() => {
    const totalCa = orders.reduce((s, o) => s + orderRevenue(o), 0)
    const nCmd = orders.length
    const nClients = uniqueCustomerCount(orders)
    return { totalCa, nCmd, nClients }
  }, [orders])

  const trends = useMemo(() => {
    const { last, prev } = previousTwoCalendarMonths()
    const caLm = revenueForCalendarMonth(orders, last.year, last.month)
    const caPm = revenueForCalendarMonth(orders, prev.year, prev.month)
    const oLm = orderCountForCalendarMonth(orders, last.year, last.month)
    const oPm = orderCountForCalendarMonth(orders, prev.year, prev.month)
    const cLm = distinctCustomersForCalendarMonth(orders, last.year, last.month)
    const cPm = distinctCustomersForCalendarMonth(orders, prev.year, prev.month)
    return {
      ca: percentTrend(caPm, caLm),
      ord: percentTrend(oPm, oLm),
      cli: percentTrend(cPm, cLm),
    }
  }, [orders])

  const todayLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date()),
    []
  )

  const stats = [
    {
      label: 'Chiffre d\'affaires (hors annulés)',
      value: `${totals.totalCa.toLocaleString('fr-FR')} DT`,
      change: trends.ca.label,
      up: trends.ca.up,
      showTrend: true,
      icon: TrendingUp,
      color: 'text-gold-600',
      bg: 'bg-gold-50',
      border: 'border-gold-200',
    },
    {
      label: 'Commandes',
      value: String(totals.nCmd),
      change: trends.ord.label,
      up: trends.ord.up,
      showTrend: true,
      icon: ShoppingCart,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      border: 'border-blue-200',
    },
    {
      label: 'Produits actifs',
      value: allProducts.length.toString(),
      change: 'réf. catalogue',
      up: true,
      showTrend: false,
      icon: Package,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
    },
    {
      label: 'Clients (commandes)',
      value: String(totals.nClients),
      change: trends.cli.label,
      up: trends.cli.up,
      showTrend: true,
      icon: Users,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
      border: 'border-purple-200',
    },
  ]

  const statusColors = {
    livré: { bg: 'bg-emerald-100', text: 'text-emerald-800', dot: 'bg-emerald-500' },
    en_cours: { bg: 'bg-blue-100', text: 'text-blue-800', dot: 'bg-blue-500' },
    expédié: { bg: 'bg-amber-100', text: 'text-amber-800', dot: 'bg-amber-500' },
    annulé: { bg: 'bg-red-100', text: 'text-red-800', dot: 'bg-red-500' },
  }

  const statusLabels = {
    livré: 'Livré',
    en_cours: 'En cours',
    expédié: 'Expédié',
    annulé: 'Annulé',
  }

  const maxRev = Math.max(...monthlyData.map((d) => d.revenue), 1)

  return (
    <div className="space-y-6 text-neutral-900 dark:text-neutral-900">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-light tracking-wide text-neutral-900">Tableau de bord</h1>
          <p className="text-neutral-500 text-sm mt-1">Données issues de vos commandes enregistrées</p>
        </div>
        <div className="text-xs text-neutral-600 bg-white border border-neutral-200 px-3 py-2 shadow-sm capitalize">
          {todayLabel}
        </div>
      </div>

      <p className="text-[11px] text-neutral-500">
        Tendances : comparaison du <strong className="text-neutral-700">mois dernier</strong> au{' '}
        <strong className="text-neutral-700">mois précédent</strong> (calendaire).
      </p>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ label, value, change, up, showTrend, icon: Icon, color, bg, border }) => (
          <div key={label} className={`bg-white border ${border} p-5 hover:border-opacity-50 transition-colors shadow-sm`}>
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 ${bg} flex items-center justify-center`}>
                <Icon size={18} className={color} />
              </div>
              {showTrend ? (
                <div className={`flex items-center gap-1 text-xs font-medium ${up ? 'text-emerald-600' : 'text-red-600'}`}>
                  {up ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                  {change}
                </div>
              ) : (
                <span className="text-[10px] text-neutral-500 uppercase tracking-wide">{change}</span>
              )}
            </div>
            <p className="text-2xl font-light text-neutral-900">{value}</p>
            <p className="text-gray-600 text-xs mt-1 tracking-wide">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white border border-neutral-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-medium text-neutral-900 tracking-wide">Évolution du chiffre d&apos;affaires</h3>
              <p className="text-xs text-neutral-500 mt-1">7 derniers mois (CA hors commandes annulées)</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={monthlyData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#c8860f" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#c8860f" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
              <XAxis dataKey="month" tick={{ fill: '#525252', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fill: '#525252', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                domain={[0, Math.ceil(maxRev * 1.1) || 1]}
                tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v))}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="revenue"
                name="revenue"
                stroke="#c8860f"
                strokeWidth={2}
                fill="url(#revenueGradient)"
                dot={{ fill: '#c8860f', strokeWidth: 0, r: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-neutral-200 p-6 shadow-sm">
          <div className="mb-6">
            <h3 className="text-sm font-medium text-neutral-900 tracking-wide">CA par catégorie</h3>
            <p className="text-xs text-neutral-500 mt-1">Part du chiffre d&apos;affaires (hors annulés)</p>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={70}
                paddingAngle={3}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={entry.name + index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<PieTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-4">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: item.color }} />
                  <span className="text-xs text-neutral-600 truncate">{item.name}</span>
                </div>
                <span className="text-xs font-medium text-neutral-900 tabular-nums">
                  {typeof item.value === 'number' ? `${item.value}%` : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-3 bg-white border border-neutral-200 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-neutral-200">
            <h3 className="text-sm font-medium text-neutral-900">Dernières commandes</h3>
            <Link to="/admin/orders" className="text-xs text-gold-600 hover:text-gold-700 flex items-center gap-1 transition-colors">
              Voir tout <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-neutral-100">
            {orders.slice(0, 5).map((order) => {
              const s = statusColors[order.status]
              return (
                <div key={order.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-neutral-50 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 bg-gold-100 flex items-center justify-center text-[10px] font-bold text-gold-700 flex-shrink-0">
                      {(order.customer || '?').charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-neutral-900 truncate">{order.customer}</p>
                      <p className="text-[10px] text-neutral-500">
                        {order.id} · {order.items} art.
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-3 flex-shrink-0">
                    <div className={`flex items-center gap-1.5 px-2 py-0.5 ${s.bg}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                      <span className={`text-[10px] font-medium ${s.text}`}>{statusLabels[order.status]}</span>
                    </div>
                    <span className="text-xs font-medium text-neutral-900 tabular-nums">{order.total} DT</span>
                  </div>
                </div>
              )
            })}
          </div>
          {orders.length === 0 && (
            <p className="p-8 text-center text-sm text-neutral-500">Aucune commande pour le moment.</p>
          )}
        </div>

        <div className="xl:col-span-2 bg-white border border-neutral-200 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-neutral-200">
            <h3 className="text-sm font-medium text-neutral-900">Top produits (CA)</h3>
            <Link to="/admin/products" className="text-xs text-gold-600 hover:text-gold-700 flex items-center gap-1 transition-colors">
              Voir tout <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-neutral-100">
            {topList.map((row, i) => {
              const img = row.product?.image
              return (
                <div key={row.name + i} className="flex items-center gap-3 px-5 py-3.5 hover:bg-neutral-50 transition-colors">
                  <span className="text-[10px] text-neutral-500 w-4 flex-shrink-0">#{i + 1}</span>
                  <div className="w-9 h-9 bg-neutral-100 overflow-hidden flex-shrink-0 flex items-center justify-center border border-neutral-200">
                    {img ? (
                      <img src={img} alt="" className="max-w-full max-h-full w-auto h-auto object-contain" />
                    ) : (
                      <Package size={16} className="text-neutral-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-neutral-900 truncate">{row.name}</p>
                    <p className="text-[10px] text-neutral-500 mt-0.5 capitalize">
                      {row.product?.category || '—'}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs font-semibold text-gold-600 tabular-nums">
                      {Math.round(row.revenue).toLocaleString('fr-FR')} DT
                    </p>
                    <div className="flex items-center gap-0.5 justify-end mt-0.5">
                      <Star size={9} className="text-gold-500 fill-gold-500" />
                      <span className="text-[9px] text-neutral-500">CA</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          {topList.length === 0 && (
            <p className="p-8 text-center text-sm text-neutral-500">Pas encore de ventes chiffrées.</p>
          )}
        </div>
      </div>

      <div className="bg-white border border-neutral-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-sm font-medium text-neutral-900">Commandes mensuelles</h3>
            <p className="text-xs text-neutral-500 mt-1">Nombre de commandes par mois (tous statuts)</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={monthlyData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
            <XAxis dataKey="month" tick={{ fill: '#525252', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#525252', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="orders" name="orders" fill="#c8860f" radius={[2, 2, 0, 0]} opacity={0.85} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
