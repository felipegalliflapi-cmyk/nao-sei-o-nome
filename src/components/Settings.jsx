import React, { useState } from 'react'
import { useApp } from '../store/AppContext'
import { formatCurrency } from '../utils/storage'

const BOX_META = {
  survival:  { color: '#4ade80', label: 'Sobrevivência', icon: '🏠', desc: 'Contas fixas, alimentação, transporte' },
  lifestyle: { color: '#60a5fa', label: 'Qualidade de vida', icon: '✨', desc: 'Lazer, saídas, compras pessoais' },
  goals:     { color: '#f59e0b', label: 'Objetivos', icon: '🎯', desc: 'Poupança para metas específicas' },
  emergency: { color: '#a78bfa', label: 'Emergência', icon: '🔒', desc: 'Reserva intocável de segurança' },
}

export default function Settings() {
  const { allocations, setAllocations, totalBalance } = useApp()
  const [draft, setDraft] = useState(allocations.map(a => ({ ...a })))
  const [saved, setSaved] = useState(false)

  const total = draft.reduce((s, a) => s + Number(a.pct), 0)
  const isValid = Math.abs(total - 100) < 0.01

  const update = (id, pct) => {
    const val = Math.max(0, Math.min(100, Number(pct) || 0))
    setDraft(draft.map(a => a.id === id ? { ...a, pct: val } : a))
    setSaved(false)
  }

  const handleSave = () => {
    if (!isValid) return
    setAllocations(draft)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const autoBalance = (id) => {
    const current = draft.find(a => a.id === id)
    const others = draft.filter(a => a.id !== id)
    const remaining = Math.max(0, 100 - Number(current.pct))
    const totalOthers = others.reduce((s, a) => s + a.pct, 0)
    const newDraft = draft.map(a => {
      if (a.id === id) return a
      const share = totalOthers > 0 ? (a.pct / totalOthers) * remaining : remaining / others.length
      return { ...a, pct: Math.round(share * 10) / 10 }
    })
    setDraft(newDraft)
    setSaved(false)
  }

  return (
    <div className="scroll" style={{ flex: 1, padding: '0 16px', paddingBottom: 24 }}>
      <div style={{ padding: '20px 0 16px', paddingTop: 'calc(var(--safe-top) + 20px)' }}>
        <div className="label" style={{ marginBottom: 6 }}>Como distribuir</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>Configurações</div>
      </div>

      {/* Distribution visual */}
      <div className="card" style={{ padding: '18px', marginBottom: 16 }}>
        <div className="label" style={{ marginBottom: 12 }}>Distribuição visual</div>
        <div style={{ display: 'flex', height: 12, borderRadius: 6, overflow: 'hidden', gap: 2, marginBottom: 12 }}>
          {draft.map(a => {
            const meta = BOX_META[a.id] || {}
            return (
              <div key={a.id} style={{ flex: a.pct, background: meta.color, minWidth: 4, transition: 'flex 0.3s ease', borderRadius: 3 }} />
            )
          })}
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {draft.map(a => {
            const meta = BOX_META[a.id] || {}
            return (
              <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: meta.color }} />
                <span style={{ fontSize: 11, color: 'var(--text3)' }}>{meta.label} {a.pct}%</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Sliders */}
      <div className="label" style={{ marginBottom: 12 }}>Ajustar percentuais</div>
      {draft.map(a => {
        const meta = BOX_META[a.id] || {}
        const projectedValue = totalBalance > 0 ? (a.pct / 100) * totalBalance : 0

        return (
          <div key={a.id} className="card" style={{ padding: '18px', marginBottom: 10, borderColor: `${meta.color}20` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div style={{ width: 42, height: 42, borderRadius: 11, background: `${meta.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                {meta.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, marginBottom: 1 }}>{meta.label}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>{meta.desc}</div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 600, color: meta.color }}>{a.pct}%</div>
                {totalBalance > 0 && (
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>{formatCurrency(projectedValue)}</div>
                )}
              </div>
            </div>

            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={a.pct}
              onChange={e => update(a.id, e.target.value)}
              onMouseUp={() => autoBalance(a.id)}
              onTouchEnd={() => autoBalance(a.id)}
              style={{
                width: '100%',
                height: 4,
                borderRadius: 2,
                outline: 'none',
                cursor: 'pointer',
                WebkitAppearance: 'none',
                background: `linear-gradient(to right, ${meta.color} 0%, ${meta.color} ${a.pct}%, rgba(255,255,255,0.1) ${a.pct}%, rgba(255,255,255,0.1) 100%)`,
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <button
                onClick={() => update(a.id, Math.max(0, a.pct - 5))}
                style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6, padding: '4px 12px', color: 'var(--text2)', fontSize: 16, cursor: 'pointer' }}
              >−</button>
              <input
                type="number"
                min="0"
                max="100"
                value={a.pct}
                onChange={e => update(a.id, e.target.value)}
                style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text)', fontFamily: 'var(--mono)', fontSize: 14, textAlign: 'center', width: 60, padding: '4px' }}
              />
              <button
                onClick={() => update(a.id, Math.min(100, a.pct + 5))}
                style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6, padding: '4px 12px', color: 'var(--text2)', fontSize: 16, cursor: 'pointer' }}
              >+</button>
            </div>
          </div>
        )
      })}

      {/* Total validation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', borderRadius: 12, background: isValid ? 'var(--green-d)' : 'var(--red-d)', border: `1px solid ${isValid ? 'rgba(74,222,128,0.2)' : 'rgba(248,113,113,0.2)'}`, marginBottom: 16 }}>
        <span style={{ fontSize: 14, fontWeight: 500, color: isValid ? 'var(--green)' : 'var(--red)' }}>
          {isValid ? '✓ Total correto' : `Total: ${total}% (deve ser 100%)`}
        </span>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 18, fontWeight: 600, color: isValid ? 'var(--green)' : 'var(--red)' }}>
          {total}%
        </span>
      </div>

      <button
        className="btn btn-primary"
        onClick={handleSave}
        disabled={!isValid}
        style={{ opacity: isValid ? 1 : 0.4 }}
      >
        {saved ? '✓ Salvo!' : 'Salvar configurações'}
      </button>

      <div className="card" style={{ padding: '16px 18px', marginTop: 16, background: 'rgba(96,165,250,0.04)', borderColor: 'rgba(96,165,250,0.12)' }}>
        <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>
          💡 <strong style={{ color: 'var(--text)' }}>Referência:</strong> A regra 50/30/20 sugere 50% para necessidades, 30% para qualidade de vida e 20% para poupança e emergências.
        </div>
      </div>
    </div>
  )
}
