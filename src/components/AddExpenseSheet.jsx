import React, { useState, useRef, useEffect } from 'react'
import { useApp } from '../store/AppContext'
import { formatCurrency, detectBoxFromDescription } from '../utils/storage'

const BOX_OPTIONS = [
  { id: 'survival',  label: 'Sobrevivência', icon: '🏠', color: '#4ade80' },
  { id: 'lifestyle', label: 'Qualidade de vida', icon: '✨', color: '#60a5fa' },
  { id: 'goals',     label: 'Objetivos', icon: '🎯', color: '#f59e0b' },
  { id: 'emergency', label: 'Emergência', icon: '🔒', color: '#a78bfa', locked: true },
]

export default function AddExpenseSheet({ onClose }) {
  const { addExpense, getBox, dailyBudget, canSpendToday } = useApp()
  const [raw, setRaw] = useState('')
  const [description, setDescription] = useState('')
  const [boxId, setBoxId] = useState('lifestyle')
  const [saving, setSaving] = useState(false)
  const [showSimulation, setShowSimulation] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 150) }, [])

  const amount = parseFloat(raw.replace(',', '.')) || 0

  useEffect(() => {
    if (description.length > 2) {
      const detected = detectBoxFromDescription(description)
      setBoxId(detected)
    }
  }, [description])

  const selectedBox = BOX_OPTIONS.find(b => b.id === boxId)
  const currentBox = getBox(boxId)
  const afterBalance = Math.max(0, (currentBox.balance || 0) - amount)
  const isOverBudget = boxId === 'lifestyle' && amount > canSpendToday
  const isOverBalance = amount > (currentBox.balance || 0)

  const handleSave = async () => {
    if (amount <= 0) return
    const locked = BOX_OPTIONS.find(b => b.id === boxId)?.locked
    if (locked) return
    setSaving(true)
    addExpense(amount, boxId, description || selectedBox?.label)
    onClose()
  }

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet" style={{ padding: '0 20px' }}>
        <div className="sheet-handle" />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <div className="label" style={{ marginBottom: 4 }}>Novo gasto</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 }}>Quanto gastou?</h2>
          </div>
          <button onClick={onClose} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', color: 'var(--text2)', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
        </div>

        {/* Amount */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', fontFamily: 'var(--mono)', fontSize: 18 }}>R$</span>
            <input
              ref={inputRef}
              className="input mono"
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              value={raw}
              onChange={e => setRaw(e.target.value)}
              style={{ paddingLeft: 52, fontSize: 28, fontWeight: 400, letterSpacing: '-0.02em', height: 64, borderColor: isOverBudget ? 'var(--red)' : undefined }}
            />
          </div>
        </div>

        {/* Description */}
        <div style={{ marginBottom: 16 }}>
          <input
            className="input"
            type="text"
            placeholder="O que foi? (ex: ifood, uber, farmácia…)"
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </div>

        {/* Box selector */}
        <div style={{ marginBottom: 20 }}>
          <div className="label" style={{ marginBottom: 12 }}>Debitar de qual caixa?</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {BOX_OPTIONS.map(opt => {
              const box = getBox(opt.id)
              const selected = boxId === opt.id
              return (
                <button
                  key={opt.id}
                  onClick={() => !opt.locked && setBoxId(opt.id)}
                  style={{
                    padding: '12px',
                    borderRadius: 12,
                    border: `1px solid ${selected ? opt.color : 'var(--border)'}`,
                    background: selected ? `${opt.color}12` : 'var(--surface)',
                    cursor: opt.locked ? 'not-allowed' : 'pointer',
                    opacity: opt.locked ? 0.5 : 1,
                    textAlign: 'left',
                    transition: 'all 0.15s',
                  }}
                >
                  <div style={{ fontSize: 18, marginBottom: 6 }}>{opt.icon}</div>
                  <div style={{ fontSize: 12, fontWeight: 500, color: selected ? opt.color : 'var(--text2)', marginBottom: 3 }}>{opt.label}</div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 13, color: selected ? opt.color : 'var(--text3)' }}>
                    {formatCurrency(box.balance)}
                  </div>
                  {opt.locked && <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2 }}>protegida</div>}
                </button>
              )
            })}
          </div>
        </div>

        {/* Simulation preview */}
        {amount > 0 && (
          <div style={{
            background: isOverBudget || isOverBalance ? 'var(--red-d)' : 'var(--green-d)',
            border: `1px solid ${isOverBudget || isOverBalance ? 'rgba(248,113,113,0.2)' : 'rgba(74,222,128,0.15)'}`,
            borderRadius: 12,
            padding: '14px 16px',
            marginBottom: 18,
          }}>
            {isOverBalance ? (
              <div style={{ fontSize: 13, color: 'var(--red)', fontWeight: 500 }}>
                ⚠️ Saldo insuficiente nesta caixa ({formatCurrency(currentBox.balance)} disponível)
              </div>
            ) : isOverBudget ? (
              <div>
                <div style={{ fontSize: 13, color: 'var(--red)', fontWeight: 500, marginBottom: 4 }}>
                  ⚠️ Acima do orçamento diário
                </div>
                <div style={{ fontSize: 12, color: 'var(--text2)' }}>
                  Você pode gastar {formatCurrency(canSpendToday)} hoje sem comprometer seus objetivos.
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 13, color: 'var(--green)', fontWeight: 500, marginBottom: 4 }}>
                  ✓ Dentro do orçamento
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text2)' }}>
                  <span>Saldo após o gasto</span>
                  <span style={{ fontFamily: 'var(--mono)', color: 'var(--text)' }}>{formatCurrency(afterBalance)}</span>
                </div>
              </div>
            )}
          </div>
        )}

        <button
          className="btn btn-primary"
          onClick={handleSave}
          disabled={amount <= 0 || saving || selectedBox?.locked}
          style={{ opacity: (amount <= 0 || selectedBox?.locked) ? 0.45 : 1 }}
        >
          {saving ? 'Registrando…' : isOverBudget ? `Registrar mesmo assim` : `Registrar ${amount > 0 ? formatCurrency(amount) : ''}`}
        </button>
      </div>
    </div>
  )
}
