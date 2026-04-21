import React, { useState } from 'react'
import { useApp } from '../store/AppContext'
import { formatCurrency, generateId } from '../utils/storage'

const ICONS = ['💻', '🏍️', '🚗', '✈️', '🏖️', '🎮', '📱', '🏠', '💍', '🎓', '🛋️', '📷']
const COLORS = ['#f59e0b', '#4ade80', '#60a5fa', '#a78bfa', '#f472b6', '#fb923c']

function GoalCard({ goal, onUpdate, onDelete }) {
  const pct = Math.min(100, Math.round(((goal.saved || 0) / goal.target) * 100))
  const remaining = Math.max(0, goal.target - (goal.saved || 0))
  const [adding, setAdding] = useState(false)
  const [addVal, setAddVal] = useState('')

  const handleAdd = () => {
    const val = parseFloat(addVal.replace(',', '.'))
    if (!val || val <= 0) return
    onUpdate({ ...goal, saved: (goal.saved || 0) + val })
    setAddVal('')
    setAdding(false)
  }

  return (
    <div className="card" style={{ padding: '18px', marginBottom: 10, borderColor: `${goal.color || '#f59e0b'}20` }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 14 }}>
        <div style={{ width: 48, height: 48, borderRadius: 13, background: `${goal.color || '#f59e0b'}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
          {goal.icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 500, fontSize: 15, marginBottom: 2 }}>{goal.name}</div>
          <div style={{ fontSize: 12, color: 'var(--text3)' }}>
            {formatCurrency(goal.saved || 0)} de {formatCurrency(goal.target)}
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 22, fontWeight: 500, color: goal.color || 'var(--amber)' }}>
            {pct}%
          </div>
        </div>
      </div>

      <div className="progress-track" style={{ height: 6, marginBottom: 10 }}>
        <div className="progress-fill" style={{ width: `${pct}%`, background: goal.color || 'var(--amber)' }} />
      </div>

      {pct < 100 && (
        <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 12 }}>
          Faltam {formatCurrency(remaining)}
          {goal.monthlyTarget && ` · ${Math.ceil(remaining / goal.monthlyTarget)} meses`}
        </div>
      )}

      {pct >= 100 && (
        <div style={{ fontSize: 13, color: 'var(--green)', fontWeight: 500, marginBottom: 12 }}>
          🎉 Meta atingida!
        </div>
      )}

      <div style={{ display: 'flex', gap: 8 }}>
        {!adding ? (
          <>
            <button
              className="btn btn-ghost btn-sm"
              style={{ flex: 1, fontSize: 12 }}
              onClick={() => setAdding(true)}
            >
              + Adicionar ao objetivo
            </button>
            <button
              onClick={() => onDelete(goal.id)}
              style={{ background: 'var(--red-d)', color: 'var(--red)', border: 'none', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', fontSize: 13 }}
            >
              ×
            </button>
          </>
        ) : (
          <div style={{ display: 'flex', gap: 8, flex: 1 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--mono)' }}>R$</span>
              <input
                className="input"
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={addVal}
                onChange={e => setAddVal(e.target.value)}
                style={{ paddingLeft: 36, height: 38, fontSize: 14 }}
                autoFocus
              />
            </div>
            <button className="btn btn-primary" style={{ width: 60, padding: 0 }} onClick={handleAdd}>✓</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setAdding(false)}>×</button>
          </div>
        )}
      </div>
    </div>
  )
}

function AddGoalForm({ onAdd, onCancel }) {
  const [name, setName] = useState('')
  const [target, setTarget] = useState('')
  const [icon, setIcon] = useState('💻')
  const [color, setColor] = useState('#f59e0b')
  const [monthly, setMonthly] = useState('')

  const handleAdd = () => {
    const t = parseFloat(target.replace(',', '.'))
    if (!name || !t) return
    onAdd({
      id: generateId(),
      name, target: t, saved: 0, icon, color,
      monthlyTarget: parseFloat(monthly.replace(',', '.')) || null,
    })
    onCancel()
  }

  return (
    <div className="card" style={{ padding: '20px', marginBottom: 12, border: '1px solid rgba(245,158,11,0.2)', background: 'rgba(245,158,11,0.03)' }}>
      <div style={{ fontWeight: 600, marginBottom: 16, fontFamily: 'var(--font-display)' }}>Nova meta</div>

      <div style={{ marginBottom: 12 }}>
        <div className="label" style={{ marginBottom: 8 }}>Ícone</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {ICONS.map(i => (
            <button key={i} onClick={() => setIcon(i)} style={{ width: 40, height: 40, borderRadius: 10, border: `1px solid ${icon === i ? 'var(--amber)' : 'var(--border)'}`, background: icon === i ? 'var(--amber-d)' : 'var(--surface)', fontSize: 20, cursor: 'pointer' }}>{i}</button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <div className="label" style={{ marginBottom: 8 }}>Cor</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {COLORS.map(c => (
            <button key={c} onClick={() => setColor(c)} style={{ width: 32, height: 32, borderRadius: '50%', background: c, border: `2px solid ${color === c ? 'white' : 'transparent'}`, cursor: 'pointer' }} />
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <input className="input" placeholder="Nome da meta (ex: Montar um PC)" value={name} onChange={e => setName(e.target.value)} />
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <div style={{ flex: 1 }}>
          <div className="label" style={{ marginBottom: 6 }}>Valor total</div>
          <input className="input" placeholder="R$ 0,00" inputMode="decimal" value={target} onChange={e => setTarget(e.target.value)} />
        </div>
        <div style={{ flex: 1 }}>
          <div className="label" style={{ marginBottom: 6 }}>Meta mensal (opcional)</div>
          <input className="input" placeholder="R$ 0,00" inputMode="decimal" value={monthly} onChange={e => setMonthly(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onCancel}>Cancelar</button>
        <button className="btn btn-primary" style={{ flex: 2, background: color }} onClick={handleAdd} disabled={!name || !target}>
          Criar meta
        </button>
      </div>
    </div>
  )
}

export default function Goals() {
  const { goals, updateGoal, addGoal, deleteGoal } = useApp()
  const [showForm, setShowForm] = useState(false)

  return (
    <div className="scroll" style={{ flex: 1, padding: '0 16px', paddingBottom: 24 }}>
      <div style={{ padding: '20px 0 16px', paddingTop: 'calc(var(--safe-top) + 20px)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div className="label" style={{ marginBottom: 6 }}>Onde você quer chegar</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>Objetivos</div>
        </div>
        {!showForm && (
          <button className="btn btn-ghost btn-sm" onClick={() => setShowForm(true)}>+ Nova meta</button>
        )}
      </div>

      {showForm && <AddGoalForm onAdd={addGoal} onCancel={() => setShowForm(false)} />}

      {goals.length === 0 && !showForm ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text3)' }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🎯</div>
          <div style={{ fontWeight: 500, color: 'var(--text2)', marginBottom: 6 }}>Nenhum objetivo ainda</div>
          <div style={{ fontSize: 13 }}>Defina metas financeiras e acompanhe seu progresso.</div>
        </div>
      ) : (
        goals.map(goal => (
          <GoalCard key={goal.id} goal={goal} onUpdate={updateGoal} onDelete={deleteGoal} />
        ))
      )}
    </div>
  )
}
