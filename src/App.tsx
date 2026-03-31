import { useState, useEffect } from 'react'
import { LanguageProvider } from './contexts/LanguageContext'
import Landing from './components/app/Landing'
import SelfCareCheck from './components/app/SelfCareCheck'
import AdvicePage from './components/app/AdvicePage'
import ClinicianMode from './components/app/ClinicianMode'
import Dashboard from './components/app/Dashboard'

type Page = 'landing' | 'check' | 'clinician' | 'advice' | 'dashboard'

function AppRouter() {
  const [page, setPage] = useState<Page>('landing')
  const [adviceData, setAdviceData] = useState<string>('')
  const [clinicianNote, setClinicianNote] = useState<string>('')
  const [isClinicianGenerated, setIsClinicianGenerated] = useState(false)

  useEffect(() => {
    const hash = window.location.hash
    if (hash.startsWith('#data=')) {
      const data = hash.slice(6)
      if (data) {
        setAdviceData(data)
        setPage('advice')
      }
    } else if (hash === '#dashboard') {
      setPage('dashboard')
    }
  }, [])

  const handleCheckComplete = (encoded: string) => {
    setAdviceData(encoded)
    setIsClinicianGenerated(false)
    setClinicianNote('')
    window.location.hash = `data=${encoded}`
    setPage('advice')
  }

  const handleClinicianGenerate = (encoded: string, note: string) => {
    setAdviceData(encoded)
    setClinicianNote(note)
    setIsClinicianGenerated(true)
    window.location.hash = `data=${encoded}`
    setPage('advice')
  }

  const handleBackToLanding = () => {
    window.location.hash = ''
    setPage('landing')
    setAdviceData('')
    setClinicianNote('')
    setIsClinicianGenerated(false)
  }

  switch (page) {
    case 'check':
      return (
        <SelfCareCheck
          onComplete={handleCheckComplete}
          onBack={handleBackToLanding}
        />
      )
    case 'clinician':
      return (
        <ClinicianMode
          onGenerateAdvice={handleClinicianGenerate}
          onBack={handleBackToLanding}
        />
      )
    case 'advice':
      return (
        <AdvicePage
          encodedData={adviceData}
          onBack={handleBackToLanding}
          clinicianNote={clinicianNote}
          isClinicianGenerated={isClinicianGenerated}
        />
      )
    case 'dashboard':
      return (
        <Dashboard onBack={handleBackToLanding} />
      )
    default:
      return (
        <Landing
          onNavigate={(target) => setPage(target)}
        />
      )
  }
}

export default function App() {
  return (
    <LanguageProvider>
      <AppRouter />
    </LanguageProvider>
  )
}
