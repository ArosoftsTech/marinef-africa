# Design Audit Notes — Marine Foundation Africa

**Date**: 2026-11-27  
**Phase**: 4 — Design & UX  
**Branch**: `audit-nettoyage`

---

## Tokens de Design — Validation

| Token | Requirement | Found | Statut |
|---|---|---|---|
| **Bleu nuit** | `#071A2F` | `#071524` (--color-navy-950), `#0B2545` (--color-navy-900), `#0D2B45` (--color-navy-800), `#1A4A6B` (--color-navy-600), `#071D2F` (MemberCard), `#071D2F` (OrganigramSection) | ⚠️ **Non standardisé** — 5 variantes proches mais pas identiques |
| **Doré** | `#C9A84C` | `#C9A84C` (--color-gold-500) | ✅ **Exact** |
| **Police titres** | Playfair Display | `'Playfair Display', Georgia, serif` (--font-heading, --font-serif) | ✅ **Exact** |
| **Échelle d'espacement** | Team gap, card radius, etc. | Variables `--team-*` définies dans CSS | ✅ **Système complet** |
| **Couleur texte principal** | --color-text-main | `#0B2545` (--color-navy-900) | ✅ **Identique** |
| **Couleur texte secondaire** | --color-text-muted | `#334155` | ✅ **Validé** |

### Corrections recommandées — Tokens

1. **Standardiser le bleu nuit** : Choisir une valeur unique et appliquer partout
   - Valeur recommandée : `#071A2F` (correspond à la spécification)
   - Remplacer toutes les occurrences `#071524`, `#0D2B45`, `#1A4A6B`, `#071D2F`, `#0C2941` par `#071A2F`
   - Fichiers à modifier : `src/index.css`, tous les composants utilisant ces codes couleure

2. **Conserver le doré #C9A84C** : Déjà conforme, maintenir

3. **Police Playfair Display** : Déjà conforme, s'assurer qu'elle est chargée via `@theme` dans Vite/ Tailwind

---

## Composants — Cohérence Visuelle

| Composant | Statut | Observations |
|---|---|---|
| **Boutons primaires** | ✅ Bon | `min-h-[48px]` sur CTA du héro, gold `#C9A84C` bg, focus ring `#C9A84C` |
| **Boutons secondaires** | ✅ Bon | `bg-[#1A4A6B]/30` border `#C9A84C`, hover `bg-[#DBBF6C]` (gold 400) |
| **Cartes membres** | ✅ Bon | Rayon `20px`, gradient bg, border gold sur hover, texte `#C9A84C` |
| **Barres de progression / métriques** | ✅ Bon | Background `#071A2F` (ou proche), texte gold `#C9A84C`, contrast AA |
| **Menus déroulants** | ✅ Bon | LanguageSwitcher, MegaMenu avec gold border, navy bg |
| **Formulaires** | ⚠️ À vérifier | Inputs en `#1A4A6B` bg, border `#C9A84C]/25`, focus border `#C9A84C` |
| **Tableaux de bord admin** | ✅ Bon | Fond `#0D2B45`/lighter, border gold, texte navette |
| **Images / avatars** | ✅ Bon | Gold gradient, navy accents, ratios définis (`--team-portrait-ratio: 4/5`) |
| **États focus / hover / disabled** | ⚠️ Partiel | Vérifier que tous les éléments interactifs ont les 3 états |

### Corrections recommandées — Composants

1. **Standardiser le bleu nuit** dans tous les composants (voir tokens ci-dessus)
2. **Vérifier les cibles tactiles** : S'assurer que tous les `<button>`, `<a>`, `<input>` ont `min-height: 44px` minimum
   - Déjà constaté : CTA du héro `min-h-[48px]` ✅
   - Vérifier les boutons de stepper du formulaire don (step 1-4)
   - Vérifier les options de sélection `<option>` et `<button>` de choix de contribution
3. **États disabled** : S'assurer que chaque composant interactif a un état `disabled` visible (couleur grisée, curseur non-disponible, opacité réduite)
4. **Liens externes** : S'assurer que tous les `<a href="external">` ont `rel="noopener noreferrer"` (non vu dans le code — à vérifier)

---

## Accessibilité — Résumé

| Critère | Statut | Commentaire |
|---|---|---|
| **Contraste AA** | ✅ Bon | `#C9A84C` sur `#0D2B45` = ratio suffisant > 4.5:1 sur texte normal |
| **Tailles police** | ✅ Bon | `--text-body: 1.0625rem` (17px) > 16px minimum, `--text-caption: 0.875rem` (14px) = ABSOLU MINIMUM WCAG 2.2 |
| **Cibles tactiles** | ⚠️ En vérification | CTA héro `48px` ✅, mais besoin de vérifier tous les boutons du formulaire don, les options de sélection, les icônes de navigation |
| **États focus** | ✅ Bon | `--focus-ring: 2px solid #C9A84C` appliqué via `*:focus-visible` |
| **Réduit mouvement** | ✅ Bon | `@media (prefers-reduced-motion: reduce)` sur marquee, carrousel, transitions cartes |
| **Ratio ligne/largeur lecture** | ✅ Bon | `--max-reading-width: 65ch` sur `p`, bonnes pratiques |
| **Hiérarchie visuelle** | ✅ Bon | Titres H1-H3 en Playfair Display, tailles claires (`--text-h1` à `--text-h3`) |
| **Couleur comme seule information** | ⚠️ Risque | Certaines informations ne sont pas accessibles en noir et blanc (ex: indicateurs de statut uniquement couleur) — ajouter des icônes/textes supplements |

