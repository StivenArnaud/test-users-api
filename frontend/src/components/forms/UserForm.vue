<template>
  <div class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50" @click="handleBackdropClick">
    <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
      <div class="mt-3">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-medium text-gray-900">
            {{ isEdit ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur' }}
          </h3>
          <button
            @click="$emit('close')"
            class="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon class="h-6 w-6" />
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <label for="nom" class="block text-sm font-medium text-gray-700">Nom</label>
            <input
              id="nom"
              v-model="form.nom"
              type="text"
              required
              class="mt-1 p-2 block w-full border-gray-400 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            >
          </div>

          <div>
            <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
            <input
              id="email"
              v-model="form.email"
              type="email"
              required
              class="mt-1 p-2 block w-full border-gray-400 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            >
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-gray-700">
              Mot de passe {{ isEdit ? '(laisser vide pour ne pas changer)' : '' }}
            </label>
            <input
              id="password"
              v-model="form.password"
              type="password"
              :required="!isEdit"
              class="mt-1 p-2 block w-full border-gray-400 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            >
          </div>

          <div>
            <label for="role" class="block text-sm font-medium text-gray-700">Rôle</label>
            <select
              id="role"
              v-model="form.role"
              class="mt-1 p-2 block w-full border-gray-400 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            >
              <option value="user">Utilisateur</option>
              <option value="admin">Administrateur</option>
            </select>
          </div>

          <div class="flex items-center">
            <input
              id="actif"
              v-model="form.actif"
              type="checkbox"
              class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            >
            <label for="actif" class="ml-2 block text-sm text-gray-900">
              Compte actif
            </label>
          </div>

          <div class="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              @click="$emit('close')"
              class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Annuler
            </button>
            <button
              type="submit"
              :disabled="isLoading"
              class="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LoadingSpinner v-if="isLoading" size="sm" />
              <span v-else>{{ isEdit ? 'Modifier' : 'Créer' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import { XMarkIcon } from '@heroicons/vue/24/outline';
import { storeToRefs } from 'pinia';
import type { User, UserCreateRequest, UserUpdateRequest } from '@/types';
import { useUsersStore } from '@/stores/users';
import LoadingSpinner from '@/components/common/LoadingSpinner.vue';

interface Props {
  user?: User | null;
}

interface Emits {
  close: () => void;
  success: () => void;
}

const props = withDefaults(defineProps<Props>(), {
  user: null
});

const emit = defineEmits<Emits>();

const usersStore = useUsersStore();
const { isLoading } = storeToRefs(usersStore);

const isEdit = !!props.user;

const form = reactive({
  nom: '',
  email: '',
  password: '',
  role: 'user' as 'user' | 'admin',
  actif: true
});

// Initialiser le formulaire si on édite un utilisateur
watch(() => props.user, (user) => {
  if (user) {
    form.nom = user.nom;
    form.email = user.email;
    form.password = '';
    form.role = user.role;
    form.actif = user.actif;
  } else {
    // Reset du formulaire pour la création
    form.nom = '';
    form.email = '';
    form.password = '';
    form.role = 'user';
    form.actif = true;
  }
}, { immediate: true });

const handleSubmit = async () => {
  let success = false;
  
  if (isEdit && props.user) {
    // Mise à jour
    const updateData: UserUpdateRequest = {
      nom: form.nom,
      email: form.email,
      role: form.role,
      actif: form.actif
    };
    
    // Ajouter le mot de passe seulement s'il est renseigné
    if (form.password.trim()) {
      updateData.password = form.password;
    }
    
    success = await usersStore.updateUser(props.user.id, updateData);
  } else {
    // Création
    const createData: UserCreateRequest = {
      nom: form.nom,
      email: form.email,
      password: form.password,
      role: form.role,
      actif: form.actif
    };
    
    success = await usersStore.createUser(createData);
  }
  
  if (success) {
    emit('success');
    emit('close');
  }
};

const handleBackdropClick = (event: Event) => {
  if (event.target === event.currentTarget) {
    emit('close');
  }
};
</script>
