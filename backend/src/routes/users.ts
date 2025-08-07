import { Router } from 'express';
import { UserController } from '../controllers/userController';
import { authenticateToken, requireAdmin, requireSelfOrAdmin } from '../middleware/auth';

const router = Router();

// Routes protégées
router.use(authenticateToken);

// GET /users - Liste des utilisateurs (admin seulement)
router.get('/', requireAdmin, UserController.getUsers);

// POST /users - Créer un utilisateur (admin seulement)
router.post('/', requireAdmin, UserController.createUser);

// GET /users/me - Profil de l'utilisateur connecté
router.get('/me', UserController.getCurrentUser);

// PUT /users/:id - Modifier un utilisateur (soi-même ou admin)
router.put('/:id', requireSelfOrAdmin, UserController.updateUser);

// DELETE /users/:id - Supprimer un utilisateur (admin seulement)
router.delete('/:id', requireAdmin, UserController.deleteUser);

export default router;