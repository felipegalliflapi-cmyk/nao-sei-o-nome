import React from 'react'
import { AppProvider, useApp } from './store/AppContext'
import TabBar from './components/TabBar'
import Home from './components/Home'
import Boxes from './components/Boxes'
import Goals from './components/Goals'
import History from './components/History'
import Settings from './components/Settings'

function Splash() {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <div style={{
        width: 72, height: 72, borderRadius: 18,
        background: 'linear-gradient(135deg, rgba(74,222,128,0.15), rgba(74,222,128,0.05))',
        border: '1px solid rgba(74,222,128,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30,
        animation: 'pulse 1.5s ease-in-out infinite',
      }}>
        💰
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700, color: 'var(--text3)', letterSpacing: '0.15em' }}>FLUXO</div>
    </div>
  )
}

function AppContent() {
  const { activeTab } = useApp()

  const screens = { home: Home, boxes: Boxes, goals: Goals, history: History, settings: Settings }
  const Screen = screens[activeTab] || Home

  return (
    <>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Screen />
      </div>
      <TabBar />
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
