import { Request, Response } from 'express';
import { UserModel } from '../models/User';
import { generateToken } from '../middleware/auth';
import { loginSchema } from '../utils/validation';
import { LoginRequest } from '../types';

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const { error } = loginSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Données invalides',
          details: error.details.map(d => d.message)
        });
      }

      const { email, password }: LoginRequest = req.body;

      // Trouver l'utilisateur
      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          error: 'Identifiants invalides'
        });
      }

      // Vérifier si l'utilisateur est actif
      if (!user.actif) {
        return res.status(401).json({
          error: 'Compte désactivé'
        });
      }

      // Vérifier le mot de passe
      const isValidPassword = await UserModel.verifyPassword(user, password);
      if (!isValidPassword) {
        return res.status(401).json({
          error: 'Identifiants invalides'
        });
      }

      // Générer le token JWT
      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role
      });

      res.json({
        message: 'Connexion réussie',
        token,
        user: {
          id: user.id,
          nom: user.nom,
          email: user.email,
          role: user.role,
          actif: user.actif
        }
      });
    } catch (error) {
      console.error('Erreur lors de la connexion:', error);
      res.status(500).json({
        error: 'Erreur interne du serveur'
      });
    }
  }
}