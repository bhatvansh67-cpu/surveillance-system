export const BACKEND_BASE_URL = 'http://localhost:8000'

type HttpMethod = 'GET' | 'POST'

type RequestOptions = {
  method?: HttpMethod
  body?: unknown
  timeoutMs?: number
  signal?: AbortSignal
}

export class HttpError extends Error {
  status: number
  bodyText: string

  constructor(message: string, status: number, bodyText: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.bodyText = bodyText
  }
}

export async function httpJson<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, timeoutMs = 4500, signal } = options

  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs)

  try {
    const res = await fetch(`${BACKEND_BASE_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: mergeSignals(signal, controller.signal),
    })

    if (!res.ok) {
      const bodyText = await safeReadText(res)
      throw new HttpError(`Request failed: ${method} ${path}`, res.status, bodyText)
    }

    return (await res.json()) as T
  } finally {
    window.clearTimeout(timeout)
  }
}

function mergeSignals(a?: AbortSignal, b?: AbortSignal): AbortSignal | undefined {
  if (!a) return b
  if (!b) return a
  const controller = new AbortController()
  const onAbort = () => controller.abort()
  a.addEventListener('abort', onAbort, { once: true })
  b.addEventListener('abort', onAbort, { once: true })
  return controller.signal
}

async function safeReadText(res: Response): Promise<string> {
  try {
    return await res.text()
  } catch {
    return ''
  }
}
