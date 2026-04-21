import React, { createContext, useContext, useReducer, useEffect } from 'react'
import {
  loadAllocations, saveAllocations,
  loadBoxes, saveBoxes,
  loadTransactions, saveTransactions,
  loadGoals, saveGoals,
  generateId, todayISO
} from '../utils/storage'

const AppContext = createContext(null)

const initialState = {
  allocations: loadAllocations(),
  boxes: loadBoxes(),
  transactions: loadTransactions(),
  goals: loadGoals(),
  activeTab: 'home',
  loading: false,
}

function applyBoxUpdate(boxes, id, delta) {
  return boxes.map(b => b.id === id ? { ...b, balance: Math.max(0, (b.balance || 0) + delta) } : b)
}

function reducer(state, action) {
  switch (action.type) {

    case 'ADD_INCOME': {
      const { amount, note } = action.payload
      const allocs = state.allocations
      const totalPct = allocs.reduce((s, a) => s + a.pct, 0)

      let boxes = [...state.boxes]
      let newTxs = []

      allocs.forEach(alloc => {
        const share = (alloc.pct / totalPct) * amount
        boxes = applyBoxUpdate(boxes, alloc.id, share)
        newTxs.push({
          id: generateId(),
          type: 'income_split',
          amount: share,
          boxId: alloc.id,
          note: note || 'Entrada',
          date: todayISO(),
          parentNote: note,
        })
      })

      const incomeRecord = {
        id: generateId(),
        type: 'income',
        amount,
        note: note || 'Entrada',
        date: todayISO(),
        splits: newTxs.map(t => ({ boxId: t.boxId, amount: t.amount })),
      }

      const transactions = [incomeRecord, ...newTxs, ...state.transactions]
      saveBoxes(boxes)
      saveTransactions(transactions)
      return { ...state, boxes, transactions }
    }

    case 'ADD_EXPENSE': {
      const { amount, boxId, description, simulate } = action.payload
      if (simulate) return state

      const boxes = applyBoxUpdate(state.boxes, boxId, -amount)
      const tx = {
        id: generateId(),
        type: 'expense',
        amount,
        boxId,
        note: description,
        date: todayISO(),
      }
      const transactions = [tx, ...state.transactions]
      saveBoxes(boxes)
      saveTransactions(transactions)
      return { ...state, boxes, transactions }
    }

    case 'SET_ALLOCATIONS': {
      const allocations = action.payload
      saveAllocations(allocations)
      return { ...state, allocations }
    }

    case 'UPDATE_GOAL': {
      const goals = state.goals.map(g => g.id === action.payload.id ? { ...g, ...action.payload } : g)
      saveGoals(goals)
      return { ...state, goals }
    }

    case 'ADD_GOAL': {
      const goals = [action.payload, ...state.goals]
      saveGoals(goals)
      return { ...state, goals }
    }

    case 'DELETE_GOAL': {
      const goals = state.goals.filter(g => g.id !== action.payload)
      saveGoals(goals)
      return { ...state, goals }
    }

    case 'DELETE_TRANSACTION': {
      const tx = state.transactions.find(t => t.id === action.payload)
      if (!tx || tx.type !== 'expense') return state
      const boxes = applyBoxUpdate(state.boxes, tx.boxId, tx.amount)
      const transactions = state.transactions.filter(t => t.id !== action.payload)
      saveBoxes(boxes)
      saveTransactions(transactions)
      return { ...state, boxes, transactions }
    }

    case 'SET_TAB':
      return { ...state, activeTab: action.payload }

    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const addIncome = (amount, note) => dispatch({ type: 'ADD_INCOME', payload: { amount, note } })
  const addExpense = (amount, boxId, description) => dispatch({ type: 'ADD_EXPENSE', payload: { amount, boxId, description } })
  const setAllocations = (allocations) => dispatch({ type: 'SET_ALLOCATIONS', payload: allocations })
  const updateGoal = (goal) => dispatch({ type: 'UPDATE_GOAL', payload: goal })
  const addGoal = (goal) => dispatch({ type: 'ADD_GOAL', payload: { ...goal, id: generateId() } })
  const deleteGoal = (id) => dispatch({ type: 'DELETE_GOAL', payload: id })
  const deleteTransaction = (id) => dispatch({ type: 'DELETE_TRANSACTION', payload: id })
  const setTab = (tab) => dispatch({ type: 'SET_TAB', payload: tab })

  const getBox = (id) => state.boxes.find(b => b.id === id) || { balance: 0 }
  const getAlloc = (id) => state.allocations.find(a => a.id === id)
  const totalBalance = state.boxes.reduce((s, b) => s + (b.balance || 0), 0)

  const lifestyleBox = getBox('lifestyle')
  const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()
  const dayOfMonth = new Date().getDate()
  const daysLeft = Math.max(1, daysInMonth - dayOfMonth + 1)
  const dailyBudget = (lifestyleBox.balance || 0) / daysLeft
  const weeklyBudget = dailyBudget * 7

  const todayExpenses = state.transactions
    .filter(t => t.type === 'expense' && t.date === todayISO())
    .reduce((s, t) => s + t.amount, 0)

  const canSpendToday = Math.max(0, dailyBudget - todayExpenses)

  return (
    <AppContext.Provider value={{
      ...state,
      addIncome, addExpense, setAllocations,
      updateGoal, addGoal, deleteGoal,
      deleteTransaction, setTab,
      getBox, getAlloc,
      totalBalance,
      dailyBudget, weeklyBudget,
      todayExpenses, canSpendToday,
      daysLeft,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be inside AppProvider')
  return ctx
}
