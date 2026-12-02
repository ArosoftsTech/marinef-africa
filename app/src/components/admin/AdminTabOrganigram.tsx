import { useState } from 'react';
import {
  Edit,
  Eye,
  EyeOff,
  GripVertical,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { Reorder, useDragControls } from 'motion/react';
import DropZone from '../ui/DropZone';
import ImageCropper from '../ui/ImageCropper';
import { isSupabaseImage } from '../../lib/upload';
import type { AdminState } from './useAdminState';
import type { OrganigramMember } from '../../types';
import {
  FULL_BIO_MAX_LENGTH,
  SHORT_BIO_MAX_LENGTH,
  validateOrganigramPhotoFile,
  type OrganigramDraft,
  type OrganigramFieldErrors,
} from './hooks/useAdminOrganigram';
import { getInitials } from '../about/organigram/organigramUtils';

const LEVEL_OPTIONS = [
  { value: 0, label: 'Présidence / Haute Direction' },
  { value: 1, label: 'Direction Exécutive' },
  { value: 2, label: 'Coordination des Actions' },
  { value: 3, label: 'Département' },
  { value: 4, label: 'Direction de département' },
];

function getLevelLabel(level: number): string {
  return LEVEL_OPTIONS.find((option) => option.value === level)?.label ?? `Niveau ${level}`;
}

// ============================================================
// Ligne réordonnable
// ============================================================

interface OrganigramRowProps {
  member: OrganigramMember;
  theme: 'light' | 'dark';
  isSelected: boolean;
  onEdit: (member: OrganigramMember) => void;
  onDelete: (id: string) => void;
  onToggleVisibility: (id: string) => void;
}

function OrganigramRow({
  member,
  theme,
  isSelected,
  onEdit,
  onDelete,
  onToggleVisibility,
}: OrganigramRowProps) {
  const controls = useDragControls();
  const isHidden = member.visible === false;

  return (
    <Reorder.Item
      value={member}
      dragListener={false}
      dragControls={controls}
      className={`group flex items-center gap-2 rounded-xl border p-2.5 transition-colors ${
        isSelected
          ? theme === 'light'
            ? 'border-[#C9A84C] bg-amber-50'
            : 'border-[#C9A84C]/70 bg-[#1A4A6B]'
          : theme === 'light'
            ? 'border-gray-200 bg-slate-50 hover:border-[#C9A84C]/50'
            : 'border-white/5 bg-[#0d2134]/90 hover:border-[#C9A84C]/40'
      } ${isHidden ? 'opacity-60' : ''}`}
    >
      <button
        type="button"
        aria-label={`Réordonner ${member.name}`}
        onPointerDown={(event) => controls.start(event)}
        className="inline-flex h-11 w-11 shrink-0 cursor-grab touch-none items-center justify-center rounded text-gray-400 hover:text-[#C9A84C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => onEdit(member)}
        className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
      >
        <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded-t-full rounded-b-md border border-[#C9A84C]/30 bg-[#0D2B45]">
          {member.photo ? (
            <img
              src={member.photo}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover object-top"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center font-heading text-sm font-semibold text-[#E8D5A3]">
              {getInitials(member.name)}
            </span>
          )}
        </span>
        <span className="min-w-0">
          <span
            className={`block truncate font-heading text-sm font-semibold ${
              theme === 'light' ? 'text-slate-900' : 'text-white'
            }`}
          >
            {member.name}
          </span>
          <span className="block truncate text-xs text-gray-500">{member.position}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
            <span>{getLevelLabel(member.level)}</span>
            {member.department && <span aria-hidden="true">·</span>}
            {member.department && <span className="truncate">{member.department}</span>}
          </span>
        </span>
      </button>

      <div className="flex shrink-0 items-center gap-0.5">
        <span
          className={`hidden rounded-full px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.03em] sm:inline-flex ${
            isHidden
              ? theme === 'light'
                ? 'bg-gray-200 text-gray-600'
                : 'bg-white/10 text-gray-300'
              : 'bg-emerald-500/15 text-emerald-500'
          }`}
        >
          {isHidden ? 'Masqué' : 'Visible'}
        </span>
        <button
          type="button"
          onClick={() => onToggleVisibility(member.id)}
          aria-label={isHidden ? `Afficher ${member.name} sur le site` : `Masquer ${member.name} du site`}
          title={isHidden ? 'Afficher sur le site' : 'Masquer du site'}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-[#C9A84C]/15 hover:text-[#C9A84C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
        >
          {isHidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => onEdit(member)}
          aria-label={`Modifier ${member.name}`}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-[#C9A84C]/15 hover:text-[#C9A84C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
        >
          <Edit className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(member.id)}
          aria-label={`Supprimer ${member.name}`}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-500/15 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </Reorder.Item>
  );
}

// ============================================================
// Champ avec erreur
// ============================================================

interface FieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

function Field({ label, htmlFor, error, hint, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-xs font-semibold uppercase tracking-[0.03em] text-gray-400">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
      {error && (
        <p id={`${htmlFor}-error`} className="mt-1 text-xs font-medium text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// ============================================================
// Onglet principal
// ============================================================

export default function AdminTabOrganigram({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const [pendingPhoto, setPendingPhoto] = useState<File | null>(null);

  const inputCls = `w-full rounded border px-2.5 py-2 text-sm outline-none focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C]/40 ${
    t === 'light' ? 'border-gray-300 bg-slate-50 text-slate-900' : 'border-white/10 bg-[#0D2B45] text-gray-200'
  }`;
  const selectCls = `w-full rounded border px-2.5 py-2 text-sm outline-none focus:border-[#C9A84C] ${
    t === 'light' ? 'border-gray-300 bg-white text-slate-900' : 'border-white/10 bg-[#0D2B45] text-gray-200'
  }`;
  const cardCls = t === 'light' ? 'border-gray-200 bg-white shadow-sm' : 'border-white/5 bg-[#1A4A6B]/20';

  const draft = s.organigramDraft;
  const errors: OrganigramFieldErrors = s.organigramErrors;

  const inputProps = (field: keyof OrganigramDraft) => ({
    id: `organigram-${String(field)}`,
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': errors[field] ? `organigram-${String(field)}-error` : undefined,
  });

  const handlePhotoFile = (file: File) => {
    const error = validateOrganigramPhotoFile(file);
    if (error) {
      s.showToast(error, 'error');
      return;
    }
    setPendingPhoto(file);
  };

  const closePhotoCropper = () => setPendingPhoto(null);

  return (
    <div className="grid grid-cols-1 items-start gap-8 animate-in duration-300 lg:grid-cols-12" id="organigram-editor">
      {/* ─── Liste réordonnable ─── */}
      <div className={`rounded-xl border p-6 lg:col-span-12 xl:col-span-5 ${cardCls}`}>
        <div className={`flex items-center justify-between border-b pb-3 ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
          <div>
            <h4 className={`font-heading text-sm font-semibold uppercase ${t === 'light' ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>
              Membres de l'organigramme
            </h4>
            <p className={`text-xs ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>
              {s.organigramList.length} membre{s.organigramList.length > 1 ? 's' : ''} · glissez pour réordonner
            </p>
          </div>
          <button
            type="button"
            onClick={s.openOrganigramCreate}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#C9A84C] px-3 py-2 text-xs font-bold uppercase tracking-[0.03em] text-[#0D2B45] transition-colors hover:bg-[#E8D5A3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:ring-offset-2"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Ajouter
          </button>
        </div>

        <div className="mt-3 max-h-[560px] overflow-y-auto pr-1">
          {s.organigramList.length === 0 ? (
            <div className={`py-10 text-center text-sm ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
              <UserRound className="mx-auto mb-2 h-6 w-6 text-[#C9A84C]" aria-hidden="true" />
              <p>Aucun membre dans l'organigramme.</p>
              <p className="mt-1">Cliquez sur « Ajouter » pour commencer.</p>
            </div>
          ) : (
            <Reorder.Group
              axis="y"
              values={s.organigramList}
              onReorder={s.handleReorderOrganigram}
              className="space-y-2"
            >
              {s.organigramList.map((member) => (
                <OrganigramRow
                  key={member.id}
                  member={member}
                  theme={t}
                  isSelected={draft?.id === member.id}
                  onEdit={s.openOrganigramEdit}
                  onDelete={s.handleDeleteOrganigram}
                  onToggleVisibility={s.toggleOrganigramVisibility}
                />
              ))}
            </Reorder.Group>
          )}
        </div>

        <p className={`mt-3 flex items-center gap-2 text-xs ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
          <GripVertical className="h-3.5 w-3.5 text-[#C9A84C]" aria-hidden="true" />
          L'ordre est enregistré automatiquement.
        </p>
      </div>

      {/* ─── Formulaire ─── */}
      <div className={`rounded-xl border p-6 lg:col-span-12 xl:col-span-7 ${cardCls}`}>
        {draft ? (
          <>
            <div className={`flex items-center justify-between border-b pb-3 ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm font-semibold uppercase ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>
                {draft.id ? `Modifier : ${draft.name || 'membre'}` : 'Ajouter un membre'}
              </h4>
              <button
                type="button"
                onClick={s.closeOrganigramForm}
                aria-label="Fermer le formulaire"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-gray-400 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={s.handleSaveOrganigram} noValidate className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <Field label="Nom complet *" htmlFor="organigram-name" error={errors.name}>
                  <input
                    {...inputProps('name')}
                    type="text"
                    value={draft.name}
                    onChange={(event) => s.setOrganigramField('name', event.target.value)}
                    className={inputCls}
                    placeholder="Ex. Koura Niele Ouattara"
                    autoComplete="off"
                  />
                </Field>
                <Field label="Fonction *" htmlFor="organigram-position" error={errors.position}>
                  <input
                    {...inputProps('position')}
                    type="text"
                    value={draft.position}
                    onChange={(event) => s.setOrganigramField('position', event.target.value)}
                    className={inputCls}
                    placeholder="Ex. Présidente du Conseil d'Administration"
                    autoComplete="off"
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <Field label="Département / catégorie" htmlFor="organigram-department">
                  <input
                    {...inputProps('department')}
                    type="text"
                    value={draft.department}
                    onChange={(event) => s.setOrganigramField('department', event.target.value)}
                    className={inputCls}
                    placeholder="Ex. Gestion des Projets"
                    autoComplete="off"
                  />
                </Field>
                <Field label="Niveau hiérarchique" htmlFor="organigram-level">
                  <select
                    {...inputProps('level')}
                    value={draft.level}
                    onChange={(event) => s.setOrganigramField('level', Number(event.target.value))}
                    className={selectCls}
                  >
                    {LEVEL_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <Field label="Bio courte (carte, 3 lignes)" htmlFor="organigram-shortBio" error={errors.shortBio}>
                  <textarea
                    {...inputProps('shortBio')}
                    value={draft.shortBio}
                    onChange={(event) => s.setOrganigramField('shortBio', event.target.value)}
                    className={`${inputCls} min-h-[84px] resize-y`}
                    rows={3}
                    maxLength={SHORT_BIO_MAX_LENGTH}
                    placeholder="Quelques mots sur le parcours et la mission du membre."
                  />
                  <p className="mt-1 text-right text-xs text-gray-500">
                    {draft.shortBio.length}/{SHORT_BIO_MAX_LENGTH}
                  </p>
                </Field>
                <Field label="Bio complète (fiche)" htmlFor="organigram-fullBio" error={errors.fullBio}>
                  <textarea
                    {...inputProps('fullBio')}
                    value={draft.fullBio}
                    onChange={(event) => s.setOrganigramField('fullBio', event.target.value)}
                    className={`${inputCls} min-h-[84px] resize-y`}
                    rows={5}
                    maxLength={FULL_BIO_MAX_LENGTH}
                    placeholder="Présentation détaillée affichée dans la fenêtre de la fiche."
                  />
                  <p className="mt-1 text-right text-xs text-gray-500">
                    {draft.fullBio.length}/{FULL_BIO_MAX_LENGTH}
                  </p>
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <Field label="E-mail" htmlFor="organigram-email" error={errors.email}>
                  <input
                    {...inputProps('email')}
                    type="email"
                    value={draft.email}
                    onChange={(event) => s.setOrganigramField('email', event.target.value)}
                    className={inputCls}
                    placeholder="nom@marinef-africa.org"
                    autoComplete="off"
                  />
                  <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300">
                    <input
                      type="checkbox"
                      checked={draft.emailPublic}
                      onChange={(event) => s.setOrganigramField('emailPublic', event.target.checked)}
                      className="h-4 w-4 accent-[#C9A84C]"
                    />
                    <span>Afficher publiquement l'e-mail</span>
                  </label>
                </Field>

                <Field label="Téléphone" htmlFor="organigram-phone" error={errors.phone}>
                  <input
                    {...inputProps('phone')}
                    type="tel"
                    value={draft.phone}
                    onChange={(event) => s.setOrganigramField('phone', event.target.value)}
                    className={inputCls}
                    placeholder="+225 00 00 00 00"
                    autoComplete="off"
                  />
                  <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300">
                    <input
                      type="checkbox"
                      checked={draft.phonePublic}
                      onChange={(event) => s.setOrganigramField('phonePublic', event.target.checked)}
                      className="h-4 w-4 accent-[#C9A84C]"
                    />
                    <span>Afficher publiquement le téléphone</span>
                  </label>
                </Field>
              </div>

              <fieldset className="rounded-xl border border-white/10 p-3">
                <legend className="px-1 text-xs font-semibold uppercase tracking-[0.03em] text-gray-400">
                  Réseaux sociaux (facultatif)
                </legend>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {(
                    [
                      ['linkedinUrl', 'LinkedIn'],
                      ['facebookUrl', 'Facebook'],
                      ['xUrl', 'X (Twitter)'],
                      ['instagramUrl', 'Instagram'],
                    ] as Array<[keyof OrganigramDraft, string]>
                  ).map(([field, label]) => (
                    <Field
                      key={field}
                      label={label}
                      htmlFor={`organigram-${String(field)}`}
                      error={errors[field]}
                    >
                      <input
                        {...inputProps(field)}
                        type="url"
                        value={String(draft[field] ?? '')}
                        onChange={(event) => s.setOrganigramField(field, event.target.value)}
                        className={inputCls}
                        placeholder="https://…"
                        autoComplete="off"
                      />
                    </Field>
                  ))}
                </div>
              </fieldset>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <Field
                  label="Photo (JPG, PNG, WebP — 5 Mo max)"
                  htmlFor="organigram-photo-upload"
                  hint="Recadrage portrait 3:4 puis conversion WebP automatique."
                >
                  <div className="flex items-center gap-3">
                    <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded-t-full rounded-b-lg border border-[#C9A84C]/30 bg-[#0D2B45]">
                      {draft.photo ? (
                        <img
                          src={draft.photo}
                          alt={`Aperçu de la photo de ${draft.name || 'membre'}`}
                          className="h-full w-full object-cover object-top"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-[#C9A84C]/60">
                          <ImagePlus className="h-5 w-5" aria-hidden="true" />
                        </span>
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <DropZone
                        id="organigram-photo-upload"
                        fileUrl={draft.photo}
                        isUploading={s.isUploading}
                        uploadProgress={s.uploadProgress}
                        isSupabaseFile={isSupabaseImage(draft.photo)}
                        themeMode={t}
                        variant="horizontal"
                        accept="image/jpeg,image/png,image/webp"
                        emptyLabel="Choisir une photo"
                        acceptedFormats="JPG, PNG ou WebP · 5 Mo max"
                        filledLabel="Remplacer la photo"
                        onFile={handlePhotoFile}
                        onDelete={() => {
                          void s.deleteSupabaseImage(draft.photo);
                          s.setOrganigramField('photo', '');
                        }}
                        onClear={() => s.setOrganigramField('photo', '')}
                      />
                    </div>
                  </div>
                </Field>

                <div className="space-y-3">
                  <Field label="Ordre d'affichage" htmlFor="organigram-sortOrder" error={errors.sortOrder}>
                    <input
                      {...inputProps('sortOrder')}
                      type="number"
                      min={0}
                      step={1}
                      value={draft.sortOrder}
                      onChange={(event) =>
                        s.setOrganigramField('sortOrder', Number(event.target.value))
                      }
                      className={inputCls}
                    />
                  </Field>
                  <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300">
                    <input
                      type="checkbox"
                      checked={draft.visible}
                      onChange={(event) => s.setOrganigramField('visible', event.target.checked)}
                      className="h-4 w-4 accent-[#C9A84C]"
                    />
                    <span>Visible sur le site public</span>
                  </label>
                </div>
              </div>

              <Field label="Rattachement hiérarchique (facultatif)" htmlFor="organigram-parentId">
                <select
                  {...inputProps('parentId')}
                  value={draft.parentId}
                  onChange={(event) => s.setOrganigramField('parentId', event.target.value)}
                  className={selectCls}
                >
                  <option value="">— Aucun —</option>
                  {s.organigramList
                    .filter((member) => member.level < draft.level && member.id !== draft.id)
                    .map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name} — {member.position}
                      </option>
                    ))}
                </select>
              </Field>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="submit"
                  disabled={s.isSavingOrganigram || s.isUploading}
                  className="inline-flex min-h-11 flex-grow items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.04em] text-[#0D2B45] transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {s.isSavingOrganigram ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="h-4 w-4" aria-hidden="true" />
                  )}
                  {draft.id ? 'Enregistrer les modifications' : "Ajouter à l'organigramme"}
                </button>
                <button
                  type="button"
                  onClick={s.closeOrganigramForm}
                  className={`inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.04em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] ${
                    t === 'light' ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-white'
                  }`}
                >
                  Annuler
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className={`py-16 text-center text-sm ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
            <UserRound className="mx-auto mb-3 h-7 w-7 text-[#C9A84C]" aria-hidden="true" />
            <p>Sélectionnez un membre pour le modifier,</p>
            <p className="mt-1">
              ou cliquez sur <strong>« Ajouter »</strong> pour créer une nouvelle fiche.
            </p>
          </div>
        )}
      </div>

      <ImageCropper
        file={pendingPhoto}
        onCancel={closePhotoCropper}
        onConfirm={(croppedFile) => {
          setPendingPhoto(null);
          const previousPhoto = draft?.photo ?? '';
          void s.uploadImageToSupabase(
            croppedFile,
            (url) => {
              s.setOrganigramField('photo', url);
              if (previousPhoto && previousPhoto !== url) {
                void s.deleteSupabaseImage(previousPhoto);
              }
            },
            'organigram',
            'org_',
          );
        }}
      />
    </div>
  );
}
