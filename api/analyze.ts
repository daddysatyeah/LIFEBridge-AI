import { makeHandler } from '../server/handler.ts'

const analyze = makeHandler(process.env)
export const maxDuration = 30

export default {
  fetch(request: Request) {
    const client = request.headers.get('x-vercel-forwarded-for') ?? 'unknown'
    return analyze(request, client)
  },
}
