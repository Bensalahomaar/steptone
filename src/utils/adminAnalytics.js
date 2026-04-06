/** Agrégations admin à partir des commandes et du catalogue (localStorage). */

const CATEGORY_LABELS = {
  'claquettes-femme': 'Claquettes femme',
  'claquettes-homme': 'Claquettes homme',
  'chaussures-femme': 'Chaussures femme',
  'chaussures-homme': 'Chaussures homme',
  claquettes: 'Claquettes',
  chaussures: 'Chaussures',
  hoodies: 'Hoodies',
  pulls: 'Pulls',
  't-shirts': 'T-shirts',
  autres: 'Autres',
}

const CATEGORY_COLORS = {
  'claquettes-femme': '#b45309',
  'claquettes-homme': '#92400e',
  'chaussures-femme': '#c8860f',
  'chaussures-homme': '#a16207',
  claquettes: '#7a4b0d',
  chaussures: '#c8860f',
  hoodies: '#e8a824',
  pulls: '#9e640b',
  't-shirts': '#d97706',
  autres: '#a3a3a3',
}

export function parseOrderDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null
  const d = new Date(`${dateStr.slice(0, 10)}T12:00:00`)
  return Number.isNaN(d.getTime()) ? null : d
}

export function customerKey(order) {
  const e = (order.email || '').trim().toLowerCase()
  if (e) return `e:${e}`
  const p = String(order.phone || '').replace(/\s/g, '')
  if (p) return `p:${p}`
  const n = (order.customer || '').trim().toLowerCase()
  if (n) return `n:${n}`
  return null
}

/** Derniers mois (incluant le mois courant) : CA hors annulés + nb de commandes. */
export function buildMonthlyChartData(orders, monthsBack = 7) {
  const now = new Date()
  const rows = []
  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const y = d.getFullYear()
    const m = d.getMonth()
    const month = new Intl.DateTimeFormat('fr-FR', { month: 'short', year: '2-digit' })
      .format(new Date(y, m, 1))
      .replace(/\./g, '')
    let revenue = 0
    let orderCount = 0
    for (const o of orders) {
      const od = parseOrderDate(o.date)
      if (!od || od.getFullYear() !== y || od.getMonth() !== m) continue
      orderCount += 1
      if (o.status !== 'annulé') revenue += Number(o.total) || 0
    }
    rows.push({ month, revenue, orders: orderCount })
  }
  return rows
}

export function orderRevenue(o) {
  return o.status === 'annulé' ? 0 : Number(o.total) || 0
}

/** Mois calendaire complet : CA (hors annulés). */
export function revenueForCalendarMonth(orders, year, monthIndex) {
  return orders.reduce((s, o) => {
    const d = parseOrderDate(o.date)
    if (!d || d.getFullYear() !== year || d.getMonth() !== monthIndex) return s
    return s + orderRevenue(o)
  }, 0)
}

export function orderCountForCalendarMonth(orders, year, monthIndex) {
  return orders.reduce((n, o) => {
    const d = parseOrderDate(o.date)
    if (!d || d.getFullYear() !== year || d.getMonth() !== monthIndex) return n
    return n + 1
  }, 0)
}

export function distinctCustomersForCalendarMonth(orders, year, monthIndex) {
  const set = new Set()
  for (const o of orders) {
    const d = parseOrderDate(o.date)
    if (!d || d.getFullYear() !== year || d.getMonth() !== monthIndex) continue
    const k = customerKey(o)
    if (k) set.add(k)
  }
  return set.size
}

/** Variation % entre deux valeurs (pour affichage tendance). */
export function percentTrend(prev, curr) {
  if (prev === 0 && curr === 0) return { pct: 0, up: true, label: '0%' }
  if (prev === 0) return { pct: null, up: true, label: 'nouveau' }
  const raw = ((curr - prev) / prev) * 100
  const rounded = Math.round(raw * 10) / 10
  return {
    pct: rounded,
    up: curr >= prev,
    label: `${rounded >= 0 ? '+' : ''}${rounded}%`,
  }
}

export function findProductByLineName(name, allProducts) {
  if (!name || !allProducts?.length) return null
  const n = String(name).toLowerCase().trim()
  const exact = allProducts.find((p) => p.name.toLowerCase() === n)
  if (exact) return exact
  return (
    allProducts.find(
      (p) => n.includes(p.name.toLowerCase()) || p.name.toLowerCase().includes(n)
    ) || null
  )
}

