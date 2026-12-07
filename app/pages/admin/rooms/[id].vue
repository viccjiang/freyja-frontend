<script setup>
import adminRoomAPI from '@/composables/api/adminRoomApi'

definePageMeta({ layout: 'admin', middleware: 'auth' })

const toast = useToast()
const route = useRoute()
const roomId = computed(() => route.params.id)

const isSubmitting = ref(false)
const errorMsg = ref('')

const { data, status, error, refresh } = await adminRoomAPI.getRoom(roomId.value)
const roomData = computed(() => data.value?.result ?? null)

async function handleUpdate(payload) {
  isSubmitting.value = true
  errorMsg.value = ''

  const { error } = await adminRoomAPI.updateRoom(roomId.value, payload, {
    key: `update-room-${Date.now()}`
  })

  if (error.value) {
    errorMsg.value = error.value?.data?.message || '更新失敗，請檢查欄位後重試'
    isSubmitting.value = false
    return
  }

  toast.success('房型更新成功')
  navigateTo('/admin/rooms')
}
</script>

<template>
  <div>
    <div class="mb-8">
      <NuxtLink to="/admin/rooms" class="text-sm text-amber-700 hover:underline">
        &larr; 返回房型列表
      </NuxtLink>
      <h2 class="mt-2 text-2xl font-bold text-gray-800">
        編輯房型 — {{ roomData?.name }}
      </h2>
    </div>

    <div v-if="status === 'idle' || status === 'pending'" role="status" class="py-20 text-center text-gray-500">
      正在載入房型…
    </div>
    <div v-else-if="!roomData" class="py-20 text-center text-gray-600">
      <p role="alert">
        {{ error?.statusCode === 404 ? '找不到此房型。' : '房型載入失敗，請再試一次。' }}
      </p>
      <button
        v-if="error?.statusCode !== 404"
        type="button"
        class="mt-4 rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-100"
        @click="refresh()"
      >
        重新載入房型
      </button>
    </div>

    <template v-else>
      <div v-if="errorMsg" class="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {{ errorMsg }}
      </div>

      <AdminRoomForm
        :initial-data="roomData"
        submit-label="更新房型"
        :is-submitting="isSubmitting"
        @submit="handleUpdate"
      />
    </template>
  </div>
</template>