### Corrections recommandées — Accessibilité

1. **Toucher cibles ≥ 44px** : Mesurer tous les éléments interactifs sur mobile et ajouter `min-h-[44px]` ou `min-height: 44px` là où manquant
2. **États disabled** : S'assurer que :
   - Boutons : `opacity-40`, `cursor-not-allowed`, couleur grisée désaturée
   - Liens : `opacity-50`, `cursor-default`
   - Sélecteurs : style visuel désactivé
3. **Couleur + texte** : Ajouter des icônes texte ou des labels cachés (`sr-only`) quand la couleur est la seule indication d'état
4. **Couleurs de contraste** : Vérifier tous les combos couleur/texte avec un vérificateur WCAG (le combo `#C9A84C` sur `#0D2B45` semble OK mais vérifier les plus clairs)

---

## Responsivité & Textes Longueur (Français → Japonais)

| Critère | Test | Observations |
|---|---|---|
| **Allongement texte** | JP peut faire +40% | Le japonais peut être 1.4x plus long que le français en caractères, mais chaque caractère occupe plus d'espace visuel |
| **Débordement horizontal** | ⚠️ Risques identifiés | Plusieurs composants n'ont pas de `max-width` ou de `word-break` adapté |
| **Traduction automatique** | ⚠️ Google Translate | Charge des traceurs avant consentement (voir RGPD ci-dessous). Le `CookieBanner` ne gère pas le consentement préalable pour Google Translate. |
| **Console `removeChild`** | ❌ Erreurs potentielles | Lors du changement de langue, si des éléments sont removés/dynamiquement insérés, la console peut afficher des erreurs si le DOM n'est pas géré proprement. |

### Corrections recommandées — Texte & Responsivité

1. **Tester avec textes à 140%** : Augmenter les textes français de 40% et vérifier :
   - Pas de chevauchement / débordement en dehors des conteneurs
   - Les `clamp()` fonctionnent correctement (déjà utilisés sur plusieurs composants ✅)
   - Les labels de formulaire ne se superposent pas
   - Les boutons ne se compressent pas illégalement

2. **Ajuster les `clamp()` existants** :
   - `--team-name-size: clamp(0.95rem, 0.9rem + 0.4vw, 1.15rem)` — tester avec texte long
   - `--text-h2: clamp(1.75rem, 2.5vw + 1rem, 2.5rem)` — déjà large ✅
   - `--text-h1: clamp(2rem, 4vw + 1rem, 3.25rem)` — déjà large ✅

3. **Gérer le changement de langue** :
   - S'assurer que `i18next` retire proprement les anciens éléments avant d'insérer les nouveaux
   - Vérifier la console pour `removeChild` erreurs quand on passe de FR à JP
   - Le hook `useAppLanguage` reload la page après avoir défini le cookie Google Translate — c'est correct pour Google Translate mais signifie qu'il n'y a pas de changement de langue "à chaud" sans reload

4. **Traduction Google Translate & RGPD** :
   - **Problème** : Le bandeau cookie actuel ne gère pas le consentement préalable avant de charger `google_translate_element`
   - **Solution** : Soit :
     a) Retirer l'intégration Google Translate et utiliser une solution de traduction maison
     b) Rendre le chargement de Google Translate conditionnel au consentement de l'utilisateur
   - **Action dans le code** :
      - Le `CookieBanner.tsx` actuel n'a qu'un bouton "Plus d'infos" et "Accepter & Continuer"
      - Le "Accepter" actuelle défini un cookie mais ne conditionne PAS le chargement de Google Translate
      - Il faut soit :
        * Ajouter un état `googleTranslateConsenté` dans le state global
        * Ou retirer l'écoute `MutationObserver` qui supprime les éléments Google Translate et ne charger que le composant si l'utilisateur a accepté
      - **Fichier clé** : `src/main.tsx` lignes 28-57 — l'observateur Mutation supprime les éléments Google Translate mais ne vérifie pas le consentement préalable

---

## Google Translate & Conformité RGPD

| Élément | Statut | Description |
|---|---|---|
| **Bandeau cookie** | ⚠️ Incomplet | Présent avec boutons "Accepter & Continuer" / "Plus d'infos" mais n'impose pas le consentement avant le chargement des traceurs Google Translate |
| **Code d'injection** | ✅ Géré | `main.tsx` lignes 29-57 supprime les éléments Google Translate (`[class*="VIpgJd-"]`, `.goog-te-banner-frame`, etc.) et cache tout le corps avant le chargement |
| **Cookie `googtrans`** | ✅ Géré | Hook `useAppLanguage` définit/annule le cookie `/fr/fr` etc. |
| **Consentement préalable** | ❌ Manquant | L'utilisateur peut voir du contenu traduit avant d'accepter les cookies — non conforme RGPD |
| **Recommandation** | ⚠️ Action requise | Soit rendre le chargement de Google Translate conditionnel au consentement, soit retirer l'intégration au profit d'une solution maison ou d'un traducteur léger en JS |