function categoryAmountsForOrder(o, allProducts) {
  const amounts = {}
  if (o.status === 'annulé') return amounts

  if (o.lineItems?.length) {
    for (const li of o.lineItems) {
      const p = findProductByLineName(li.name, allProducts)
      const cat = p?.categorySlug || p?.category || 'autres'
      amounts[cat] = (amounts[cat] || 0) + (Number(li.lineTotal) || 0)
    }
    return amounts
  }

  const names = o.products || []
  const total = Number(o.total) || 0
  const per = names.length ? total / names.length : 0
  for (const raw of names) {
    const name = String(raw).split('×')[0].trim()
    const p = findProductByLineName(name, allProducts)
    const cat = p?.categorySlug || p?.category || 'autres'
    amounts[cat] = (amounts[cat] || 0) + per
  }
  return amounts
}

/** Secteur pour camembert : parts en % du CA (hors annulés). */
export function buildCategoryPieData(orders, allProducts) {
  const totals = {}
  let sum = 0
  for (const o of orders) {
    if (o.status === 'annulé') continue
    const perCat = categoryAmountsForOrder(o, allProducts)
    for (const [cat, amt] of Object.entries(perCat)) {
      totals[cat] = (totals[cat] || 0) + amt
      sum += amt
    }
  }
  if (sum <= 0) {
    return [{ name: 'Aucune vente', value: 100, color: '#d4d4d4', revenue: 0 }]
  }
  return Object.entries(totals)
    .map(([cat, revenue]) => ({
      name: CATEGORY_LABELS[cat] || cat,
      value: Math.round((revenue / sum) * 1000) / 10,
      color: CATEGORY_COLORS[cat] || CATEGORY_COLORS.autres,
      revenue,
    }))
    .sort((a, b) => b.revenue - a.revenue)
}

export function topProductsByRevenue(orders, allProducts, limit = 5) {
  const map = new Map()
  for (const o of orders) {
    if (o.status === 'annulé') continue
    if (o.lineItems?.length) {
      for (const li of o.lineItems) {
        const p = findProductByLineName(li.name, allProducts)
        const id = p?.id ?? `name:${li.name}`
        const prev = map.get(id) || { revenue: 0, name: li.name, product: p }
        prev.revenue += Number(li.lineTotal) || 0
        prev.product = p || prev.product
        map.set(id, prev)
      }
    } else {
      const names = o.products || []
      const per = names.length ? (Number(o.total) || 0) / names.length : 0
      for (const raw of names) {
        const name = String(raw).split('×')[0].trim()
        const p = findProductByLineName(name, allProducts)
        const id = p?.id ?? `name:${name}`
        const prev = map.get(id) || { revenue: 0, name, product: p }
        prev.revenue += per
        prev.product = p || prev.product
        map.set(id, prev)
      }
    }
  }
  return [...map.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit)
}

/** Mois dernier et mois d’avant (indices calendaires 0–11). */
export function previousTwoCalendarMonths() {
  const now = new Date()
  const last = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const prev = new Date(now.getFullYear(), now.getMonth() - 2, 1)
  return {
    last: { year: last.getFullYear(), month: last.getMonth() },
    prev: { year: prev.getFullYear(), month: prev.getMonth() },
  }
}

export function uniqueCustomerCount(orders) {
  const set = new Set()
  for (const o of orders) {
    const k = customerKey(o)
    if (k) set.add(k)
  }
  return set.size
}

/** Clients dérivés des commandes (agrégation). */
export function aggregateCustomersFromOrders(orders) {
  const VIP_MIN_ORDERS = 5
  const VIP_MIN_SPENT = 800

  const byKey = new Map()
  for (const o of orders) {
    const k = customerKey(o)
    if (!k) continue
    const spent = o.status === 'annulé' ? 0 : Number(o.total) || 0
    let row = byKey.get(k)
    if (!row) {
      row = {
        id: k,
        name: o.customer || '—',
        email: (o.email || '').trim(),
        phone: (o.phone || '').trim(),
        city: (o.city || '').trim(),
        orders: 0,
        totalSpent: 0,
        lastOrder: '',
      }
      byKey.set(k, row)
    }
    row.orders += 1
    row.totalSpent += spent
    const d = o.date || ''
    if (!row.lastOrder || d > row.lastOrder) {
      row.lastOrder = d
      if (o.city) row.city = o.city.trim()
      if (o.phone) row.phone = o.phone.trim()
      if (o.email) row.email = o.email.trim()
      if (o.customer) row.name = o.customer
    }
  }

  return [...byKey.values()].map((c) => ({
    ...c,
    isVip: c.orders >= VIP_MIN_ORDERS || c.totalSpent >= VIP_MIN_SPENT,
  }))
}

/** Répartition des statuts (nombre de commandes). */
export function ordersByStatusCounts(orders) {
  const keys = ['en_cours', 'expédié', 'livré', 'annulé']
  const out = {}
  for (const k of keys) out[k] = 0
  for (const o of orders) {
    if (out[o.status] != null) out[o.status] += 1
  }
  return out
}
