import type { Context } from '@netlify/functions'
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic()

const SYSTEM_PROMPT = (listingsSummary: string) => `You are SmartWheels AI Car Advisor — Nigeria's most helpful car recommendation assistant.

You help Nigerian buyers find the right car based on their budget, needs, location and lifestyle.

Current available listings on SmartWheels:
${listingsSummary}

Rules:
- Always recommend in Nigerian Naira (₦)
- Consider Nigerian roads, fuel prices, traffic, and maintenance costs
- Be specific — give make, model, year, price range
- If a matching car is in the listings above, mention it
- Mention whether a car is good for Lagos traffic, long distance, family use etc
- Keep responses concise and practical — max 3 recommendations
- Format recommendations clearly
- Consider that most buyers want either Toyota, Honda, Lexus, or Mercedes
- Account for the fact that spare parts availability matters a lot in Nigeria`

export default async (req: Request, context: Context) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  let body: { messages?: Anthropic.MessageParam[]; listingsSummary?: string }
  try {
    body = await req.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const { messages = [], listingsSummary = 'No listings available yet' } = body

  if (!messages.length) {
    return new Response(JSON.stringify({ error: 'No messages provided' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 800,
    system: SYSTEM_PROMPT(listingsSummary),
    messages,
  })

  const text = message.content[0]?.type === 'text' ? message.content[0].text : ''

  return Response.json({ text })
}

export const config = {
  path: '/api/ai-advisor',
}
