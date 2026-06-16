const db = require('../config/db');

const User = {
  create({ email, passwordHash, role = 'visiteur' }) {
    try {
      const result = db
        .prepare('INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)')
        .run(email, passwordHash, role);
      return User.findById(result.lastInsertRowid);
    } catch (err) {
      if (err.code === 'SQLITE_CONSTRAINT_UNIQUE' || err.message.includes('UNIQUE constraint failed')) {
        const error = new Error('Email déjà utilisé');
        error.code = 'EMAIL_ALREADY_EXISTS';
        throw error;
      }
      throw err;
    }
  },

  findByEmail(email) {
    return db
      .prepare('SELECT id, email, password_hash, role, refresh_token, created_at FROM users WHERE email = ?')
      .get(email);
  },

  findById(id) {
    return db
      .prepare('SELECT id, email, role, created_at FROM users WHERE id = ?')
      .get(id);
  },

  updateRefreshToken(id, refreshToken) {
    return db
      .prepare('UPDATE users SET refresh_token = ? WHERE id = ?')
      .run(refreshToken, id);
  },

  findByRefreshToken(refreshToken) {
    return db
      .prepare('SELECT id, email, role, refresh_token, created_at FROM users WHERE refresh_token = ?')
      .get(refreshToken);
  },
};

module.exports = User;
