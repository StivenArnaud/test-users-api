import { Request, Response } from 'express';
import { UserModel } from '../models/User';
import { createUserSchema, updateUserSchema, querySchema } from '../utils/validation';
import { QueryParams, PaginatedResponse, User } from '../types';

export class UserController {
  static async getUsers(req: Request, res: Response) {
    try {
      const { error } = querySchema.validate(req.query);
      if (error) {
        return res.status(400).json({
          error: 'Paramètres de requête invalides',
          details: error.details.map(d => d.message)
        });
      }

      const {
        page = '1',
        limit = '10',
        search,
        nom,
        email
      }: QueryParams = req.query;

      const pageNum = parseInt(page);
      const limitNum = Math.min(parseInt(limit), 100); // Limite max de 100

      const result = await UserModel.findAll(pageNum, limitNum, search, nom, email);

      const response: PaginatedResponse<Partial<User>> = {
        data: result.users.map(user => ({
          id: user.id,
          nom: user.nom,
          email: user.email,
          role: user.role,
          actif: user.actif,
          dateCreation: user.dateCreation
        })),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: result.total,
          totalPages: result.totalPages
        }
      };

      res.json(response);
    } catch (error) {
      console.error('Erreur lors de la récupération des utilisateurs:', error);
      res.status(500).json({
        error: 'Erreur interne du serveur'
      });
    }
  }

  static async createUser(req: Request, res: Response) {
    try {
      const { error } = createUserSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Données invalides',
          details: error.details.map(d => d.message)
        });
      }

      // Vérifier si l'email existe déjà
      const existingUser = await UserModel.findByEmail(req.body.email);
      if (existingUser) {
        return res.status(409).json({
          error: 'Un utilisateur avec cet email existe déjà'
        });
      }

      const newUser = await UserModel.create(req.body);

      res.status(201).json({
        message: 'Utilisateur créé avec succès',
        user: {
          id: newUser.id,
          nom: newUser.nom,
          email: newUser.email,
          role: newUser.role,
          actif: newUser.actif,
          dateCreation: newUser.dateCreation
        }
      });
    } catch (error) {
      console.error('Erreur lors de la création de l\'utilisateur:', error);
      res.status(500).json({
        error: 'Erreur interne du serveur'
      });
    }
  }

  static async updateUser(req: Request, res: Response) {
    try {
      const { error } = updateUserSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Données invalides',
          details: error.details.map(d => d.message)
        });
      }

      const userId = parseInt(req.params.id);
      
      // Vérifier si l'utilisateur existe
      const existingUser = await UserModel.findById(userId);
      if (!existingUser) {
        return res.status(404).json({
          error: 'Utilisateur non trouvé'
        });
      }

      // Vérifier si l'email est déjà utilisé par un autre utilisateur
      if (req.body.email) {
        const userWithEmail = await UserModel.findByEmail(req.body.email);
        if (userWithEmail && userWithEmail.id !== userId) {
          return res.status(409).json({
            error: 'Cet email est déjà utilisé par un autre utilisateur'
          });
        }
      }

      const updatedUser = await UserModel.update(userId, req.body);

      res.json({
        message: 'Utilisateur mis à jour avec succès',
        user: {
          id: updatedUser!.id,
          nom: updatedUser!.nom,
          email: updatedUser!.email,
          role: updatedUser!.role,
          actif: updatedUser!.actif,
          dateCreation: updatedUser!.dateCreation
        }
      });
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'utilisateur:', error);
      res.status(500).json({
        error: 'Erreur interne du serveur'
      });
    }
  }

  static async deleteUser(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.id);
      
      // Vérifier si l'utilisateur existe
      const existingUser = await UserModel.findById(userId);
      if (!existingUser) {
        return res.status(404).json({
          error: 'Utilisateur non trouvé'
        });
      }

      // Empêcher la suppression de son propre compte
      if (req.user && req.user.userId === userId) {
        return res.status(400).json({
          error: 'Vous ne pouvez pas supprimer votre propre compte'
        });
      }

      const deleted = await UserModel.delete(userId);
      
      if (deleted) {
        res.json({
          message: 'Utilisateur supprimé avec succès'
        });
      } else {
        res.status(500).json({
          error: 'Erreur lors de la suppression'
        });
      }
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'utilisateur:', error);
      res.status(500).json({
        error: 'Erreur interne du serveur'
      });
    }
  }

  static async getCurrentUser(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: 'Non authentifié'
        });
      }

      const user = await UserModel.findById(req.user.userId);
      if (!user) {
        return res.status(404).json({
          error: 'Utilisateur non trouvé'
        });
      }

      res.json({
        user: {
          id: user.id,
          nom: user.nom,
          email: user.email,
          role: user.role,
          actif: user.actif,
          dateCreation: user.dateCreation
        }
      });
    } catch (error) {
      console.error('Erreur lors de la récupération du profil:', error);
      res.status(500).json({
        error: 'Erreur interne du serveur'
      });
    }
  }
}