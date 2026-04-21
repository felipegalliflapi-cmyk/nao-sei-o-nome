import React, { useState } from 'react'
import { useApp } from '../store/AppContext'
import { formatCurrency, formatCurrencyCompact } from '../utils/storage'
import AddIncomeSheet from './AddIncomeSheet'
import AddExpenseSheet from './AddExpenseSheet'

const BOX_META = {
  survival:  { color: '#4ade80', dim: 'rgba(74,222,128,0.1)',  label: 'Sobrevivência', icon: '🏠' },
  lifestyle: { color: '#60a5fa', dim: 'rgba(96,165,250,0.1)',  label: 'Qualidade de vida', icon: '✨' },
  goals:     { color: '#f59e0b', dim: 'rgba(245,158,11,0.1)',  label: 'Objetivos', icon: '🎯' },
  emergency: { color: '#a78bfa', dim: 'rgba(167,139,250,0.1)', label: 'Emergência', icon: '🔒' },
}

function BoxCard({ box, alloc, delay = 0 }) {
  const meta = BOX_META[box.id] || {}
  const pct = alloc ? alloc.pct : 0

  return (
    <div className="card fade-up" style={{
      padding: '16px',
      animationDelay: `${delay}ms`,
      borderColor: `${meta.color}20`,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 18, marginBottom: 4 }}>{meta.icon}</div>
          <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 500 }}>{meta.label}</div>
        </div>
        <span className="chip" style={{ background: `${meta.color}15`, color: meta.color, fontSize: 11 }}>
          {pct}%
        </span>
      </div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 22, fontWeight: 500, color: meta.color, letterSpacing: '-0.02em' }}>
        {formatCurrencyCompact(box.balance)}
      </div>
      <div style={{ marginTop: 10 }}>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: '100%', background: meta.color, opacity: 0.25 }} />
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const {
    boxes, allocations, getAlloc,
    totalBalance, dailyBudget, canSpendToday,
    daysLeft, todayExpenses, goals,
  } = useApp()
  const [showIncome, setShowIncome] = useState(false)
  const [showExpense, setShowExpense] = useState(false)

  const mainGoal = goals[0]
  const goalPct = mainGoal ? Math.min(100, Math.round((mainGoal.saved / mainGoal.target) * 100)) : 0
  const emergencyBox = boxes.find(b => b.id === 'emergency')
  const lifestyleBox = boxes.find(b => b.id === 'lifestyle')

  const spendingStatus = canSpendToday >= dailyBudget * 0.7 ? 'good'
    : canSpendToday >= dailyBudget * 0.3 ? 'ok' : 'tight'

  const statusColor = { good: 'var(--green)', ok: 'var(--amber)', tight: 'var(--red)' }[spendingStatus]
  const statusMsg = {
    good: 'Você está dentro do orçamento 👌',
    ok: 'Atenção com os gastos de hoje',
    tight: 'Limite quase esgotado hoje',
  }[spendingStatus]

  return (
    <div className="scroll" style={{ flex: 1, paddingBottom: 24 }}>

      {/* Header */}
      <div style={{ padding: '20px 20px 0', paddingTop: 'calc(var(--safe-top) + 20px)' }}>
        <div className="fade-up" style={{ marginBottom: 24 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 600, color: 'var(--text3)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 }}>
            Saldo total
          </div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 42, fontWeight: 300, letterSpacing: '-0.04em', lineHeight: 1, color: 'var(--text)', animation: 'countUp 0.4s ease' }}>
            {formatCurrency(totalBalance)}
          </div>
        </div>

        {/* Daily budget hero */}
        <div className="card fade-up" style={{
          animationDelay: '60ms',
          padding: '20px',
          marginBottom: 12,
          background: `linear-gradient(135deg, rgba(74,222,128,0.06) 0%, rgba(74,222,128,0.02) 100%)`,
          borderColor: 'rgba(74,222,128,0.15)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="label" style={{ color: 'rgba(74,222,128,0.6)', marginBottom: 10 }}>Pode gastar hoje</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 36, fontWeight: 400, color: statusColor, letterSpacing: '-0.03em', lineHeight: 1 }}>
                {formatCurrency(canSpendToday)}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 8 }}>
                {statusMsg}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="label" style={{ marginBottom: 6, textAlign: 'right' }}>Por dia</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 16, color: 'var(--text2)' }}>
                {formatCurrency(dailyBudget)}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>{daysLeft} dias restantes</div>
            </div>
          </div>

          {todayExpenses > 0 && (
            <>
              <div className="divider" style={{ margin: '16px 0 12px' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 12, color: 'var(--text3)' }}>Gasto hoje</div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 14, color: 'var(--red)' }}>
                  -{formatCurrency(todayExpenses)}
                </div>
              </div>
              <div className="progress-track" style={{ marginTop: 8 }}>
                <div className="progress-fill" style={{
                  width: `${Math.min(100, (todayExpenses / dailyBudget) * 100)}%`,
                  background: statusColor,
                }} />
              </div>
            </>
          )}
        </div>

        {/* Action buttons */}
        <div className="fade-up" style={{ display: 'flex', gap: 10, marginBottom: 24, animationDelay: '100ms' }}>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => setShowIncome(true)}>
            ↑ Entrada
          </button>
          <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowExpense(true)}>
            ↓ Gasto
          </button>
        </div>

        {/* Boxes grid */}
        <div className="label" style={{ marginBottom: 12 }}>Suas caixas financeiras</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
          {boxes.map((box, i) => (
            <BoxCard
              key={box.id}
              box={box}
              alloc={getAlloc(box.id)}
              delay={120 + i * 40}
            />
          ))}
        </div>

        {/* Main goal */}
        {mainGoal && (
          <div className="card fade-up" style={{ padding: '18px', marginBottom: 12, animationDelay: '280ms' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <div className="label" style={{ marginBottom: 4 }}>Meta principal</div>
                <div style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>{mainGoal.icon}</span>
                  <span>{mainGoal.name}</span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 18, fontWeight: 500, color: 'var(--amber)' }}>
                  {goalPct}%
                </div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>
                  {formatCurrencyCompact(mainGoal.saved)} / {formatCurrencyCompact(mainGoal.target)}
                </div>
              </div>
            </div>
            <div className="progress-track" style={{ height: 6 }}>
              <div className="progress-fill" style={{ width: `${goalPct}%`, background: 'var(--amber)' }} />
            </div>
            {mainGoal.target > mainGoal.saved && (
              <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 10 }}>
                Faltam {formatCurrency(mainGoal.target - mainGoal.saved)} para completar
              </div>
            )}
          </div>
        )}

        {/* Emergency */}
        {emergencyBox && (
          <div className="card fade-up" style={{
            padding: '16px 18px',
            animationDelay: '320ms',
            display: 'flex', alignItems: 'center', gap: 14,
            borderColor: 'rgba(167,139,250,0.15)',
          }}>
            <div style={{ fontSize: 24 }}>🔒</div>
            <div style={{ flex: 1 }}>
              <div className="label" style={{ marginBottom: 4, color: 'rgba(167,139,250,0.6)' }}>Reserva de emergência</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 500, color: 'var(--violet)' }}>
                {formatCurrency(emergencyBox.balance)}
              </div>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text3)', textAlign: 'right', lineHeight: 1.5 }}>
              Intocável<br />protegida
            </div>
          </div>
        )}
      </div>

      {showIncome && <AddIncomeSheet onClose={() => setShowIncome(false)} />}
      {showExpense && <AddExpenseSheet onClose={() => setShowExpense(false)} />}
    </div>
  )
}
