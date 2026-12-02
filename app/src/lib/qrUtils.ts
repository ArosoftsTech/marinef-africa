import QRCode from 'qrcode';
import { supabase, isSupabaseAvailable } from './supabase';

// URL du logo Marinef encodée en base64 ou importée
// On utilise le chemin SVG via import dynamique ou fetch
const MARINEF_LOGO_PATH = '/src/assets/images/logo Marinf icon bleu.svg';

/**
 * Journalise un événement QR Code (scan, partage, téléchargement PNG) dans la table Supabase qr_scan_logs.
 */
export async function logQrEvent(cardId: string, eventType: 'scan' | 'share' | 'download_png'): Promise<void> {
  if (!cardId) return;
  try {
    if (isSupabaseAvailable()) {
      await supabase.from('qr_scan_logs').insert([{
        card_id: cardId,
        event_type: eventType,
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown',
      }]);
    }
  } catch (e) {
    console.debug('[QR Audit Log] Non-critical log error:', e);
  }
}

/**
 * Génère un QR Code avec le logo Marinef superposé au centre.
 * Retourne un dataURL PNG (base64).
 *
 * @param url       URL à encoder dans le QR code
 * @param size      Taille finale en px (défaut: 600)
 * @param logoUrl   URL ou dataURL du logo à centrer (défaut: logo Marinef SVG)
 * @param logoRatio Ratio logo / taille QR code (défaut: 0.22 = 22%)
 */
export async function generateQrWithLogo(
  url: string,
  size = 600,
  logoUrl?: string,
  logoRatio = 0.22,
): Promise<string> {
  // 1. Générer le QR code en PNG haute qualité (niveau H = 30% de correction d'erreur)
  const qrDataUrl = await QRCode.toDataURL(url, {
    width: size,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#0D2B45',
      light: '#FFFFFF',
    },
  });

  // 2. Créer le canvas
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // 3. Dessiner le QR code sur le canvas
  await new Promise<void>((resolve, reject) => {
    const qrImg = new Image();
    qrImg.onload = () => { ctx.drawImage(qrImg, 0, 0, size, size); resolve(); };
    qrImg.onerror = reject;
    qrImg.src = qrDataUrl;
  });

  // 4. Préparer le logo (SVG ou URL externe)
  const logoSrc = logoUrl || MARINEF_LOGO_PATH;
  const logoSize = Math.round(size * logoRatio);
  const logoX = Math.round((size - logoSize) / 2);
  const logoY = Math.round((size - logoSize) / 2);

  // 5. Dessiner un fond blanc arrondi derrière le logo pour le contraste
  const padding = Math.round(logoSize * 0.18);
  const bgSize = logoSize + padding * 2;
  const bgX = logoX - padding;
  const bgY = logoY - padding;
  const radius = Math.round(bgSize * 0.18);

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(0,0,0,0.12)';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(bgX + radius, bgY);
  ctx.lineTo(bgX + bgSize - radius, bgY);
  ctx.quadraticCurveTo(bgX + bgSize, bgY, bgX + bgSize, bgY + radius);
  ctx.lineTo(bgX + bgSize, bgY + bgSize - radius);
  ctx.quadraticCurveTo(bgX + bgSize, bgY + bgSize, bgX + bgSize - radius, bgY + bgSize);
  ctx.lineTo(bgX + radius, bgY + bgSize);
  ctx.quadraticCurveTo(bgX, bgY + bgSize, bgX, bgY + bgSize - radius);
  ctx.lineTo(bgX, bgY + radius);
  ctx.quadraticCurveTo(bgX, bgY, bgX + radius, bgY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 6. Charger et dessiner le logo SVG
  try {
    await new Promise<void>((resolve) => {
      const logoImg = new Image();
      logoImg.onload = () => {
        ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
        resolve();
      };
      logoImg.onerror = () => {
        // Fallback: si le logo ne charge pas, on dessine juste le texte "MF"
        ctx.fillStyle = '#0D2B45';
        ctx.font = `bold ${Math.round(logoSize * 0.45)}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('MF', size / 2, size / 2);
        resolve();
      };
      // Pour les SVG, on doit les charger via fetch et les convertir en blob URL
      // pour éviter les erreurs CORS / taint canvas
      if (logoSrc.endsWith('.svg') && !logoSrc.startsWith('data:')) {
        fetch(logoSrc)
          .then(r => r.blob())
          .then(blob => {
            const blobUrl = URL.createObjectURL(blob);
            logoImg.src = blobUrl;
            logoImg.onload = () => {
              ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
              URL.revokeObjectURL(blobUrl);
              resolve();
            };
          })
          .catch(() => {
            // Fallback silencieux
            resolve();
          });
      } else {
        logoImg.src = logoSrc;
      }
    });
  } catch {
    // Continuer sans logo si erreur
  }

  return canvas.toDataURL('image/png');
}

/**
 * Génère et télécharge le QR Code avec logo Marinef au format PNG haute définition.
 */
export async function downloadQrCodePng(
  url: string,
  filename = 'qr-code-marinef.png',
  cardId?: string,
  withLogo = true,
): Promise<boolean> {
  try {
    const dataUrl = withLogo
      ? await generateQrWithLogo(url, 600)
      : await QRCode.toDataURL(url, {
          width: 600,
          margin: 2,
          color: { dark: '#0D2B45', light: '#FFFFFF' },
        });

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (cardId) logQrEvent(cardId, 'download_png');
    return true;
  } catch (err) {
    console.error('Erreur lors du téléchargement du QR code PNG :', err);
    return false;
  }
}

/**
 * Partage le profil membre via l'API Web Share native si disponible,
 * sinon copie l'URL dans le presse-papier.
 */
export async function sharePublicProfile(data: {
  title?: string;
  text?: string;
  url: string;
  cardId?: string;
}): Promise<{ shared: boolean; copied: boolean }> {
  const shareData = {
    title: data.title || 'Carte Membre Officielle - Marine Foundation Africa',
    text: data.text || "Consultez ma carte membre d'identification officielle sur Marine Foundation Africa.",
    url: data.url,
  };

  if (data.cardId) logQrEvent(data.cardId, 'share');

  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share(shareData);
      return { shared: true, copied: false };
    } catch (e: any) {
      if (e?.name === 'AbortError') return { shared: false, copied: false };
    }
  }

  try {
    await navigator.clipboard.writeText(data.url);
    return { shared: false, copied: true };
  } catch {
    return { shared: false, copied: false };
  }
}
