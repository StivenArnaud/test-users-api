<template>
  <div class="min-h-screen bg-gray-50">
    <AppHeader />
    
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p class="mt-1 text-sm text-gray-600">
          Gérez les utilisateurs de votre application
        </p>
      </div>

      <UserTable
        @create-user="showUserForm = true"
        @edit-user="handleEditUser"
      />
    </main>

    <!-- Modal formulaire utilisateur -->
    <UserForm
      v-if="showUserForm"
      :user="selectedUser"
      @close="closeUserForm"
      @success="handleUserSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import type { User } from '@/types';
import { useUsersStore } from '@/stores/users';
import AppHeader from '@/components/common/AppHeader.vue';
import UserTable from '@/components/tables/UserTable.vue';
import UserForm from '@/components/forms/UserForm.vue';

const usersStore = useUsersStore();

const showUserForm = ref(false);
const selectedUser = ref<User | null>(null);

const handleEditUser = (user: User) => {
  selectedUser.value = user;
  showUserForm.value = true;
};

const closeUserForm = () => {
  showUserForm.value = false;
  selectedUser.value = null;
};

const handleUserSuccess = () => {
  // Le formulaire se fermera automatiquement
  selectedUser.value = null;
};

onMounted(() => {
  // Charger les utilisateurs au montage
  usersStore.fetchUsers();
});
</script>