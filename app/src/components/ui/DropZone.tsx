import { useState, useRef, useCallback, useEffect } from 'react';
import { Upload, Loader2, ImageDown, Trash2, FileText, X } from 'lucide-react';
import type { ReactNode } from 'react';

// ============================================================
// Types
// ============================================================

type DropZoneVariant = 'horizontal' | 'full';

export interface DropZoneProps {
  /** ID du file input caché (pour navigation par clavier) */
  id: string;
  /** URL du fichier actuel (prévisualisation si renseigné) */
  fileUrl?: string;
  /** Nom du fichier (variante horizontale uniquement) */
  fileName?: string;
  /** Taille du fichier (variante horizontale uniquement) */
  fileSize?: string;
  /** Upload en cours ? */
  isUploading: boolean;
  /** Pourcentage de progression (0-100) */
  uploadProgress: number;
  /** Le fichier est-il stocké sur Supabase ? (affiche le bouton suppression) */
  isSupabaseFile?: boolean;
  /** Thème : 'dark' | 'light' */
  themeMode: 'dark' | 'light';
  /** Variante d'affichage */
  variant?: DropZoneVariant;
  /** Types MIME acceptés pour l'attribut `accept` du file input */
  accept?: string;
  /** Texte affiché des formats acceptés (ex: "PNG, JPEG, WebP") */
  acceptedFormats?: string;
  /** Label à l'état vide */
  emptyLabel?: string;
  /** Label quand un fichier est chargé */
  filledLabel?: string;
  /** Callback quand un fichier est sélectionné ou déposé */
  onFile: (file: File) => void;
  /** Callback pour réinitialiser le fichier */
  onClear?: () => void;
  /** Callback pour supprimer le fichier du serveur */
  onDelete?: () => void;
  /** Contenu personnalisé affiché à la place de la prévisualisation (variante full) */
  previewContent?: ReactNode;
}

// ============================================================
// Component
// ============================================================

