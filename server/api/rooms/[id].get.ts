export default defineEventHandler((event) => getPublicRooms(event, getRouterParam(event, 'id') ?? ''))
