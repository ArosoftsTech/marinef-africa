# Système de Gestion des Membres Multi-Rôles — Documentation Technique

## Contexte

Ce document décrit les choix techniques du système de gestion des membres
de **Marine Foundation Africa**, implémenté dans `001_members_multi_role.sql`.

---

## Architecture de la base de données

### Table `members` (unifiée)

La table `members` consolide en un seul endroit :
- L'identité du membre (nom, email, photo, pays, ville)
- Le rôle officiel (`member_role` enum)
- Le statut actuel (`member_status` enum)
- Les données de carte et QR code
- Un champ `role_metadata` JSONB pour les données spécifiques à chaque rôle

**Pourquoi une table unifiée ?**  
Les tables précédentes (`ngo_members`, `member_profiles`, `member_cards`) étaient
des tables indépendantes sans relation structurée. La table `members` crée un
modèle cohérent tout en laissant les anciennes tables en place pour la rétrocompatibilité.

### Champ `role_metadata` (JSONB)

Chaque rôle a un schéma JSONB différent, stocké de manière flexible :

| Rôle | Champs JSONB typiques |
|------|-----------------------|
| `diplomate` | `pays_representé`, `titre_diplomatique`, `date_accreditation` |
| `enqueteur` | `zone_couverture` (array), `numero_badge`, `specialisation` |
| `cooperative` | `nom_cooperative`, `nombre_membres`, `secteur_activite` |
| `benevole` | `domaine_intervention`, `disponibilite`, `date_engagement` |
| `representant_regional` | `region_couverte`, `pays_couverts` (array), `nombre_membres_region` |
| `agent_terrain` | `zone_intervention`, `vehicule_assigne`, `missions_completees` |
| `moderateur` | `plateforme_moderee`, `signalements_traites`, `niveau_moderation` |
| `direction` | `poste`, `departement`, `niveau_acces` |
| `president` | `entite`, `mandat_debut`, `mandat_fin`, `distinctions` (array) |
| `membre_ong` | `organisation_ong`, `secteur`, `projets_suivis` (array) |

> **Sécurité** : La vue `public_directory` et la fonction `verify_member_by_qr_token`
> filtrent les champs sensibles (`email`, `phone`, `adresse`) du JSONB avant exposition.

---

## Système QR Code

### Génération du token

Le token QR est généré par la fonction `generate_qr_token()` :
- Format : `QRT-XXXXXXXX` (préfixe + 6 octets aléatoires en hex)
- Unicité garantie par une boucle de vérification
- Stocké dans la colonne `qr_token` de la table `members`

```sql
SELECT public.generate_qr_token(); -- Retourne ex: 'QRT-A3F8C21D'
```

### Activation d'une carte

```sql
SELECT public.activate_member_card(
  'uuid-du-membre',
  'MF-CARD-2026-001',
  NOW() + INTERVAL '2 years'
);
-- Retourne le qr_token généré
```

### URL du profil public scannée

```
https://[domaine]/#profil/QRT-A3F8C21D
```

---

## Row Level Security (RLS)

| Policy | Table | Qui | Opération |
|--------|-------|-----|-----------|
| `member_self_read` | `members` | Membre connecté | SELECT son propre profil |
| `admin_full_read` | `members` | `direction` + `president` actifs | SELECT tous les membres |
| `member_self_update` | `members` | Membre connecté | UPDATE son propre profil |
| `admin_full_write` | `members` | `direction` + `president` actifs | ALL (CRUD complet) |
| `anon_insert_pending` | `members` | Anonyme | INSERT (statut `en_attente` uniquement) |
| `public_read_permissions` | `role_permissions` | Tout le monde | SELECT (nécessaire pour le hook frontend) |

**Vue `public_directory`** : Accessible publiquement (pas de RLS sur les vues par défaut),
expose uniquement les membres `actifs` sans données sensibles.

---

## Permissions par rôle

La table `role_permissions` définit les droits de chaque rôle :

| Rôle | Voir annuaire | Modifier membres | Valider rapports | Accès dashboard | Modérer |
|------|:---:|:---:|:---:|:---:|:---:|
| `direction` | ✅ | ✅ | ✅ | ✅ | — |
| `president` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `moderateur` | ✅ | — | — | ✅ | ✅ |
| `enqueteur` | ✅ | — | ✅ | ✅ | — |
| `diplomate` | ✅ | — | — | ✅ | — |
| `representant_regional` | ✅ | — | — | ✅ | — |
| `agent_terrain` | ✅ | — | — | ✅ | — |
| `membre_ong` | ✅ | — | — | ✅ | — |
| `cooperative` | ✅ | — | — | ✅ | — |
| `benevole` | ✅ | — | — | ✅ | — |

---

## Gestion du token QR — Sécurité

1. **Pas de secret partagé** : Le token est public par design (dans l'URL du QR code).
   La sécurité vient des RLS sur les données sensibles.
2. **Données publiques limitées** : La fonction `verify_member_by_qr_token` ne retourne
   **jamais** l'email, le téléphone ou l'adresse.
3. **Journal des scans** : Chaque scan est loggé dans `qr_scan_logs` (card_id + timestamp + user-agent).
4. **Cas limites gérés** :
   - Carte expirée (`card_expires_at < NOW()`) → affichage avec avertissement
   - Membre inactif → page d'erreur "Membre Inactif"
   - Membre suspendu → page d'erreur "Compte Suspendu"
   - En attente → page "En cours de validation"

---

## Fichiers créés / modifiés

| Fichier | Type | Description |
|---------|------|-------------|
| `supabase/migrations/001_members_multi_role.sql` | SQL | Migration principale |
| `supabase/migrations/002_seed_members.sql` | SQL | 10 membres test + 4 cas limites |
| `app/src/lib/supabase.ts` | TypeScript | Types DbMember, DbRolePermission, MemberRole, etc. |
| `app/src/hooks/useMemberPermissions.ts` | React Hook | Permissions + menu dashboard dynamique |
| `app/src/components/MemberDashboardMenu.tsx` | React | Menu adaptatif selon le rôle |
| `app/src/pages/PublicProfile.tsx` | React | Page profil public étendue |
| `app/src/components/MemberPublicCard.tsx` | React | Carte membre avec métadonnées de rôle |

---

## URLs de test (après seed)

| Token QR | Cas | Résultat attendu |
|----------|-----|------------------|
| `QRT-DIP00001` | Diplomate actif | Profil complet avec métadonnées diplomatiques |
| `QRT-ENQ00001` | Enquêteur actif | Profil avec zones de couverture |
| `QRT-COOP0001` | Coopérative active | Profil avec infos coopérative |
| `QRT-BEN00001` | Bénévole actif | Profil avec domaine d'intervention |
| `QRT-EXPIRED1` | Carte expirée | Avertissement "Carte Expirée" + profil visible |
| `QRT-INACTIF1` | Membre inactif | Erreur "Membre Inactif" sans profil |
| `QRT-SUSPEN01` | Membre suspendu | Erreur "Compte Suspendu" sans profil |
