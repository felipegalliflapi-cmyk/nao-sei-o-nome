import React, { useState, useRef, useEffect } from 'react'
import { useApp } from '../store/AppContext'
import { formatCurrency } from '../utils/storage'

const BOX_META = {
  survival:  { color: '#4ade80', label: 'Sobrevivência', icon: '🏠' },
  lifestyle: { color: '#60a5fa', label: 'Qualidade de vida', icon: '✨' },
  goals:     { color: '#f59e0b', label: 'Objetivos', icon: '🎯' },
  emergency: { color: '#a78bfa', label: 'Emergência', icon: '🔒' },
}

export default function AddIncomeSheet({ onClose }) {
  const { allocations, addIncome } = useApp()
  const [raw, setRaw] = useState('')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 150) }, [])

  const amount = parseFloat(raw.replace(',', '.')) || 0
  const totalPct = allocations.reduce((s, a) => s + a.pct, 0)

  const splits = allocations.map(a => ({
    ...a,
    value: totalPct > 0 ? (a.pct / totalPct) * amount : 0,
    meta: BOX_META[a.id] || {},
  }))

  const handleSave = async () => {
    if (amount <= 0) return
    setSaving(true)
    addIncome(amount, note || 'Entrada')
    onClose()
  }

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet" style={{ padding: '0 20px' }}>
        <div className="sheet-handle" />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <div className="label" style={{ marginBottom: 4 }}>Nova entrada</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 }}>Quanto chegou?</h2>
          </div>
          <button onClick={onClose} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', color: 'var(--text2)', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
        </div>

        {/* Amount input */}
        <div style={{ marginBottom: 16 }}>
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
              style={{ paddingLeft: 52, fontSize: 28, fontWeight: 400, letterSpacing: '-0.02em', height: 64 }}
            />
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <input
            className="input"
            type="text"
            placeholder="Nome (ex: Salário, Freelance…)"
            value={note}
            onChange={e => setNote(e.target.value)}
          />
        </div>

        {/* Distribution preview */}
        {amount > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div className="label" style={{ marginBottom: 14 }}>Como será distribuído</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {splits.map(s => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: `${s.meta.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                    {s.meta.icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontSize: 13, color: 'var(--text2)' }}>{s.label}</span>
                      <span style={{ fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 500, color: s.meta.color }}>
                        {formatCurrency(s.value)}
                      </span>
                    </div>
                    <div className="progress-track" style={{ height: 3 }}>
                      <div className="progress-fill" style={{ width: `${s.pct}%`, background: s.meta.color }} />
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text3)', width: 30, textAlign: 'right' }}>{s.pct}%</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          className="btn btn-primary"
          onClick={handleSave}
          disabled={amount <= 0 || saving}
          style={{ opacity: amount <= 0 ? 0.45 : 1, marginBottom: 4 }}
        >
          {saving ? 'Distribuindo…' : `Distribuir ${amount > 0 ? formatCurrency(amount) : ''}`}
        </button>
      </div>
    </div>
  )
}
