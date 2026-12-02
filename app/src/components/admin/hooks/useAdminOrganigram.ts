import React, { useCallback, useEffect, useRef, useState } from 'react';
import { fetchOrganigramMembersFromApi, getOrganigramMembers, saveOrganigramMembers } from '../../../lib/db';
import type { OrganigramMember } from '../../../types';
import { isSupabaseImage, deleteFromSupabase } from '../../../lib/upload';
import { sortOrganigramMembers } from '../../about/organigram/organigramUtils';

// ============================================================
// Admin — Organigramme : formulaire complet, réordonnancement,
// visibilité, upload photo recadrée.
// ============================================================

export interface OrganigramDraft {
  id: string | null;
  name: string;
  position: string;
  department: string;
  level: number;
  parentId: string;
  shortBio: string;
  fullBio: string;
  email: string;
  emailPublic: boolean;
  phone: string;
  phonePublic: boolean;
  linkedinUrl: string;
  facebookUrl: string;
  xUrl: string;
  instagramUrl: string;
  photo: string;
  sortOrder: number;
  visible: boolean;
}

export type OrganigramFieldErrors = Partial<Record<keyof OrganigramDraft, string>>;

export const ORGANIGRAM_MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const ORGANIGRAM_PHOTO_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const SHORT_BIO_MAX_LENGTH = 220;
export const FULL_BIO_MAX_LENGTH = 2000;

