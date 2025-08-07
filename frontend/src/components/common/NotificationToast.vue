<template>
  <div class="fixed w-full top-4 left-4 right-0 z-50 space-y-2">
    <TransitionGroup
      name="notification"
      tag="div"
      class="space-y-2"
    >
      <div
        v-for="notification in notifications"
        :key="notification.id"
        :class="[
          'max-w-sm w-full bg-white shadow-lg rounded-lg pointer-events-auto overflow-hidden border-l-4',
          {
            'border-green-400': notification.type === 'success',
            'border-red-400': notification.type === 'error',
            'border-yellow-400': notification.type === 'warning',
            'border-blue-400': notification.type === 'info',
          }
        ]"
      >
        <div class="p-4">
          <div class="flex items-start">
            <div class="flex-shrink-0">
              <CheckCircleIcon
                v-if="notification.type === 'success'"
                class="h-5 w-5 text-green-400"
              />
              <ExclamationTriangleIcon
                v-else-if="notification.type === 'warning'"
                class="h-5 w-5 text-yellow-400"
              />
              <XCircleIcon
                v-else-if="notification.type === 'error'"
                class="h-5 w-5 text-red-400"
              />
              <InformationCircleIcon
                v-else
                class="h-5 w-5 text-blue-400"
              />
            </div>
            <div class="ml-3 w-0 flex-1">
              <p class="text-sm font-medium text-gray-900">
                {{ notification.title }}
              </p>
              <p 
                v-if="notification.message" 
                class="mt-1 text-sm text-gray-500"
              >
                {{ notification.message }}
              </p>
            </div>
            <div class="ml-4 flex-shrink-0 flex">
              <button
                @click="removeNotification(notification.id)"
                class="bg-white rounded-md inline-flex text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                <XMarkIcon class="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import { 
  CheckCircleIcon, 
  ExclamationTriangleIcon, 
  XCircleIcon, 
  InformationCircleIcon,
  XMarkIcon 
} from '@heroicons/vue/24/outline';
import { storeToRefs } from 'pinia';
import { useNotifications } from '@/stores/notifications';

const notificationStore = useNotifications();
const { notifications } = storeToRefs(notificationStore);
const { removeNotification } = notificationStore;
</script>

<style scoped>
.notification-enter-active,
.notification-leave-active {
  transition: all 0.3s ease;
}

.notification-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.notification-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>