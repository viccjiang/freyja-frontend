import type { H3Event } from 'h3'
import type { ApiResponse, Room } from '~~/app/types/api'

function roomApiError(event: H3Event, statusCode: number, message: string) {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  setResponseStatus(event, statusCode)
  return { status: false, message }
}

export async function getPublicRooms(event: H3Event, id?: string) {
  if (id !== undefined && !/^[a-f\d]{24}$/i.test(id)) {
    return roomApiError(event, 404, 'Room not found')
  }

  const { apiBase } = useRuntimeConfig(event).public
  if (!apiBase) {
    return roomApiError(event, 503, 'Room API unavailable')
  }

  const response = await $fetch.raw<ApiResponse<Room | Room[]>>(`/api/v1/rooms/${id ?? ''}`, {
    baseURL: apiBase,
    ignoreResponseError: true,
    retry: 0,
    timeout: 65_000
  }).catch(() => null)

  if (id && response?.status === 404) {
    return roomApiError(event, 404, 'Room not found')
  }

  const data = response?._data
  const result = data?.result
  const validResult = id
    ? result && typeof result === 'object' && !Array.isArray(result)
    : Array.isArray(result)
  if (!response?.ok || data?.status !== true || !validResult) {
    return roomApiError(event, 502, 'Room API unavailable')
  }

  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, must-revalidate')
  setResponseHeader(event, 'Vercel-CDN-Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300')
  return { status: true, result }
}
