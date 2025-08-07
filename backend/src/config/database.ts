import sqlite3 from 'sqlite3';
import { promisify } from 'util';

// Interface pour le résultat d'une opération run
interface DatabaseRunResult {
  lastID?: number;
  changes: number;
}

class Database {
  private db: sqlite3.Database;

  constructor() {
    this.db = new sqlite3.Database(':memory:');
    this.init().catch(console.error);
  }

  private async init() {
    return new Promise<void>((resolve, reject) => {
      this.db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nom TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          role TEXT CHECK(role IN ('admin', 'user')) DEFAULT 'user',
          actif BOOLEAN DEFAULT 1,
          dateCreation DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) {
          reject(err);
          return;
        }

        // Créer un utilisateur admin par défaut avec un mot de passe hashé
        const bcrypt = require('bcryptjs');
        const hashedPassword = bcrypt.hashSync('admin123', 10);
        
        this.db.run(`
          INSERT OR IGNORE INTO users (nom, email, password, role, actif)
          VALUES ('Admin', 'admin@example.com', ?, 'admin', 1)
        `, [hashedPassword], (err) => {
          if (err) {
            console.warn('Impossible de créer l\'utilisateur admin par défaut:', err.message);
          } else {
            console.log('✅ Base de données initialisée avec utilisateur admin par défaut');
            console.log('📧 Email: admin@example.com');
            console.log('🔑 Mot de passe: admin123');
          }
          resolve();
        });
      });
    });
  }

  getDb(): sqlite3.Database {
    return this.db;
  }

  async all(query: string, params?: any[]): Promise<any[]> {
    const all = promisify(this.db.all.bind(this.db));
    return all(query, params);
  }

  async get(query: string, params?: any[]): Promise<any> {
    const get = promisify(this.db.get.bind(this.db));
    return get(query, params);
  }

  async run(query: string, params?: any[]): Promise<DatabaseRunResult> {
    return new Promise((resolve, reject) => {
      this.db.run(query, params, function(this: sqlite3.RunResult, err: Error | null) {
        if (err) {
          reject(err);
        } else {
          resolve({
            lastID: this.lastID,
            changes: this.changes
          });
        }
      });
    });
  }
}

export const database = new Database();
