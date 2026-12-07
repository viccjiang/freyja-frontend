import type { UseFetchOptions } from 'nuxt/app'
import type { ApiResponse, Room } from '~/types/api'

const publicRoomOptions = {
  lazy: true,
  server: false,
  retry: 0,
  credentials: 'omit'
} as const

const roomInfoAPI = {
  getRoomsApi: (options: UseFetchOptions<ApiResponse<Room[]>> = {}) => {
    return useFetch<ApiResponse<Room[]>>('/api/rooms', { ...publicRoomOptions, ...options })
  },
  getRoomInfoApi: (id: string) => {
    return useFetch<ApiResponse<Room>>(`/api/rooms/${encodeURIComponent(id)}`, publicRoomOptions)
  }
}

export default roomInfoAPI
