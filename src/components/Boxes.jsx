import React, { useState } from 'react'
import { useApp } from '../store/AppContext'
import { formatCurrency } from '../utils/storage'
import AddExpenseSheet from './AddExpenseSheet'

const BOX_META = {
  survival:  { color: '#4ade80', dim: 'rgba(74,222,128,0.08)',  label: 'Sobrevivência', icon: '🏠', desc: 'Contas, alimentação, transporte' },
  lifestyle: { color: '#60a5fa', dim: 'rgba(96,165,250,0.08)',  label: 'Qualidade de vida', icon: '✨', desc: 'Lazer, saídas, compras pessoais' },
  goals:     { color: '#f59e0b', dim: 'rgba(245,158,11,0.08)',  label: 'Objetivos', icon: '🎯', desc: 'Reserva para metas de curto prazo' },
  emergency: { color: '#a78bfa', dim: 'rgba(167,139,250,0.08)', label: 'Emergência', icon: '🔒', desc: 'Reserva intocável de segurança', locked: true },
}

function BoxDetail({ box, alloc, transactions }) {
  const meta = BOX_META[box.id] || {}
  const boxTxs = transactions.filter(t => t.boxId === box.id && t.type === 'expense').slice(0, 5)
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="card" style={{ marginBottom: 10, overflow: 'hidden', borderColor: `${meta.color}18` }}>
      <div
        style={{ padding: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14 }}
        onClick={() => setExpanded(!expanded)}
      >
        <div style={{ width: 48, height: 48, borderRadius: 13, background: meta.dim, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
          {meta.icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 500, marginBottom: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
            {meta.label}
            {meta.locked && <span style={{ fontSize: 10, background: 'var(--violet-d)', color: 'var(--violet)', padding: '2px 8px', borderRadius: 10 }}>protegida</span>}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text3)' }}>{meta.desc}</div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 500, color: meta.color }}>
            {formatCurrency(box.balance)}
          </div>
          {alloc && <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{alloc.pct}% da renda</div>}
        </div>
      </div>

      {expanded && (
        <div style={{ borderTop: '1px solid var(--border)', padding: '14px 18px' }}>
          {boxTxs.length === 0 ? (
            <div style={{ fontSize: 13, color: 'var(--text3)', padding: '8px 0', textAlign: 'center' }}>
              Nenhum gasto registrado aqui
            </div>
          ) : (
            <>
              <div className="label" style={{ marginBottom: 10 }}>Últimos gastos</div>
              {boxTxs.map(tx => (
                <div key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{tx.note}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{tx.date}</div>
                  </div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--red)' }}>
                    -{formatCurrency(tx.amount)}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default function Boxes() {
  const { boxes, allocations, getAlloc, transactions, totalBalance, dailyBudget, weeklyBudget, daysLeft } = useApp()
  const [showExpense, setShowExpense] = useState(false)

  const lifestyleBox = boxes.find(b => b.id === 'lifestyle')

  return (
    <div className="scroll" style={{ flex: 1, padding: '0 16px', paddingBottom: 24 }}>
      <div style={{ padding: '20px 0 16px', paddingTop: 'calc(var(--safe-top) + 20px)' }}>
        <div className="label" style={{ marginBottom: 6 }}>Visão detalhada</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>Suas Caixas</div>
      </div>

      {/* Lifestyle summary */}
      {lifestyleBox && (
        <div className="card fade-up" style={{ padding: '16px 18px', marginBottom: 16, background: 'rgba(96,165,250,0.05)', borderColor: 'rgba(96,165,250,0.15)' }}>
          <div className="label" style={{ color: 'rgba(96,165,250,0.65)', marginBottom: 12 }}>Caixa de lazer</div>
          <div style={{ display: 'flex', gap: 0 }}>
            <div style={{ flex: 1, borderRight: '1px solid var(--border)', paddingRight: 16 }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4 }}>Limite diário</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 19, fontWeight: 500, color: 'var(--blue)' }}>
                {formatCurrency(dailyBudget)}
              </div>
            </div>
            <div style={{ flex: 1, paddingLeft: 16, borderRight: '1px solid var(--border)', paddingRight: 16 }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4 }}>Semanal</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 19, fontWeight: 500, color: 'var(--blue)' }}>
                {formatCurrency(weeklyBudget)}
              </div>
            </div>
            <div style={{ flex: 1, paddingLeft: 16 }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4 }}>Dias rest.</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 19, fontWeight: 500 }}>
                {daysLeft}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* All boxes */}
      <div className="label" style={{ marginBottom: 12 }}>Toque para expandir</div>
      {boxes.map(box => (
        <BoxDetail
          key={box.id}
          box={box}
          alloc={getAlloc(box.id)}
          transactions={transactions}
        />
      ))}

      <button
        className="btn btn-ghost"
        style={{ width: '100%', marginTop: 8 }}
        onClick={() => setShowExpense(true)}
      >
        ↓ Registrar gasto
      </button>

      {showExpense && <AddExpenseSheet onClose={() => setShowExpense(false)} />}
    </div>
  )
}
