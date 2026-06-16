# Festival Secure Pass

API REST d'authentification JWT pour un festival de photographie. Gestion des inscriptions, connexions, tokens et accès par rôle.

## Prérequis

- Node.js >= 18
- npm

## Installation

```bash
git clone <url-du-repo>
cd festival-secure-pass
npm install
cp .env.example .env
npm run dev
```

Le serveur démarre sur `http://localhost:3000`.

### Variables d'environnement

| Variable               | Description                        |
|------------------------|------------------------------------|
| `PORT`                 | Port du serveur (défaut : 3000)    |
| `JWT_SECRET`           | Secret pour les access tokens      |
| `JWT_EXPIRES_IN`       | Durée de l'access token (ex: 15m)  |
| `JWT_REFRESH_SECRET`   | Secret pour les refresh tokens     |
| `JWT_REFRESH_EXPIRES_IN` | Durée du refresh token (ex: 7d)  |

## Structure du projet

```
festival-secure-pass/
├── src/
│   ├── app.js
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   ├── authenticate.js
│   │   └── authorize.js
│   ├── models/
│   │   └── User.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── protected.js
│   └── validators/
│       └── auth.js
├── tests/
│   └── auth.test.js
├── .env.example
└── package.json
```

## Rôles et permissions

| Route                              | visiteur | exposant | organisateur | admin |
|------------------------------------|:--------:|:--------:|:------------:|:-----:|
| `POST /auth/register`              | public   | public   | public       | public |
| `POST /auth/login`                 | public   | public   | public       | public |
| `POST /auth/refresh`               | public   | public   | public       | public |
| `POST /auth/logout`                | public   | public   | public       | public |
| `GET  /api/me`                     | oui      | oui      | oui          | oui   |
| `GET  /api/programme`              | oui      | oui      | oui          | oui   |
| `GET  /api/billets`                | oui      | oui      | oui          | oui   |
| `GET  /api/expositions`            | oui      | oui      | oui          | oui   |
| `POST /api/expositions`            |          | oui      | oui          | oui   |
| `POST /api/valider-entree`         |          |          | oui          | oui   |
| `GET  /api/admin/users`            |          |          | oui          | oui   |
| `PATCH /api/admin/users/:id/role`  |          |          |              | oui   |
| `DELETE /api/admin/users/:id`      |          |          |              | oui   |

## Authentification : inscription, connexion, tokens

### POST /auth/register

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "alice@example.com", "password": "Test1234", "role": "visiteur"}'
```

Réponse (201) :
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

Erreur - email déjà utilisé (409) :
```json
{ "error": "Un compte avec cet email existe déjà" }
```

---

### POST /auth/login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "alice@example.com", "password": "Test1234"}'
```

Réponse (200) :
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

Erreur - identifiants incorrects (401) :
```json
{ "error": "Identifiants invalides" }
```

---

### POST /auth/refresh

```bash
curl -X POST http://localhost:3000/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."}'
```

Réponse (200) :
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

Erreur - token invalide (401) :
```json
{ "error": "Refresh token invalide ou expiré" }
```

---

### POST /auth/logout

```bash
curl -X POST http://localhost:3000/auth/logout \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."}'
```

Réponse (200) :
```json
{ "message": "Déconnexion réussie" }
```

## Routes protégées : exemples par niveau d'accès

### GET /api/me — accessible à tous les rôles authentifiés

```bash
curl http://localhost:3000/api/me \
  -H "Authorization: Bearer <access_token>"
```

Réponse (200) :
```json
{
  "id": 1,
  "email": "alice@example.com",
  "role": "visiteur",
  "created_at": "2026-07-10 09:00:00"
}
```

Erreur - token manquant (401) :
```json
{ "error": "Token manquant" }
```

---

### POST /api/expositions — réservée à exposant, organisateur, admin

```bash
curl -X POST http://localhost:3000/api/expositions \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{"titre": "Portraits de rue", "salle": "Galerie C", "description": "Série de 30 photos"}'
```

Réponse (201) :
```json
{
  "message": "Exposition créée",
  "exposition": {
    "id": "EXP-1718000000000",
    "titre": "Portraits de rue",
    "salle": "Galerie C",
    "description": "Série de 30 photos",
    "exposant": "alice@example.com",
    "createdAt": "2026-07-10T09:00:00.000Z"
  }
}
```

Erreur - rôle insuffisant, ex: appel par un visiteur (403) :
```json
{ "error": "Accès refusé" }
```

---

### PATCH /api/admin/users/:id/role — réservée à admin

```bash
curl -X PATCH http://localhost:3000/api/admin/users/2/role \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{"role": "organisateur"}'
```

Réponse (200) :
```json
{
  "message": "Rôle mis à jour",
  "user": { "id": 2, "email": "bob@example.com", "role": "organisateur", "created_at": "2026-07-10 09:05:00" }
}
```

### Autres routes /api/*

Même mécanisme d'authentification/autorisation que ci-dessus, données simulées :

| Route                          | Rôle requis                  | Description                          |
|---------------------------------|-------------------------------|---------------------------------------|
| `GET /api/programme`            | tous                          | Liste des événements du festival      |
| `GET /api/billets`              | tous                          | Billets de l'utilisateur connecté     |
| `GET /api/expositions`          | tous                          | Liste des expositions                 |
| `POST /api/valider-entree`      | organisateur, admin           | Valide un billet à l'entrée           |
| `GET /api/admin/users`          | organisateur, admin           | Liste tous les comptes                |
| `DELETE /api/admin/users/:id`   | admin                         | Supprime un compte                    |

## Tests

```bash
npm test
```

3 tests couvrant l'inscription, l'échec de connexion et l'accès refusé sans token (voir `tests/auth.test.js`).

## Sécurité

- Mots de passe hashés avec bcrypt (coût 12)
- Access token expire après 15 min, refresh token après 7 jours
- Rotation des refresh tokens - l'ancien est invalidé à chaque renouvellement
- Validation des données entrantes avec Zod
- Les erreurs de login ne précisent pas si c'est l'email ou le mot de passe qui est incorrect
