<template>
  <header class="bg-white shadow-sm border-b border-gray-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-16">
        <div class="flex items-center">
          <h1 class="text-xl font-semibold text-gray-900">
            Gestion des Utilisateurs
          </h1>
        </div>
        
        <div class="flex items-center space-x-4">
          <div class="flex items-center text-sm text-gray-600">
            <span class="font-medium">{{ user?.nom }}</span>
            <span 
              :class="[
                'ml-2 px-2 py-1 rounded-full text-xs font-medium',
                user?.role === 'admin' 
                  ? 'bg-purple-100 text-purple-800'
                  : 'bg-blue-100 text-blue-800'
              ]"
            >
              {{ user?.role }}
            </span>
          </div>
          
          <button
            @click="handleLogout"
            class="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-gray-500 bg-white hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <ArrowRightOnRectangleIcon class="h-4 w-4 mr-1" />
            Déconnexion
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ArrowRightOnRectangleIcon } from '@heroicons/vue/24/outline';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const authStore = useAuthStore();
const { user } = storeToRefs(authStore);

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};
</script>