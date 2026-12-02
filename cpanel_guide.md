> **⚠️ GUIDE OBSOLÈTE — conservé pour historique.**
> Le guide à jour est `releases/DEPLOIEMENT-CPANEL.md` (release
> `2026.11.26-1941-827e73f`). La procédure ci-dessous mentionne notamment
> `app.marinef-africa.org` et des noms d'archives qui ne correspondent plus à
> la release actuelle. Vérifiez toujours la racine du document dans cPanel.

# Guide de Déploiement cPanel — Marine Foundation Africa

## Architecture

```
https://app.marinef-africa.org    → Frontend React (statique — dossier /marinef-africa.org/app.marinef-africa.org/)
https://api.marinef-africa.org    → Backend Node.js/Express (API + proxy Supabase)
```

Le frontend est une SPA React compilée par Vite. L'API est un serveur Express qui fait le pont entre le navigateur et Supabase (auth, CRUD, upload).

---

## Fichiers fournis

| Fichier | Description |
|---|---|
| `marine-afrique-frontend.zip` | Site statique prêt à déployer (dist/ + .htaccess) |
| `marine-afrique-api.zip` | Backend Node.js (sans node_modules, sans .env) |

---

## Étape 1 : Déployer le Backend (API) en premier

### 1.1 Créer le sous-domaine

1. Connectez-vous à **cPanel**
2. Allez dans **Sous-domaines** (Subdomains)
3. Créez : `api.marinef-africa.org`
   - **Document root** : `public_html/api` (notez ce chemin)
4. Attendez 1-2 minutes que le DNS propage

### 1.2 Créer l'application Node.js

1. Allez dans **Setup Node.js App** (ou **Application Manager**)
2. Cliquez sur **Create Application**
   - **Node.js version** : `22.x` (ou au moins `18.x`)
   - **Application mode** : `Production`
   - **Application root** : `api` (chemin relatif depuis public_html)
   - **Application URL** : `api.marinef-africa.org`
   - **Application startup file** : `server.js`
3. Cliquez sur **Create**

### 1.3 Uploader les fichiers

1. Dans le **Gestionnaire de fichiers**, allez dans `public_html/api/`
2. **Uploader** `marine-afrique-api.zip`
3. **Extraire** l'archive (supprimez le .zip après extraction)

### 1.4 Installer les dépendances

1. Retournez dans **Setup Node.js App**
2. Cliquez sur **Run npm install**
3. Attendez la fin de l'installation (vérifiez les logs en cas d'erreur)

### 1.5 Configurer les variables d'environnement

Dans la même interface **Setup Node.js App**, section **Environment Variables**, ajoutez :

| Variable | Valeur |
|---|---|
| `SUPABASE_URL` | `https://VOTRE-PROJET.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | *(à récupérer dans le dashboard Supabase → Settings → API → service_role)* |
| `SUPABASE_ANON_KEY` | *(à récupérer dans le dashboard Supabase → Settings → API → anon public)* |

> **⚠️ SÉCURITÉ** : Ne **JAMAIS** coller une vraie clé (surtout `service_role`) dans ce fichier, un script, ou tout fichier versionné.
> Si une clé a déjà été exposée dans l'historique git ou un fichier partagé : **régénérez-la immédiatement** dans le dashboard Supabase → Settings → API → *Roll service_role key*.

> **Important** : Ne PAS créer la variable `PORT`. cPanel/Passenger gère automatiquement le port. Laisser Express écouter sur le port attribué par `process.env.PORT`.

### 1.6 Redémarrer et tester

1. Cliquez sur **Restart**
2. Testez l'API en ouvrant : `https://api.marinef-africa.org/api/data/hero_slides`
   - Vous devez voir une réponse JSON (tableau vide ou données)

---

## Étape 2 : Déployer le Frontend

### 2.1 Créer le sous-domaine `app.marinef-africa.org`

1. Allez dans **Sous-domaines** (Subdomains)
2. Créez : `app.marinef-africa.org`
   - **Document root** : Sélectionnez le dossier racine de votre site (ex: `public_html` ou `marinef-africa.org`) et ajoutez `/app.marinef-africa.org` à la fin
   - Exemple : si la racine de `marinef-africa.org` est le dossier `/home/user/marinef-africa.org`, alors le document root sera `/home/user/marinef-africa.org/app.marinef-africa.org`
3. Attendez 1-2 minutes que le DNS propage

### 2.2 Uploader le frontend statique (RECOMMANDÉ)

