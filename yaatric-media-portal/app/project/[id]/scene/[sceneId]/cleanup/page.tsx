'use client'

import { use, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import AIAssistant from '@/components/AIAssistant'
import { useProjectStore } from '@/store/projectStore'
import { api } from '@/lib/api'

export default function CleanupPage({
  params: paramsPromise,
}: {
  params: Promise<{ id: string; sceneId: string }>
}) {
  const params = use(paramsPromise)
  const {
    cleanupSteps, currentCleanupIndex,
    answerCleanupStep, nextCleanupStep,
    roughCutUrl,
  } = useProjectStore()

  const [isProcessing, setIsProcessing] = useState(false)

  const allDone = currentCleanupIndex >= cleanupSteps.length

  const handleYes = async (stepId: string) => {
    setIsProcessing(true)
    try {
      const action = stepId as 'remove_clap' | 'reduce_noise' | 'stabilize' | 'trim_silence'
      const result = await api.roughcut.cleanup(params.sceneId, action)
      if (result.previewUrl) {
        // Update rough cut URL in store with cleaned version
        console.log('Cleanup done:', result.previewUrl)
      }
    } catch (err) {
      console.error('Cleanup failed:', err)
    } finally {
      answerCleanupStep(stepId)
      nextCleanupStep()
      setIsProcessing(false)
    }
  }

  const handleNo = (stepId: string) => {
    answerCleanupStep(stepId)
    nextCleanupStep()
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white">

      {/* Header */}
      <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur border-b border-white/10 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href={`/project/${params.id}/scene/${params.sceneId}/roughcut`}
              className="text-zinc-400 hover:text-white transition-colors"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-base font-semibold">AI Cleanup — Scene {params.sceneId}</h1>
              <p className="text-xs text-zinc-500">
                {currentCleanupIndex}/{cleanupSteps.length} steps completed
              </p>
            </div>
          </div>

          {allDone && (
            <Link
              href={`/project/${params.id}/review`}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-all"
            >
              View Full Review
              <ArrowRight size={15} />
            </Link>
          )}
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-8 flex flex-col gap-8">

        {/* Instruction */}
        <div className="rounded-xl bg-zinc-900 border border-white/10 px-5 py-4">
          <p className="text-sm text-zinc-400">
            🤖 AI will ask step-by-step guidance questions. You decide whether to apply or skip each step.
          </p>
        </div>

        {/* Preview (rough cut) */}
        {roughCutUrl && (
          <div className="rounded-2xl overflow-hidden bg-zinc-900 border border-white/10 aspect-video">
            <video src={roughCutUrl} controls className="w-full h-full" />
          </div>
        )}

        {/* AI Assistant */}
        <AIAssistant
          steps={cleanupSteps}
          currentIndex={currentCleanupIndex}
          isProcessing={isProcessing}
          onYes={handleYes}
          onNo={handleNo}
        />
      </div>
    </main>
  )
}
