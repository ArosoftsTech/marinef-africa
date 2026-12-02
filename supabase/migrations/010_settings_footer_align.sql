-- ============================================================
-- MIGRATION 010 : ALIGNEMENT SETTINGS & PAGES LIBRES SUR LE FOOTER
-- Marine Foundation Africa — Supabase PostgreSQL
-- ============================================================
-- Objectif : rendre éditables depuis la console admin les contenus
-- du pied de page (coordonnées, slogan, modales légales) SANS
-- changer le rendu public. Les valeurs ci-dessous sont reprises
-- À L'IDENTIQUE du code actuel de SiteFooter.tsx :
--
--   Téléphone  : +225 07 10 02 0800
--   Email      : africa@marinef.org (suffixe « · Secrétariat » géré côté front)
--   Adresse    : Cocody Angré les Oscar, Abidjan, CI
--   Slogan     : United Five Oceans, Corporate Kingdom
--
-- Les colonnes *_en reçoivent la même valeur que *_fr : le footer
-- est monolingue aujourd'hui ; la traduction restera éditable.
--
-- Les modales « Confidentialité RGPD » et « Mentions Légales » du
-- footer (rendues en texte brut par InfoModal) sont copiées dans
-- pages_libres sous forme HTML simple (<p> / <br>) : le helper
-- htmlToText du footer reconstitue exactement le texte actuel.
--
-- ⚠️ Ne s'applique qu'aux lignes seedées par la migration 006
--    (settings id '00000000-0000-0000-0000-000000000001' et
--    pages_libres page_type 'legal' / 'privacy').
-- ============================================================

-- ============================================================
-- 1. SETTINGS — coordonnées & slogan du footer
-- ============================================================

UPDATE public.settings
SET
  telephone_fr = '+225 07 10 02 0800',
  telephone_en = '+225 07 10 02 0800',
  email_fr     = 'africa@marinef.org',
  email_en     = 'africa@marinef.org',
  adresse_fr   = 'Cocody Angré les Oscar, Abidjan, CI',
  adresse_en   = 'Cocody Angré les Oscar, Abidjan, CI',
  slogan_fr    = 'United Five Oceans, Corporate Kingdom',
  slogan_en    = 'United Five Oceans, Corporate Kingdom'
WHERE id = '00000000-0000-0000-0000-000000000001';

-- ============================================================
-- 2. PAGES LIBRES — modales légales du footer (texte verbatim)
-- ============================================================

-- 2a. Mentions Légales (modale « scale » du footer)
UPDATE public.pages_libres
SET
  title_fr        = 'Mentions Légales',
  contenu_html_fr = '<p>Marinef — Marine Foundation Africa est enregistrée sous le récépissé n°0493/MIS/DGAT/DAG/SDVA à Abidjan, Côte d''Ivoire en qualité d''organisation non gouvernementale d''excellence.</p>'
                    || '<p>Présidente : Mme Koura Niele Ouattara<br>'
                    || 'Siège Régional Afrique : Cocody Angré les Oscar, Abidjan, CI<br>'
                    || 'Email : africa@marinef.org<br>'
                    || 'Téléphone : +225 07 10 02 0800</p>'
                    || '<p>Marinef Ltd. — Siège International. Tous droits réservés.</p>'
WHERE page_type = 'legal';

-- 2b. Confidentialité RGPD (modale « shield » du footer)
UPDATE public.pages_libres
SET
  title_fr        = 'Confidentialité RGPD',
  contenu_html_fr = '<p>Les données collectées via nos formulaires d''adhésion, de don ou d''inscription font l''objet d''un chiffrement hautement sécurisé de bout en bout conforme au Règlement Général sur la Protection des Données (RGPD). Marinef — Marine Foundation Africa respecte la transparence absolue.</p>'
                    || '<p>Aucune information personnelle n''est cédée à des tiers commerciaux. Vous disposez d''un droit d''accès, de rectification et de suppression de vos données auprès de notre délégué à la protection des données à Abidjan, Cocody.</p>'
WHERE page_type = 'privacy';

-- ============================================================
-- VÉRIFICATION
-- ============================================================
SELECT 'Migration 010 — Settings & pages libres alignées sur le footer appliquée avec succès ✓' AS status;
