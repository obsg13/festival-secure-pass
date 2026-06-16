require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();

// --- Middlewares globaux ---
app.use(cors());
app.use(express.json());

// --- Routes ---
const authRoutes      = require('./routes/auth');
const protectedRoutes = require('./routes/protected');

app.use('/auth', authRoutes);
app.use('/api',  protectedRoutes);

// --- Route racine ---
app.get('/', (_req, res) => {
  res.json({
    message: 'Festival Secure Pass API est opérationnelle',
    version: '1.0.0',
  });
});

// --- Middleware 404 ---
app.use((_req, res) => {
  res.status(404).json({ error: 'Ressource introuvable' });
});

// --- Gestion d'erreurs globale ---
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Erreur interne du serveur',
  });
});

// --- Démarrage ---
const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
  });
}

module.exports = app;
