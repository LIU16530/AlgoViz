import { post } from './index'

export interface AIPreviewResponse {
  preview: string
  model: string
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

export interface AIStepExplanationResponse {
  explanation: string
}

export async function generateCodePreview(
  code: string,
  algorithmName?: string
): Promise<{ code: number; msg: string; data: AIPreviewResponse }> {
  return post('/ai/generate-preview', { code, algorithmName })
}

export async function explainStep(
  step: { action: string; message: string },
  algorithmName?: string,
  variables?: Record<string, unknown>
): Promise<{ code: number; msg: string; data: AIStepExplanationResponse }> {
  return post('/ai/explain-step', { step, algorithmName, variables })
}
