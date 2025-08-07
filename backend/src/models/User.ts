import { database } from '../config/database';
import { User, UserCreateRequest, UserUpdateRequest } from '../types';
import bcrypt from 'bcryptjs';

// Interface pour le résultat de la base de données
interface DatabaseRunResult {
  lastID?: number;
  changes: number;
}

export class UserModel {
  static async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
    nom?: string,
    email?: string
  ) {
    let query = `
      SELECT id, nom, email, role, actif, dateCreation 
      FROM users 
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIndex = 1;

    if (search) {
      query += ` AND (nom LIKE ? OR email LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    if (nom) {
      query += ` AND nom LIKE ?`;
      params.push(`%${nom}%`);
    }

    if (email) {
      query += ` AND email LIKE ?`;
      params.push(`%${email}%`);
    }

    // Compter le total
    const countQuery = `SELECT COUNT(*) as total FROM (${query})`;
    const countResult = await database.get(countQuery, params);
    const total = countResult.total;

    // Ajouter la pagination
    const offset = (page - 1) * limit;
    query += ` ORDER BY dateCreation DESC LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const users = await database.all(query, params);
    
    return {
      users,
      total,
      totalPages: Math.ceil(total / limit)
    };
  }

  static async findById(id: number): Promise<User | null> {
    const user = await database.get(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );
    return user || null;
  }

  static async findByEmail(email: string): Promise<User | null> {
    const user = await database.get(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return user || null;
  }

  static async create(userData: UserCreateRequest): Promise<User> {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const result: DatabaseRunResult = await database.run(
      `INSERT INTO users (nom, email, password, role, actif) 
       VALUES (?, ?, ?, ?, ?)`,
      [
        userData.nom,
        userData.email,
        hashedPassword,
        userData.role || 'user',
        userData.actif !== undefined ? userData.actif : true
      ]
    );

    if (!result.lastID) {
      throw new Error('Impossible de récupérer l\'ID du nouvel utilisateur');
    }

    const newUser = await this.findById(result.lastID);
    if (!newUser) {
      throw new Error('Utilisateur créé mais introuvable');
    }
    
    return newUser;
  }

  static async update(id: number, userData: UserUpdateRequest): Promise<User | null> {
    const updates: string[] = [];
    const params: any[] = [];

    if (userData.nom !== undefined) {
      updates.push('nom = ?');
      params.push(userData.nom);
    }
    if (userData.email !== undefined) {
      updates.push('email = ?');
      params.push(userData.email);
    }
    if (userData.password !== undefined) {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      updates.push('password = ?');
      params.push(hashedPassword);
    }
    if (userData.role !== undefined) {
      updates.push('role = ?');
      params.push(userData.role);
    }
    if (userData.actif !== undefined) {
      updates.push('actif = ?');
      params.push(userData.actif);
    }

    if (updates.length === 0) {
      return this.findById(id);
    }

    params.push(id);
    
    const result: DatabaseRunResult = await database.run(
      `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    return this.findById(id);
  }

  static async delete(id: number): Promise<boolean> {
    const result: DatabaseRunResult = await database.run(
      'DELETE FROM users WHERE id = ?',
      [id]
    );
    return result.changes > 0;
  }

  static async verifyPassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }
}