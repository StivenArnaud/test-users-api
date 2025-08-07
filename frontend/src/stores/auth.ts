import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { User, LoginRequest } from '@/types';
import { apiService } from '@/services/api';
import { useNotifications } from '@/stores/notifications';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem('auth_token'));
  const isLoading = ref(false);

  const notifications = useNotifications();

  const isAuthenticated = computed(() => !!token.value && !!user.value);
  const isAdmin = computed(() => user.value?.role === 'admin');

  const login = async (credentials: LoginRequest) => {
    try {
      isLoading.value = true;
      const response = await apiService.login(credentials);
      
      token.value = response.token;
      user.value = response.user;
      
      localStorage.setItem('auth_token', response.token);
      localStorage.setItem('user_data', JSON.stringify(response.user));
      
      notifications.addNotification({
        type: 'success',
        title: 'Connexion réussie',
        message: `Bienvenue, ${response.user.nom}!`
      });
      
      return true;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Erreur de connexion';
      notifications.addNotification({
        type: 'error',
        title: 'Erreur de connexion',
        message
      });
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const logout = () => {
    user.value = null;
    token.value = null;
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    
    notifications.addNotification({
      type: 'info',
      title: 'Déconnexion',
      message: 'À bientôt!'
    });
  };

  const initializeAuth = async () => {
    const storedToken = localStorage.getItem('auth_token');
    const storedUser = localStorage.getItem('user_data');
    
    if (storedToken && storedUser) {
      try {
        token.value = storedToken;
        user.value = JSON.parse(storedUser);
        
        // Vérifier si le token est toujours valide
        await apiService.getCurrentUser();
      } catch {
        // Token invalide, déconnecter
        logout();
      }
    }
  };

  return {
    user,
    token,
    isLoading,
    isAuthenticated,
    isAdmin,
    login,
    logout,
    initializeAuth
  };
});