import { supabase, supabaseUrl, supabaseAnonKey, isSupabaseAvailable } from './supabase';
import { logger } from './logger';
import { apiUpload, apiDeleteUpload } from './api';

// ============================================================
// Constants
// ============================================================
const BUCKET_NAME = 'medias' as const;

/** Types MIME acceptés par défaut (images) */
const IMAGE_MIME_PREFIXES = ['image/'] as const;
/** Types MIME additionnels acceptés */
const PDF_MIME_TYPES = ['application/pdf'] as const;

// ============================================================
// Helpers
// ============================================================

/** Construit l'URL racine du bucket 'medias' pour détecter les fichiers Supabase */
export function getMediasStorageUrl(): string | null {
  if (!isSupabaseAvailable()) return null;
  return `${supabaseUrl}/storage/v1/object/public/${BUCKET_NAME}/`;
}

/** Vérifie si une URL provient du bucket 'medias' Supabase */
export function isSupabaseImage(url: string): boolean {
  const baseUrl = getMediasStorageUrl();
  if (!baseUrl || !url) return false;
  return url.startsWith(baseUrl);
}

/** Extrait le chemin relatif (ex: 'slides/foo.png') depuis une URL publique Supabase */
export function extractStoragePath(url: string): string | null {
  const baseUrl = getMediasStorageUrl();
  if (!baseUrl || !url.startsWith(baseUrl)) return null;
  return url.replace(baseUrl, '');
}

// ============================================================
// Upload
// ============================================================

export type UploadOptions = {
  /** Sous-dossier dans le bucket (ex: 'slides', 'partners', 'reports') */
  folder: string;
  /** Préfixe du nom de fichier (ex: 'slide_', 'partner_', 'report_') */
  prefix: string;
  /**
   * Types MIME acceptés. Par défaut : images uniquement.
   * Utiliser `['application/pdf']` pour les PDF, ou un préfixe comme `['image/']`.
   */
  acceptMime?: string[];
  /**
   * Callback de progression (0-100) appelé pendant l'upload.
   * Active le mode XHR avec suivi de progression plutôt que le client Supabase standard.
   */
  onProgress?: (percent: number) => void;
};

/** Vérifie si le type MIME d'un fichier est accepté */
function isMimeAccepted(file: File, accept?: string[]): boolean {
  if (!accept || accept.length === 0) return true;
  return accept.some(pattern => file.type.startsWith(pattern) || file.type === pattern);
}

/**
 * Upload d'un fichier vers le bucket Supabase 'medias'.
 *
 * - Si Supabase n'est pas disponible, utilise un fallback FileReader (base64).
 * - En cas d'échec, retombe également sur le base64.
 *
 * @returns L'URL publique du fichier, une data URL base64 en fallback, ou null si type refusé.
 */