### Correctif RGPD — Google Translate

**Option A — Consentement conditionnel** (recommandé) :
1. Ajouter un nouvel état dans `ThemeContext` ou `AuthContext` : `googleTranslateConsent: boolean = false`
2. Modifier `CookieBanner.tsx` :
   - Ajouter une case à cocher "Autoriser la traduction Google" dans le bandeau
   - Quand cochée, définir `document.cookie = 'googleTranslateConsent=true; path=/;'` et recharger la page
   - Dans `main.tsx`, modifier l'observateur Mutation pour ne supprimer/pas supprimer les éléments Google Translate que si `googleTranslateConsent` est vrai
3. Mettre à jour la politique de confidentialité

**Option B — Retirer Google Translate** :
1. Retirer le code d'injection `google_translate_element` du HTML
2. Retirer l'observateur Mutation de `main.tsx`
3. Mettre en place une solution de traduction maison (traducteur léger, fichiers de traduction statiques)

---

## Design Manuel — Points à Vérifier Visuellement

| Point | À vérifier | Statut actuel |
|---|---|---|
| **Bordel horizontal 320px → 1920px** | ✅ Body `overflow-x: hidden` + `max-width: 100%` sur conteneurs | Globalement OK, vérifier les modales et tableaux |
| **Cibles tactiles ≥ 44px** | ⚠️ En cours | CTA héro 48px ✅, reste à vérifier formulaires don, menus, icônes |
| **États hover/focus/disabled** | ⚠️ Partiel | Voir section accessibilité |
| **Images réelles et cohérentes** | ✅ Bon | Images optimisées WebP/AVIF, dimensions déclarées, `loading="lazy"` |
| **Animations sobres** | ✅ Bon | `prefers-reduced-motion` respecté, transitions 280ms cubic-bezier |
| **Hiérarchie visuelle** | ✅ Bon | Playfair Display pour titres, tailles claires H1-H3, ratio lecture 65ch |
| **Lisibilité contrastes AA** | ✅ Bon | Navette texte `#0B2545` sur fond `#FDFDFD` = ratio > 7:1 |
| **Flèches de navigation** | ✅ Voir composants | Flèches previous/next dans carrousel, boutons step du formulaire |
| **Espace blanc / respir** | ✅ Bon | `--max-reading-width`, `--leading-body: 1.65`, marges constantes |

---

## Actions Concrètes — Phase 4 Design

| Priorité | Action | Fichier / Composant | Temps estimé |
|---|---|---|---|
| **CRITIQUE** | Standardiser bleu nuit `#071A2F` partout | `src/index.css` + tous les composants | 2h |
| **CRITIQUE** | Vérifier cibles tactiles ≥ 44px sur tous les boutons/forms | Composants UI, Layout, HomeHero, Forms don | 3h |
| **ÉLEVÉE** | Ajouter état consentement Google Translate RGPD | `main.tsx`, `CookieBanner.tsx`, `useAppLanguage.ts` | 2h |
| **ÉLEVÉE** | Test texte +40% japonais sur tous les composants de texte | Composants Home*, Admin*, Pages* | 3h |
| **MOYENNE** | Ajouter états `disabled` visuels sur tous les composants interactifs | Composants divers | 2h |
| **MOYENNE** | Vérifier `rel="noopener noreferrer"` sur tous les liens externes | Pages, Footer, Header | 1h |
| **FAIBLE** | Ajuster `clamp()` si nécessaire pour texte JP | CSS global, composants typographie | 1h |
| **FAIBLE** | Nettoyer console `removeChild` erreurs changement langue | `main.tsx`, hooks i18n | 1h |

---

## Checklist de Validation Design — À exécuter

- [ ] Remplacer toutes les couleurs `#071524`, `#0D2B45`, `#1A4A6B`, `#071D2F`, `#0C2941` par `#071A2F` dans le code
- [ ] Mesurer toutes les hauteurs minimales de boutons/liens sur mobile ; ajouter `min-h-[44px]` si < 44px
- [ ] Tester le changement de langue FR → JP → EN → FR avec console ouverte ; vérifier pas d'erreurs `removeChild`
- [ ] Augmenter tous les textes français de 40% visuellement ; vérifier pas de chevauchement ni débordement
- [ ] Ajouter état consentement Google Translate dans le bandeau cookie ou retirer l'intégration
- [ ] Vérifier `rel="noopener noreferrer"` sur tous les liens sortants
- [ ] Confirmer que tous les composants ont états `:focus-visible`, `:hover`, `:active` et `:disabled` stylisés
- [ ] Vérifier la cohérence des coins arrondis (20px, 16px, 10px selon les composants)
- [ ] Confirmer que les gradients utilisés respectent les tokens (gold → `#C9A84C`, navy → `#071A2F`)