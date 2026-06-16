const express = require('express');
const db = require('../config/db');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

const router = express.Router();

// profil de l'utilisateur connecté
router.get('/me', authenticate, (req, res, next) => {
  try {
    const user = db
      .prepare('SELECT id, email, role, created_at FROM users WHERE id = ?')
      .get(req.user.sub);
    if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });
    return res.json(user);
  } catch (err) {
    next(err);
  }
});

// tous les rôles
router.get('/programme', authenticate, (_req, res) => {
  res.json({
    events: [
      { id: 1, titre: 'Ouverture', date: '2026-07-10', lieu: 'Grande salle' },
      { id: 2, titre: 'Expo portrait', date: '2026-07-11', lieu: 'Galerie A' },
      { id: 3, titre: 'Remise des prix', date: '2026-07-13', lieu: 'Auditorium' },
    ],
  });
});

// tous les rôles
router.get('/billets', authenticate, (req, res) => {
  res.json({
    billets: [
      { id: 'BIL-001', type: 'Journée', date: '2026-07-11', userId: req.user.sub },
      { id: 'BIL-002', type: 'Pass 3 jours', date: '2026-07-10', userId: req.user.sub },
    ],
  });
});

// tous les rôles
router.get('/expositions', authenticate, (_req, res) => {
  res.json({
    expositions: [
      { id: 'EXP-001', titre: 'Lumière naturelle', exposant: 'Marie Dupont', salle: 'Galerie A' },
      { id: 'EXP-002', titre: 'Urban Chrome', exposant: 'Jean Martin', salle: 'Galerie B' },
      { id: 'EXP-003', titre: 'Portraits du monde', exposant: 'Sara Ibáñez', salle: 'Salle 3' },
    ],
  });
});

// exposant, organisateur, admin
router.post('/expositions', authenticate, authorize('exposant', 'organisateur', 'admin'), (req, res) => {
  const { titre, salle, description } = req.body;
  if (!titre || !salle) {
    return res.status(400).json({ error: 'Les champs titre et salle sont requis' });
  }
  res.status(201).json({
    message: 'Exposition créée',
    exposition: {
      id: `EXP-${Date.now()}`,
      titre,
      salle,
      description: description || '',
      exposant: req.user.email,
      createdAt: new Date().toISOString(),
    },
  });
});

// organisateur, admin
router.post('/valider-entree', authenticate, authorize('organisateur', 'admin'), (req, res) => {
  const { billetId } = req.body;
  if (!billetId) return res.status(400).json({ error: 'billetId requis' });
  res.json({
    message: 'Entrée validée',
    billetId,
    validePar: req.user.sub,
    valideAt: new Date().toISOString(),
  });
});

// organisateur, admin
router.get('/admin/users', authenticate, authorize('organisateur', 'admin'), (_req, res, next) => {
  try {
    const users = db
      .prepare('SELECT id, email, role, created_at FROM users ORDER BY created_at DESC')
      .all();
    res.json(users);
  } catch (err) {
    next(err);
  }
});

// admin uniquement
router.patch('/admin/users/:id/role', authenticate, authorize('admin'), (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const rolesValides = ['visiteur', 'exposant', 'organisateur', 'admin'];

    if (!role || !rolesValides.includes(role)) {
      return res.status(400).json({ error: `Rôle invalide. Valeurs acceptées : ${rolesValides.join(', ')}` });
    }

    const info = db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
    if (info.changes === 0) return res.status(404).json({ error: 'Utilisateur introuvable' });

    const updated = db
      .prepare('SELECT id, email, role, created_at FROM users WHERE id = ?')
      .get(id);
    res.json({ message: 'Rôle mis à jour', user: updated });
  } catch (err) {
    next(err);
  }
});

// admin uniquement
router.delete('/admin/users/:id', authenticate, authorize('admin'), (req, res, next) => {
  try {
    const { id } = req.params;
    if (String(id) === String(req.user.sub)) {
      return res.status(400).json({ error: 'Impossible de supprimer son propre compte' });
    }

    const info = db.prepare('DELETE FROM users WHERE id = ?').run(id);
    if (info.changes === 0) return res.status(404).json({ error: 'Utilisateur introuvable' });

    res.json({ message: 'Utilisateur supprimé', id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
