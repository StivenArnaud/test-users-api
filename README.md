## BACKEND

## 13. .env
```env
NODE_ENV=development
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

## Installation et utilisation

1. **Installation des dépendances :**
```bash
npm install
```

2. **Développement :**
```bash
npm run dev
```
## Endpoints disponibles

### Authentification
- `POST /api/auth/login` - Connexion utilisateur

### Utilisateurs
- `GET /api/users` - Liste paginée des utilisateurs (admin)
- `POST /api/users` - Créer un utilisateur (admin)
- `GET /api/users/me` - Profil utilisateur connecté
- `PUT /api/users/:id` - Modifier un utilisateur (soi-même ou admin)
- `DELETE /api/users/:id` - Supprimer un utilisateur (admin)


### Utilisateur par défaut
- `Base de données initialisée avec utilisateur admin par défaut`
- `Email: admin@example.com`
- `Mot de passe: admin123`  




# frontend

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```