1. Dans le **Gestionnaire de fichiers**, allez dans le dossier créé pour `app.marinef-africa.org` (ex: `marinef-africa.org/app.marinef-africa.org/`)
2. **Uploader** `marine-afrique-frontend.zip`
3. **Extraire** l'archive (supprimez le .zip après extraction)
4. Vérifiez que les fichiers sont bien là : `index.html`, `.htaccess`, `assets/`, etc.

> **Important** : Le fichier `.htaccess` inclus dans l'archive gère le SPA routing (fallback vers index.html), le cache, la compression GZIP et les en-têtes de sécurité. Ne pas le supprimer.

### Si vous préférez garder le frontend sur le domaine principal

Si vous voulez que le frontend soit accessible directement depuis `https://marinef-africa.org` (sans sous-domaine `app`) :

1. Dans le **Gestionnaire de fichiers**, allez dans la racine du domaine principal (ex: `public_html/` ou `marinef-africa.org/`)
2. Supprimez ou déplacez les fichiers existants
3. **Uploader** et **extraire** `marine-afrique-frontend.zip` à la racine

---

## Étape 3 : Vérifier le bon fonctionnement

### Tester le Frontend

1. Ouvrez `https://app.marinef-africa.org` dans un navigateur
2. Vérifiez que la page d'accueil s'affiche correctement
3. Vérifiez que les images sont chargées (héros, logos, etc.)

### Tester l'API

1. Ouvrez `https://api.marinef-africa.org/api/data/hero_slides`
2. Vous devez voir une réponse JSON

### Tester la connexion Frontend → API

1. Ouvrez la console développeur (F12) sur `https://app.marinef-africa.org`
2. Allez dans l'onglet **Network** (Réseau)
3. Rechargez la page
4. Vous devriez voir des requêtes vers `https://api.marinef-africa.org/` — elles doivent réussir (status 200)

### Tester l'admin

1. Allez sur `https://app.marinef-africa.org/admin`
2. Connectez-vous avec vos identifiants
3. Vérifiez que les sections (slides, news, etc.) se chargent correctement

---

## Problèmes courants et solutions

### Erreur 500 sur l'API

**Cause possible** : Variables d'environnement manquantes ou mauvaises.
**Solution** : Vérifiez les variables dans **Setup Node.js App** → **Environment Variables**. Redémarrez l'application.

### Page blanche sur le frontend

**Cause possible** : L'API est hors ligne ou la CSP bloque les requêtes.
**Solution** :
1. Ouvrez la console navigateur (F12)
2. Regardez les erreurs réseau
3. Si vous voyez `Refused to connect to ...` → la CSP est trop stricte. Vérifiez que `connect-src` dans `index.html` inclut bien `https://api.marinef-africa.org`
4. Si vous voyez `Failed to fetch` → l'API n'est pas accessible. Vérifiez que l'application Node.js tourne dans cPanel.

### Erreur 404 en naviguant (rechargement d'une page interne)

**Cause** : Le SPA routing n'est pas configuré.
**Solution** : Vérifiez que le fichier `.htaccess` est bien présent à la racine du dossier `app.marinef-africa.org/` et que `mod_rewrite` est activé sur votre hébergement (c'est le cas par défaut chez la plupart des hébergeurs).

### Les images ne chargent pas dans l'admin

**Cause** : Les images sont stockées dans Supabase Storage. La CSP doit autoriser les connexions vers Supabase.
**Solution** : Vérifiez que `img-src` dans la CSP inclut `https://eucsoooaannqhmizycqn.supabase.co`. C'est déjà le cas dans le build fourni.

### L'upload de fichiers ne fonctionne pas

**Cause** : L'API backend n'est pas joignable ou les permissions Supabase Storage ne sont pas configurées.
**Solution** : Vérifiez que le bucket `medias` existe dans Supabase Storage et qu'il est public. Vérifiez que l'API est accessible via `https://api.marinef-africa.org/api/upload`.

---

## Notes importantes

- Le build a été généré avec `VITE_API_URL=https://api.marinef-africa.org` — le frontend (sur `app.marinef-africa.org`) appelle l'API via ce sous-domaine
- La CSP (Content Security Policy) est déjà configurée pour autoriser les connexions vers `api.marinef-africa.org` et Supabase
- Le service worker PWA (sw.js) est inclus pour le support hors-ligne partiel
- L'API utilise Supabase avec `service_role` key — protégez cette clé, elle donne un accès total à la base de données
- Le fichier `.env` de l'API n'est pas inclus dans l'archive de déploiement (sécurité). Les variables doivent être définies via l'interface cPanel