const EMPTY_DRAFT: OrganigramDraft = {
  id: null,
  name: '',
  position: '',
  department: '',
  level: 3,
  parentId: '',
  shortBio: '',
  fullBio: '',
  email: '',
  emailPublic: false,
  phone: '',
  phonePublic: false,
  linkedinUrl: '',
  facebookUrl: '',
  xUrl: '',
  instagramUrl: '',
  photo: '',
  sortOrder: 0,
  visible: true,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const PHONE_PATTERN = /^\+?[\d\s().-]{6,20}$/;

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Validation intégralement en français, champ par champ. */
export function validateOrganigramDraft(draft: OrganigramDraft): OrganigramFieldErrors {
  const errors: OrganigramFieldErrors = {};

  if (!draft.name.trim()) errors.name = 'Le nom complet est obligatoire.';
  if (!draft.position.trim()) errors.position = 'La fonction est obligatoire.';

  const email = draft.email.trim();
  if (email && !EMAIL_PATTERN.test(email)) {
    errors.email = 'Adresse e-mail invalide (ex. nom@domaine.org).';
  }

  const phone = draft.phone.trim();
  if (phone) {
    const digits = phone.replace(/\D/g, '');
    if (!PHONE_PATTERN.test(phone) || digits.length < 6) {
      errors.phone = 'Numéro de téléphone invalide (6 à 20 caractères).';
    }
  }

  if (draft.shortBio.trim().length > SHORT_BIO_MAX_LENGTH) {
    errors.shortBio = `La bio courte ne doit pas dépasser ${SHORT_BIO_MAX_LENGTH} caractères.`;
  }
  if (draft.fullBio.trim().length > FULL_BIO_MAX_LENGTH) {
    errors.fullBio = `La bio complète ne doit pas dépasser ${FULL_BIO_MAX_LENGTH} caractères.`;
  }

  if (!Number.isInteger(draft.sortOrder) || draft.sortOrder < 0) {
    errors.sortOrder = "L'ordre d'affichage doit être un nombre entier positif.";
  }

  const urls: Array<[keyof OrganigramDraft, string, string]> = [
    ['linkedinUrl', draft.linkedinUrl.trim(), 'LinkedIn'],
    ['facebookUrl', draft.facebookUrl.trim(), 'Facebook'],
    ['xUrl', draft.xUrl.trim(), 'X'],
    ['instagramUrl', draft.instagramUrl.trim(), 'Instagram'],
  ];
  for (const [field, value, label] of urls) {
    if (value && !isValidHttpUrl(value)) {
      errors[field] = `Lien ${label} invalide (https://… attendu).`;
    }
  }

  return errors;
}

/** Contrôle du fichier photo avant recadrage (JPG/PNG/WebP, 5 Mo max). */
export function validateOrganigramPhotoFile(file: File): string | null {
  if (!(ORGANIGRAM_PHOTO_MIME_TYPES as readonly string[]).includes(file.type)) {
    return 'Format non supporté. Choisissez une image JPG, PNG ou WebP.';
  }
  if (file.size > ORGANIGRAM_MAX_PHOTO_BYTES) {
    return 'Image trop lourde : 5 Mo maximum.';
  }
  return null;
}

function draftFromMember(member: OrganigramMember): OrganigramDraft {
  return {
    id: member.id,
    name: member.name,
    position: member.position,
    department: member.department ?? '',
    level: member.level ?? 3,
    parentId: member.parentId ?? '',
    shortBio: member.shortBio ?? '',
    fullBio: member.fullBio ?? '',
    email: member.email ?? '',
    emailPublic: member.emailPublic === true,
    phone: member.phone ?? '',
    phonePublic: member.phonePublic === true,
    linkedinUrl: member.linkedinUrl ?? '',
    facebookUrl: member.facebookUrl ?? '',
    xUrl: member.xUrl ?? '',
    instagramUrl: member.instagramUrl ?? '',
    photo: member.photo ?? '',
    sortOrder: member.sortOrder ?? 0,
    visible: member.visible !== false,
  };
}

function memberFromDraft(draft: OrganigramDraft): OrganigramMember {
  return {
    id: draft.id ?? `org-${Date.now()}`,
    name: draft.name.trim(),
    position: draft.position.trim(),
    email: draft.email.trim() || undefined,
    phone: draft.phone.trim() || undefined,
    photo: draft.photo || undefined,
    department: draft.department.trim() || undefined,
    level: draft.level,
    parentId: draft.parentId || undefined,
    sortOrder: draft.sortOrder,
    shortBio: draft.shortBio.trim() || undefined,
    fullBio: draft.fullBio.trim() || undefined,
    linkedinUrl: draft.linkedinUrl.trim() || undefined,
    facebookUrl: draft.facebookUrl.trim() || undefined,
    xUrl: draft.xUrl.trim() || undefined,
    instagramUrl: draft.instagramUrl.trim() || undefined,
    emailPublic: draft.emailPublic,
    phonePublic: draft.phonePublic,
    visible: draft.visible,
  };
}

/** Ordonne puis renumérote proprement 0..n-1. */
function withNormalizedOrder(members: OrganigramMember[]): OrganigramMember[] {
  return sortOrganigramMembers(members).map((member, index) =>
    member.sortOrder === index ? member : { ...member, sortOrder: index },
  );
}

export function useAdminOrganigram(
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
) {
  const [organigramList, setOrganigramList] = useState<OrganigramMember[]>(() =>
    withNormalizedOrder(getOrganigramMembers()),
  );
  const [draft, setDraft] = useState<OrganigramDraft | null>(null);
  const [errors, setErrors] = useState<OrganigramFieldErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  const listRef = useRef(organigramList);
  const orderTimer = useRef<number | null>(null);

  useEffect(() => {
    listRef.current = organigramList;
  }, [organigramList]);

  // Charge la liste réelle (Supabase) au montage : le cache local peut être
  // issu d'un ancien jeu de données, et un réordonnancement écraserait alors
  // l'ordre public avec des données obsolètes.
  useEffect(() => {
    let cancelled = false;
    void fetchOrganigramMembersFromApi()
      .then((members) => {
        if (cancelled) return;
        const fresh = withNormalizedOrder(members);
        listRef.current = fresh;
        setOrganigramList(fresh);
      })
      .catch(() => {
        // Le cache local reste affiché ; l'admin peut réessayer.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(
    () => () => {
      if (orderTimer.current !== null) window.clearTimeout(orderTimer.current);
    },
    [],
  );

  const openCreate = useCallback(() => {
    const nextOrder = listRef.current.reduce((max, member) => Math.max(max, member.sortOrder ?? 0), -1) + 1;
    setDraft({ ...EMPTY_DRAFT, sortOrder: nextOrder });
    setErrors({});
  }, []);

  const openEdit = useCallback((member: OrganigramMember) => {
    setDraft(draftFromMember(member));
    setErrors({});
  }, []);

  const closeForm = useCallback(() => {
    setDraft(null);
    setErrors({});
  }, []);

  const setField = useCallback(
    <K extends keyof OrganigramDraft>(field: K, value: OrganigramDraft[K]) => {
      setDraft((previous) => (previous ? { ...previous, [field]: value } : previous));
      setErrors((previous) => {
        if (!previous[field]) return previous;
        const next = { ...previous };
        delete next[field];
        return next;
      });
    },
    [],
  );

  const persist = useCallback(
    async (next: OrganigramMember[], successMessage: string) => {
      setOrganigramList(next);
      const saved = await saveOrganigramMembers(next);
      if (saved) {
        showToast(successMessage, 'success');
      } else {
        showToast(
          "Modification enregistrée localement, mais la synchronisation serveur a échoué. Réessayez.",
          'error',
        );
      }
      return saved;
    },
    [showToast],
  );

  const handleSave = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      if (!draft || isSaving) return;

      const validation = validateOrganigramDraft(draft);
      if (Object.keys(validation).length > 0) {
        setErrors(validation);
        showToast('Veuillez corriger les champs signalés en rouge.', 'error');
        return;
      }

      const member = memberFromDraft(draft);
      const isEdit = Boolean(draft.id);
      const next = withNormalizedOrder(
        isEdit
          ? organigramList.map((item) => (item.id === member.id ? member : item))
          : [...organigramList, member],
      );

      setIsSaving(true);
      void persist(
        next,
        isEdit ? 'Membre mis à jour.' : `${member.name} ajouté à l'organigramme.`,
      ).then((saved) => {
        setIsSaving(false);
        if (saved) closeForm();
      });
    },
    [closeForm, draft, isSaving, organigramList, persist, showToast],
  );

  const deleteSupabaseImage = useCallback(
    async (url: string) => {
      if (!isSupabaseImage(url)) return;
      await deleteFromSupabase(url);
    },
    [],
  );

  const handleDeleteOrganigram = useCallback(
    (id: string) => {
      const member = organigramList.find((item) => item.id === id);
      if (!member) return;

      const children = organigramList.filter((item) => item.parentId === id);
      const message =
        children.length > 0
          ? `Supprimer « ${member.name} » (${member.position}) ainsi que ${children.length} membre(s) rattaché(s) ? Cette action est définitive.`
          : `Supprimer « ${member.name} » (${member.position}) ? Cette action est définitive.`;

      triggerConfirm('Supprimer un membre', message, () => {
        const idsToRemove = new Set<string>([id, ...children.map((child) => child.id)]);
        if (member.photo) void deleteSupabaseImage(member.photo);
        const next = withNormalizedOrder(organigramList.filter((item) => !idsToRemove.has(item.id)));
        void persist(next, `« ${member.name} » supprimé de l'organigramme.`);
        if (draft?.id === id) closeForm();
      });
    },
    [closeForm, draft?.id, organigramList, persist, triggerConfirm, deleteSupabaseImage],
  );

  const handleReorder = useCallback(
    (next: OrganigramMember[]) => {
      const normalized = next.map((member, index) => ({ ...member, sortOrder: index }));
      setOrganigramList(normalized);

      if (orderTimer.current !== null) window.clearTimeout(orderTimer.current);
      orderTimer.current = window.setTimeout(() => {
        orderTimer.current = null;
        void saveOrganigramMembers(listRef.current).then((saved) => {
          showToast(
            saved ? "Ordre d'affichage enregistré." : "Impossible d'enregistrer l'ordre sur le serveur.",
            saved ? 'success' : 'error',
          );
        });
      }, 700);
    },
    [showToast],
  );

  const toggleOrganigramVisibility = useCallback(
    (id: string) => {
      const member = organigramList.find((item) => item.id === id);
      if (!member) return;
      const nextVisible = member.visible === false;
      const next = organigramList.map((item) =>
        item.id === id ? { ...item, visible: nextVisible } : item,
      );
      void persist(
        next,
        nextVisible
          ? `« ${member.name} » est désormais visible sur le site.`
          : `« ${member.name} » est masqué du site public.`,
      );
    },
    [organigramList, persist],
  );

  return {
    organigramList,
    setOrganigramList,
    draft,
    errors,
    isSaving,
    openCreate,
    openEdit,
    closeForm,
    setField,
    handleSave,
    handleDeleteOrganigram,
    handleReorder,
    toggleOrganigramVisibility,
  };
}