export async function uploadToSupabase(
  file: File,
  options: UploadOptions,
): Promise<string | null> {
  // Validation du type MIME
  const accept = options.acceptMime ?? [...IMAGE_MIME_PREFIXES];
  if (!isMimeAccepted(file, accept)) {
    logger.warn('[Upload] Type de fichier non supporté:', file.type);
    return null;
  }

  // Fallback base64 si Supabase n'est pas configuré
  if (!isSupabaseAvailable()) {
    return fileToBase64(file);
  }

  try {
    const ext = file.name.split('.').pop() || 'bin';
    const fileName = `${options.prefix}${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;
    const filePath = `${options.folder}/${fileName}`;

    // 1) Upload direct via Supabase lorsqu'une session admin est active :
    //    les médias ne dépendent plus de la disponibilité de l'API déployée.
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData.session) {
        const { error } = await supabase.storage
          .from(BUCKET_NAME)
          .upload(filePath, file, {
            cacheControl: '31536000',
            upsert: true,
            contentType: file.type || undefined,
          });
        if (!error) {
          const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
          if (options.onProgress) options.onProgress(100);
          return data.publicUrl;
        }
        logger.warn('[Upload] Supabase direct indisponible, repli API :', error.message);
      }
    } catch (directError) {
      logger.warn('[Upload] Supabase direct en erreur, repli API :', directError);
    }

    // Simulate progress start
    if (options.onProgress) {
      options.onProgress(50);
    }

    // Upload via our backend API instead of direct Supabase client
    const publicUrl = await apiUpload(file, filePath);

    // Simulate progress end
    if (options.onProgress) {
      options.onProgress(100);
    }

    return publicUrl;
  } catch (e) {
    logger.error('[Upload] Erreur inattendue via API:', e);
    return fileToBase64(file);
  }
}

// ============================================================
// Upload Handler Factory
// ============================================================

/**
 * Crée une fonction d'upload prête à l'emploi pour un domaine spécifique.
 * Chaque hook admin peut utiliser cette factory pour avoir son propre
 * gestionnaire d'upload avec le bon dossier et préfixe.
 *
 * @param folder   - Sous-dossier dans le bucket (ex: 'members', 'partners')
 * @param prefix   - Préfixe du nom de fichier (ex: 'member_', 'partner_')
 * @param opts     - Callbacks et options supplémentaires
 *
 * @example
 * const { isUploading, uploadProgress, uploadImageToSupabase } = useUploadState();
 * const handler = createUploadHandler('members', 'member_', {
 *   setIsUploading, setUploadProgress, showToast,
 * });
 */
export type UploadHandlerCallbacks = {
  setIsUploading: (v: boolean) => void;
  setUploadProgress: (v: number) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
};

export function createUploadHandler(
  folder: string,
  prefix: string,
  { setIsUploading, setUploadProgress, showToast }: UploadHandlerCallbacks,
) {
  return async (file: File, onUrl: (url: string) => void): Promise<void> => {
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const url = await uploadToSupabase(file, {
        folder,
        prefix,
        onProgress: (pct) => setUploadProgress(pct),
      });
      if (url) {
        if (url.startsWith('data:')) {
          showToast('Supabase indisponible — image enregistrée localement.', 'info');
        } else {
          showToast('Image uploadée avec succès !', 'success');
        }
        onUrl(url);
      } else {
        showToast('Erreur lors de l\'upload de l\'image.', 'error');
        // Fallback base64 immédiat
        const reader = new FileReader();
        reader.onload = () => {
          if (reader.result) onUrl(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
    } catch (e) {
      logger.error('[Upload] createUploadHandler error:', e);
      showToast('Erreur inattendue lors de l\'upload.', 'error');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };
}

// ============================================================
// Delete
// ============================================================

/**
 * Supprime un fichier du bucket Supabase 'medias'.
 * Si l'URL n'est pas une image Supabase, ne fait rien (retourne true).
 *
 * @returns true si la suppression a réussi ou si l'URL n'était pas Supabase.
 */
export async function deleteFromSupabase(imageUrl: string): Promise<boolean> {
  if (!isSupabaseImage(imageUrl)) {
    return true; // Pas une image Supabase → rien à supprimer
  }

  try {
    // Suppression directe quand une session admin est active.
    const { data: sessionData } = await supabase.auth.getSession();
    const storagePath = extractStoragePath(imageUrl);
    if (sessionData.session && storagePath) {
      const { error } = await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
      if (!error) {
        logger.log(`[Delete] Fichier supprimé via Supabase: ${imageUrl}`);
        return true;
      }
      logger.warn('[Delete] Supabase direct indisponible, repli API :', error.message);
    }

    const success = await apiDeleteUpload(imageUrl);
    if (!success) {
      logger.error('[Delete] Échec de la suppression via API');
      return false;
    }

    logger.log(`[Delete] Fichier supprimé via API: ${imageUrl}`);
    return true;
  } catch (e) {
    logger.error('[Delete] Erreur inattendue via API:', e);
    return false;
  }
}

// ============================================================
// Internal helpers
// ============================================================

// ============================================================
// XHR upload with progress tracking
// ============================================================

/**
 * Upload via XMLHttpRequest avec suivi de progression.
 * Utilise l'API REST Supabase Storage directement.
 */
async function uploadWithXHR(
  file: File,
  filePath: string,
  onProgress: (percent: number) => void,
): Promise<string> {
  const url = `${supabaseUrl}/storage/v1/object/${BUCKET_NAME}/${filePath}`;

  // Récupération du token d'authentification
  let token: string | undefined;
  try {
    const { data: { session } } = await supabase.auth.getSession();
    token = session?.access_token;
  } catch { /* pas de session — on utilisera l'anon key */ }

  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.open('POST', url);
    xhr.timeout = 60000; // 60s timeout
    xhr.setRequestHeader('Authorization', `Bearer ${token || supabaseAnonKey}`);
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.setRequestHeader('x-upsert', 'false');
    xhr.setRequestHeader('cache-control', '3600');

    xhr.upload.onprogress = (e: ProgressEvent) => {
      if (e.lengthComputable) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const { data: { publicUrl } } = supabase.storage
          .from(BUCKET_NAME)
          .getPublicUrl(filePath);
        resolve(publicUrl);
      } else {
        reject(new Error(`HTTP ${xhr.status}: ${xhr.statusText || 'Upload failed'}`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during upload'));
    xhr.ontimeout = () => reject(new Error('Upload timed out'));

    xhr.send(file);
  });
}

// ============================================================
// Internal helpers
// ============================================================

/** Convertit un fichier en data URL base64 */
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
