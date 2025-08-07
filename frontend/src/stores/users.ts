import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { User, UserCreateRequest, UserUpdateRequest, PaginatedResponse } from '@/types';
import { apiService } from '@/services/api';
import { useNotifications } from '@/stores/notifications';

export const useUsersStore = defineStore('users', () => {
  const users = ref<User[]>([]);
  const pagination = ref({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });
  const isLoading = ref(false);
  const searchQuery = ref('');

  const notifications = useNotifications();

  const fetchUsers = async (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }) => {
    try {
      isLoading.value = true;
      const response = await apiService.getUsers({
        page: params?.page || pagination.value.page,
        limit: params?.limit || pagination.value.limit,
        search: params?.search || searchQuery.value
      });
      
      users.value = response.data;
      pagination.value = response.pagination;
    } catch (error: any) {
      notifications.addNotification({
        type: 'error',
        title: 'Erreur de chargement',
        message: error.response?.data?.error || 'Impossible de charger les utilisateurs'
      });
    } finally {
      isLoading.value = false;
    }
  };

  const createUser = async (userData: UserCreateRequest) => {
    try {
      isLoading.value = true;
      const newUser = await apiService.createUser(userData);
      
      await fetchUsers(); // Recharger la liste
      
      notifications.addNotification({
        type: 'success',
        title: 'Utilisateur créé',
        message: `L'utilisateur ${newUser.nom} a été créé avec succès`
      });
      
      return true;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Erreur lors de la création';
      notifications.addNotification({
        type: 'error',
        title: 'Erreur de création',
        message
      });
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const updateUser = async (id: number, userData: UserUpdateRequest) => {
    try {
      isLoading.value = true;
      const updatedUser = await apiService.updateUser(id, userData);
      
      // Mettre à jour la liste locale
      const index = users.value.findIndex(u => u.id === id);
      if (index !== -1) {
        users.value[index] = updatedUser;
      }
      
      notifications.addNotification({
        type: 'success',
        title: 'Utilisateur mis à jour',
        message: `L'utilisateur ${updatedUser.nom} a été mis à jour`
      });
      
      return true;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Erreur lors de la mise à jour';
      notifications.addNotification({
        type: 'error',
        title: 'Erreur de mise à jour',
        message
      });
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const deleteUser = async (id: number) => {
    try {
      isLoading.value = true;
      await apiService.deleteUser(id);
      
      // Retirer de la liste locale
      users.value = users.value.filter(u => u.id !== id);
      
      notifications.addNotification({
        type: 'success',
        title: 'Utilisateur supprimé',
        message: 'L\'utilisateur a été supprimé avec succès'
      });
      
      return true;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Erreur lors de la suppression';
      notifications.addNotification({
        type: 'error',
        title: 'Erreur de suppression',
        message
      });
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const setPage = (page: number) => {
    pagination.value.page = page;
    fetchUsers();
  };

  const setSearch = (search: string) => {
    searchQuery.value = search;
    pagination.value.page = 1; // Reset à la page 1 lors d'une recherche
    fetchUsers();
  };

  return {
    users,
    pagination,
    isLoading,
    searchQuery,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    setPage,
    setSearch
  };
});