export default function DropZone({
  id,
  fileUrl,
  fileName,
  fileSize,
  isUploading,
  uploadProgress,
  isSupabaseFile,
  themeMode,
  variant = 'horizontal',
  accept = 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml',
  acceptedFormats,
  emptyLabel,
  filledLabel,
  onFile,
  onClear,
  onDelete,
  previewContent,
}: DropZoneProps) {
  const [dragOver, setDragOver] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Show success animation when upload completes
  useEffect(() => {
    if (uploadProgress === 100 && !isUploading) {
      setShowSuccess(true);
      const timer = setTimeout(() => setShowSuccess(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [uploadProgress, isUploading]);

  const t = themeMode;

  // ── Drag handlers ─────────────────────────────────────
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragOver(false);
      const file = e.dataTransfer.files?.[0];
      if (file) onFile(file);
    },
    [onFile],
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onFile(file);
    },
    [onFile],
  );

  // ── Shared classes ────────────────────────────────────
  const baseCls = `rounded-xl border-2 border-dashed cursor-pointer transition-all duration-200 ${
    isUploading ? 'opacity-60 pointer-events-none' : ''
  }`;

  const borderCls = dragOver
    ? 'border-[#C9A84C] bg-[#C9A84C]/10'
    : fileUrl
      ? t === 'light'
        ? 'border-emerald-400 bg-emerald-50/50'
        : 'border-emerald-500/40 bg-emerald-500/5'
      : t === 'light'
        ? 'border-gray-300 hover:border-[#C9A84C]'
        : 'border-white/10 hover:border-[#C9A84C]';

  // ── Progress bar (shared) ─────────────────────────────
  const progressBar = uploadProgress > 0 && (
    <div className="mt-2 w-full">
      <div className={`w-full rounded-full h-1.5 ${t === 'light' ? 'bg-gray-200' : 'bg-white/10'}`}>
        <div
          className="bg-[#C9A84C] h-1.5 rounded-full transition-all duration-300"
          style={{ width: `${uploadProgress}%` }}
        />
      </div>
      <p className={`text-[8px] text-[#C9A84C] font-mono mt-0.5 text-right ${t === 'light' ? 'text-amber-700' : ''}`}>
        {uploadProgress}%
      </p>
    </div>
  );

  // ═══════════════════════════════════════════════════════
  // Variante : horizontale (partners / reports)
  // ═══════════════════════════════════════════════════════
  if (variant === 'horizontal') {
    const hasFile = !!fileUrl || !!fileName;

    return (
      <div>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          id={id}
          className="hidden"
          onChange={handleInputChange}
        />
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`flex items-center gap-3 p-3 ${baseCls} ${borderCls} ${dragOver ? 'scale-[1.01]' : ''}`}
        >
          {/* Icon */}
          <div className={`p-2 rounded-lg shrink-0 ${t === 'light' ? 'bg-slate-100' : 'bg-[#0D2B45]'}`}>
            {isUploading ? (
              <Loader2 className="w-5 h-5 text-[#C9A84C] animate-spin" />
            ) : hasFile ? (
              accept?.includes('pdf') ? (
                <FileText className="w-5 h-5 text-[#C9A84C]" />
              ) : (
                <ImageDown className="w-5 h-5 text-[#C9A84C]" />
              )
            ) : (
              <Upload className="w-5 h-5 text-[#C9A84C]" />
            )}
          </div>

          {/* Success animation */}
          {showSuccess && (
            <div className="absolute inset-0 bg-emerald-500/10 flex items-center justify-center rounded-xl z-30 pointer-events-none animate-pulse">
              <div className="flex items-center gap-2 bg-emerald-500/20 px-3 py-1.5 rounded-full border border-emerald-400/30 backdrop-blur-sm">
                <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">
                  Upload réussi
                </span>
              </div>
            </div>
          )}

          {/* Text info */}
          <div className="flex-1 min-w-0 relative">
            {isUploading ? (
              <>
                <p className={`text-xs font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>
                  Upload en cours...
                </p>
                {progressBar}
              </>
            ) : dragOver ? (
              <>
                <p className="text-xs font-semibold text-[#C9A84C]">
                  📥 {accept?.includes('pdf') ? 'Déposez le fichier' : 'Déposez le logo'}
                </p>
                {acceptedFormats && (
                  <p className="text-[9px] text-[#C9A84C]/60 font-mono mt-0.5">{acceptedFormats}</p>
                )}
              </>
            ) : fileName ? (
              <>
                <p className={`text-xs font-semibold truncate ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>
                  {fileName}
                </p>
                <p className={`text-[9px] font-mono mt-0.5 ${t === 'light' ? 'text-emerald-600' : 'text-emerald-500'}`}>
                  ✓ {accept?.includes('pdf') ? 'PDF chargé' : 'Fichier chargé'}
                  {fileSize && ` · ${fileSize}`}
                </p>
              </>
            ) : fileUrl ? (
              <>
                <p className={`text-xs font-semibold truncate ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>
                  {filledLabel || 'Fichier chargé'}
                </p>
                <p className="text-[9px] text-emerald-500 font-mono mt-0.5">
                  ✓ Cliquez ou déposez pour remplacer
                </p>
              </>
            ) : (
              <>
                <p className={`text-xs font-medium ${t === 'light' ? 'text-slate-600' : 'text-gray-300'}`}>
                  {emptyLabel || (accept?.includes('pdf') ? 'Cliquez pour sélectionner un fichier PDF' : 'Cliquez ou glissez-déposez un logo')}
                </p>
                {acceptedFormats && (
                  <p className="text-[9px] text-gray-400 font-mono mt-0.5">{acceptedFormats}</p>
                )}
              </>
            )}
          </div>

          {/* Right-side actions : thumbnail avec Trash2 (Supabase) ou X (local) */}
          {!isUploading && (
            <>
              {/* Thumbnail pour les images (Supabase, local, Unsplash, base64...) */}
              {fileUrl && !accept?.includes('pdf') && (
                <div className="shrink-0 relative group">
                  <div className="w-10 h-10 rounded-full border overflow-hidden">
                    <img src={fileUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  {isSupabaseFile && onDelete ? (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onDelete(); }}
                      className="absolute -top-1 -right-1 p-0.5 rounded-full bg-black/70 text-red-400 hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                      title="Supprimer du serveur"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  ) : onClear ? (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onClear(); }}
                      className="absolute -top-1 -right-1 p-0.5 rounded-full bg-black/70 text-gray-400 hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                      title="Retirer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  ) : null}
                </div>
              )}

              {/* Bouton X pour réinitialiser le fichier (si PDF ou pas de thumbnail et onClear est présent) */}
              {onClear && (accept?.includes('pdf') || !fileUrl) && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onClear(); }}
                  className="p-1 rounded hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════
  // Variante : plein écran (slides — image preview)
  // ═══════════════════════════════════════════════════════
  const hasImage = !!fileUrl;

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        id={id}
        className="hidden"
        onChange={handleInputChange}
      />
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`mt-2 relative w-full h-24 rounded-lg overflow-hidden border-2 border-dashed transition-all duration-200 cursor-pointer group ${
          dragOver ? 'border-[#C9A84C] bg-[#C9A84C]/10 scale-[1.02]' : 'border-white/10 bg-black/20'
        } ${hasImage ? '' : 'flex items-center justify-center hover:border-[#C9A84C]/50 hover:bg-white/5'}`}
      >
        {previewContent || (
          hasImage ? (
            <>
              <img src={fileUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              {isSupabaseFile && onDelete ? (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onDelete(); }}
                  className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-red-400 hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100 cursor-pointer z-10"
                  title="Supprimer l'image du serveur"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              ) : onClear ? (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onClear(); }}
                  className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-gray-400 hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100 cursor-pointer z-10"
                  title="Retirer l'image"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}
              {/* Progress overlay */}
              {isUploading && (
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center z-20">
                  <Loader2 className="w-5 h-5 text-[#C9A84C] animate-spin mb-1" />
                  {progressBar}
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center gap-1 text-[#C9A84C]/60 select-none pointer-events-none">
              <ImageDown className="w-5 h-5" />
              <span className="text-[9px] font-mono uppercase tracking-wider">
                {emptyLabel || 'Glissez une image ici'}
              </span>
            </div>
          )
        )}

        {/* Drag overlay */}
        {dragOver && (
          <div className="absolute inset-0 bg-[#C9A84C]/10 flex items-center justify-center z-20">
            <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-wider bg-[#0D2B45]/80 px-3 py-1.5 rounded-full border border-[#C9A84C]/40">
              📥 Déposer {accept?.includes('pdf') ? "le fichier" : "l'image"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
