import { useEffect } from 'react'
import { useColorStore } from './store/useColorStore'
import { Header } from './components/layout/Header'
import { StepNav } from './components/layout/StepNav'
import { Step1Panel } from './components/step1/Step1Panel'
import { Step2Panel } from './components/step2/Step2Panel'
import { Step3Panel } from './components/step3/Step3Panel'
import { Step4Panel } from './components/step4/Step4Panel'
import { UIPreviewPanel } from './components/preview/UIPreviewPanel'
import { ExportModal } from './components/export/ExportModal'
import { TourOverlay } from './components/tour/TourOverlay'
import { useKeyboard } from './hooks/useKeyboard'

export function App() {
  const currentStep = useColorStore(s => s.currentStep)
  const undo = useColorStore(s => s.undo)
  const generatePalette = useColorStore(s => s.generatePalette)
  const palette = useColorStore(s => s.palette)

  // Generate initial palette on first load if none exists
  useEffect(() => {
    if (palette.length === 0) {
      generatePalette()
    }
  }, [])

  useKeyboard({
    'ctrl+z': () => undo(),
    'meta+z': () => undo(),
  })

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[var(--color-canvas)]">
      <Header />

      {/* Step navigation */}
      <div className="shrink-0 border-b border-[var(--color-border)] px-4">
        <StepNav />
      </div>

      {/* Step content */}
      <main className="flex-1 overflow-hidden">
        {currentStep === 1 && <Step1Panel />}
        {currentStep === 2 && <Step2Panel />}
        {currentStep === 3 && <Step3Panel />}
        {currentStep === 4 && <Step4Panel />}
      </main>

      {/* Overlays */}
      <UIPreviewPanel />
      <ExportModal />
      <TourOverlay />
    </div>
  )
}
