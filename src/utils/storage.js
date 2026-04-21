const KEYS = {
  allocations: 'fluxo_allocations',
  boxes: 'fluxo_boxes',
  transactions: 'fluxo_transactions',
  goals: 'fluxo_goals',
  settings: 'fluxo_settings',
}

const DEFAULT_ALLOCATIONS = [
  { id: 'survival', label: 'Sobrevivência', pct: 50, color: '#4ade80', icon: '🏠', description: 'Contas, alimentação, transporte' },
  { id: 'lifestyle', label: 'Qualidade de vida', pct: 20, color: '#60a5fa', icon: '✨', description: 'Lazer, saídas, compras pessoais' },
  { id: 'goals', label: 'Objetivos', pct: 20, color: '#f59e0b', icon: '🎯', description: 'Reserva para metas de curto prazo' },
  { id: 'emergency', label: 'Emergência', pct: 10, color: '#a78bfa', icon: '🔒', description: 'Reserva intocável de segurança' },
]

const DEFAULT_BOXES = [
  { id: 'survival', balance: 0 },
  { id: 'lifestyle', balance: 0 },
  { id: 'goals', balance: 0 },
  { id: 'emergency', balance: 0 },
]

const DEFAULT_GOALS = [
  { id: 'goal_1', name: 'Montar um PC', target: 5000, saved: 0, icon: '💻', color: '#f59e0b' }
]

export function loadAllocations() {
  try {
    const raw = localStorage.getItem(KEYS.allocations)
    return raw ? JSON.parse(raw) : DEFAULT_ALLOCATIONS
  } catch { return DEFAULT_ALLOCATIONS }
}

export function saveAllocations(allocations) {
  localStorage.setItem(KEYS.allocations, JSON.stringify(allocations))
}

export function loadBoxes() {
  try {
    const raw = localStorage.getItem(KEYS.boxes)
    return raw ? JSON.parse(raw) : DEFAULT_BOXES
  } catch { return DEFAULT_BOXES }
}

export function saveBoxes(boxes) {
  localStorage.setItem(KEYS.boxes, JSON.stringify(boxes))
}

export function loadTransactions() {
  try {
    const raw = localStorage.getItem(KEYS.transactions)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

export function saveTransactions(txs) {
  localStorage.setItem(KEYS.transactions, JSON.stringify(txs))
}

export function loadGoals() {
  try {
    const raw = localStorage.getItem(KEYS.goals)
    return raw ? JSON.parse(raw) : DEFAULT_GOALS
  } catch { return DEFAULT_GOALS }
}

export function saveGoals(goals) {
  localStorage.setItem(KEYS.goals, JSON.stringify(goals))
}

export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function todayISO() {
  return new Date().toISOString().split('T')[0]
}

export function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency', currency: 'BRL', minimumFractionDigits: 2
  }).format(value || 0)
}

export function formatCurrencyCompact(value) {
  const abs = Math.abs(value || 0)
  if (abs >= 1000) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency', currency: 'BRL', notation: 'compact', maximumFractionDigits: 1
    }).format(value || 0)
  }
  return formatCurrency(value)
}

export function detectBoxFromDescription(desc) {
  const lower = (desc || '').toLowerCase()
  const survival = ['aluguel', 'condomínio', 'condominio', 'luz', 'água', 'agua', 'gás', 'gas', 'internet', 'mercado', 'supermercado', 'farmácia', 'farmacia', 'uber', 'ônibus', 'onibus', 'gasolina', 'combustível', 'combustivel', 'feira', 'padaria', 'médico', 'medico', 'saúde', 'saude', 'remédio', 'remedio']
  const lifestyle = ['netflix', 'spotify', 'amazon', 'cinema', 'restaurante', 'bar', 'lanche', 'pizza', 'ifood', 'delivery', 'compra', 'roupa', 'sapato', 'shopping', 'lazer', 'viagem', 'hotel', 'airbnb']
  const goals = ['pc', 'computador', 'celular', 'moto', 'carro', 'curso', 'viagem especial', 'meta', 'objetivo', 'poupança']
  const emergency = ['emergência', 'emergencia', 'reserva', 'segurança', 'seguranca', 'imprevisto']

  if (survival.some(k => lower.includes(k))) return 'survival'
  if (lifestyle.some(k => lower.includes(k))) return 'lifestyle'
  if (goals.some(k => lower.includes(k))) return 'goals'
  if (emergency.some(k => lower.includes(k))) return 'emergency'
  return 'lifestyle'
}
