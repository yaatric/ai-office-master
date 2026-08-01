'use client'

import { CheckCircle2, Loader2, Sparkles } from 'lucide-react'
import { CleanupStep } from '@/store/projectStore'

interface AIAssistantProps {
  steps: CleanupStep[]
  currentIndex: number
  isProcessing: boolean
  onYes: (stepId: string) => void
  onNo: (stepId: string) => void
}

export default function AIAssistant({
  steps,
  currentIndex,
  isProcessing,
  onYes,
  onNo,
}: AIAssistantProps) {
  const currentStep = steps[currentIndex]
  const completedSteps = steps.filter((s) => s.answered)
  const allDone = currentIndex >= steps.length

  return (
    <div className="flex flex-col gap-4">
      {/* Completed steps */}
      {completedSteps.map((step) => (
        <div
          key={step.id}
          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-900/50 border border-white/5 opacity-60"
        >
          <CheckCircle2 size={16} className="text-emerald-400 flex-shrink-0" />
          <span className="text-sm text-zinc-400">{step.label}</span>
          <span className="ml-auto text-xs text-zinc-600">
            {step.applied ? 'Applied' : 'Skipped'}
          </span>
        </div>
      ))}

      {/* Current question */}
      {!allDone && currentStep && (
        <div className="rounded-2xl border border-violet-500/30 bg-violet-950/20 p-5">
          {/* AI badge */}
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-violet-600/30 flex items-center justify-center">
              <Sparkles size={14} className="text-violet-300" />
            </div>
            <span className="text-xs text-violet-400 font-medium">AI Assistant</span>
          </div>

          {/* Question */}
          <p className="text-white text-base leading-relaxed mb-6">
            {currentStep.question}
          </p>

          {/* Yes / No buttons */}
          <div className="flex gap-3">
            <button
              disabled={isProcessing}
              onClick={() => onYes(currentStep.id)}
              className={`
                flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all
                ${isProcessing
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  : 'bg-violet-600 hover:bg-violet-500 text-white'
                }
              `}
            >
              {isProcessing
                ? <span className="flex items-center justify-center gap-2"><Loader2 size={14} className="animate-spin" /> Processing...</span>
                : '✅ Yes, apply'
              }
            </button>
            <button
              disabled={isProcessing}
              onClick={() => onNo(currentStep.id)}
              className={`
                flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-all
                ${isProcessing
                  ? 'border-zinc-700 text-zinc-600 cursor-not-allowed'
                  : 'border-white/10 hover:border-white/30 text-zinc-300 hover:text-white'
                }
              `}
            >
              ❌ No, skip
            </button>
          </div>
        </div>
      )}

      {/* All done */}
      {allDone && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-5 text-center">
          <CheckCircle2 size={32} className="text-emerald-400 mx-auto mb-2" />
          <p className="text-white font-semibold">All AI Cleanup Steps Completed!</p>
          <p className="text-zinc-400 text-sm mt-1">
            Now proceed to lock scene or move to the next stage.
          </p>
        </div>
      )}
    </div>
  )
}
