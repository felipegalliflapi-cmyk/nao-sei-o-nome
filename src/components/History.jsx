import React, { useMemo, useState } from 'react'
import { useApp } from '../store/AppContext'
import { formatCurrency } from '../utils/storage'

const BOX_META = {
  survival:  { color: '#4ade80', label: 'Sobrevivência', icon: '🏠' },
  lifestyle: { color: '#60a5fa', label: 'Qualidade de vida', icon: '✨' },
  goals:     { color: '#f59e0b', label: 'Objetivos', icon: '🎯' },
  emergency: { color: '#a78bfa', label: 'Emergência', icon: '🔒' },
}

export default function History() {
  const { transactions, deleteTransaction } = useApp()
  const [filter, setFilter] = useState('all')

  const visible = useMemo(() => {
    const main = transactions.filter(t => t.type === 'income' || t.type === 'expense')
    if (filter === 'all') return main
    if (filter === 'income') return main.filter(t => t.type === 'income')
    return main.filter(t => t.type === 'expense')
  }, [transactions, filter])

  const grouped = useMemo(() => {
    const g = {}
    visible.forEach(t => {
      if (!g[t.date]) g[t.date] = []
      g[t.date].push(t)
    })
    return Object.entries(g).sort((a, b) => b[0].localeCompare(a[0]))
  }, [visible])

  const totalIn = visible.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalOut = visible.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)

  const [deleting, setDeleting] = useState(null)

  return (
    <div className="scroll" style={{ flex: 1, padding: '0 16px', paddingBottom: 24 }}>
      <div style={{ padding: '20px 0 16px', paddingTop: 'calc(var(--safe-top) + 20px)' }}>
        <div className="label" style={{ marginBottom: 6 }}>Tudo registrado</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>Histórico</div>
      </div>

      {/* Summary */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <div className="card" style={{ flex: 1, padding: '14px 16px' }}>
          <div className="label" style={{ marginBottom: 6, color: 'rgba(74,222,128,0.6)' }}>Entradas</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 18, fontWeight: 500, color: 'var(--green)' }}>
            {formatCurrency(totalIn)}
          </div>
        </div>
        <div className="card" style={{ flex: 1, padding: '14px 16px' }}>
          <div className="label" style={{ marginBottom: 6, color: 'rgba(248,113,113,0.6)' }}>Gastos</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 18, fontWeight: 500, color: 'var(--red)' }}>
            {formatCurrency(totalOut)}
          </div>
        </div>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, background: 'var(--surface)', borderRadius: 10, padding: 4 }}>
        {[['all', 'Tudo'], ['income', 'Entradas'], ['expense', 'Gastos']].map(([val, lbl]) => (
          <button key={val} onClick={() => setFilter(val)} className="btn" style={{ flex: 1, padding: '8px', fontSize: 12, background: filter === val ? 'var(--surface3)' : 'transparent', color: filter === val ? 'var(--text)' : 'var(--text3)', borderRadius: 7 }}>
            {lbl}
          </button>
        ))}
      </div>

      {/* List */}
      {grouped.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text3)' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>📊</div>
          <div style={{ fontWeight: 500, color: 'var(--text2)' }}>Nenhuma transação</div>
        </div>
      ) : (
        grouped.map(([date, items]) => {
          const d = new Date(date + 'T12:00:00')
          const label = d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' })
          const dayTotal = items.reduce((s, t) => s + (t.type === 'expense' ? -t.amount : t.amount), 0)

          return (
            <div key={date} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 2px', marginBottom: 4 }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text3)', textTransform: 'capitalize' }}>{label}</div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: dayTotal >= 0 ? 'var(--green)' : 'var(--red)' }}>
                  {dayTotal >= 0 ? '+' : ''}{formatCurrency(dayTotal)}
                </div>
              </div>

              {items.map(tx => {
                const isIncome = tx.type === 'income'
                const meta = BOX_META[tx.boxId] || {}
                const isDeleting = deleting === tx.id

                return (
                  <div key={tx.id}
                    className="card"
                    style={{ padding: '13px 14px', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}
                    onClick={() => setDeleting(isDeleting ? null : tx.id)}
                  >
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: isIncome ? 'var(--green-d)' : (meta.color ? `${meta.color}15` : 'var(--surface2)'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                      {isIncome ? '↑' : (meta.icon || '↓')}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {tx.note}
                      </div>
                      {!isIncome && meta.label && (
                        <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 1 }}>{meta.label}</div>
                      )}
                      {isIncome && tx.splits && (
                        <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 1 }}>distribuído em {tx.splits.length} caixas</div>
                      )}
                    </div>
                    {isDeleting && tx.type === 'expense' ? (
                      <button
                        className="btn"
                        style={{ background: 'var(--red-d)', color: 'var(--red)', border: 'none', padding: '6px 12px', fontSize: 12 }}
                        onClick={(e) => { e.stopPropagation(); deleteTransaction(tx.id); setDeleting(null) }}
                      >
                        Apagar
                      </button>
                    ) : (
                      <div style={{ fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 500, color: isIncome ? 'var(--green)' : 'var(--red)', flexShrink: 0 }}>
                        {isIncome ? '+' : '-'}{formatCurrency(tx.amount)}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )
        })
      )}
    </div>
  )
}
