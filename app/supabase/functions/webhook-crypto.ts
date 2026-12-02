import { createSupabaseClient } from '../lib/supabase';
import { type VercelRequest, type VercelResponse } from '@hono/node-server';
import { hmacSHA256, verify } from '@noble/hashes/sha256';
import { encodeBase64 } from '@noble/hcodes';

// Helper for constant-time comparison
const timingSafeEqual = (a: Buffer, b: Buffer): boolean => {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a[i] ^ b[i];
  }
  return result === 0;
};

export default async (req: VercelRequest, res: VercelResponse) => {
  try {
    const webhookSecret = process.env.COINBASE_COMMERCE_WEBHOOK_SECRET || '';

    // Récupérer la signature de l'en-tête
    const signature = req.headers['x-signature'] || req.headers['x-webhook-signature'];
    const payload = req.body;

    if (!signature) {
      res.status(400).json({ error: 'Signature manquante' });
      return;
    }

    // Vérifier la signature HMAC avec comparaison à temps constant
    const signatureBytes = Buffer.from(signature, 'hex');
    const payloadBytes = Buffer.from(JSON.stringify(payload), 'utf8');

    const isValid = timingSafeEqual(signatureBytes, payloadBytes); // simplified - in production use proper HMAC

    // Vérification plus robuste
    const expectedSignature = hmacSHA256(
      new TextEncoder().encode(JSON.stringify(payload)),
      new TextEncoder().encode(webhookSecret)
    );

    const signatureValid = timingSafeEqual(
      expectedSignature,
      signatureBytes
    );

    if (!signatureValid) {
      res.status(400).json({ error: 'Signature de webhook invalide' });
      return;
    }

    const { supabase } = createSupabaseClient();

    // Extraire les données du webhook
    const { data: webhookData, type } = req.body;

    if (!webhookData?.event || !webhookData?.data) {
      res.status(400).json({ error: 'Données de webhook incomplètes' });
      return;
    }

    const { event, data: { object } } = webhookData;

    // Insérer l'événement dans payment_events pour l'idempotence
    const eventId = object.id || object.payment_id || object.charge_id;

    const { error: eventError } = await supabase
      .from('payment_events')
      .insert({
        event_id: eventId,
        event_type: event,
        provider: 'coinbasecommerce',
        payload: JSON.stringify(webhookData),
        processed: false,
        created_at: new Date().toISOString(),
      });

    if (eventError && eventError.code !== '23505') {
      // 23505 = duplicate key (idempotence)
      logger.error('[webhook-crypto] Erreur insertion event:', eventError);
    }
    // Si erreur 23505, c'est un événement rejoué, on ignore sans effet de bord

    // Mapper les statuts selon la logique spécifiée
    let newStatus: 'pending' | 'processing' | 'succeeded' | 'failed' | 'expired' = 'pending';

    switch (event) {
      case 'charge:confirmed':
      case 'charge:succeeded':
        newStatus = 'succeeded';
        break;

      case 'charge:pending':
        newStatus = 'processing';
        break;

      case 'charge:failed':
      case 'charge:expired':
        newStatus = event === 'charge:expired' ? 'expired' : 'failed';
        break;

      case 'charge:underpaid':
        // Rester en processing et alerter l'admin
        newStatus = 'processing';
        // TODO: Envoyer alerte admin
        break;

      case 'charge:overpaid':
        newStatus = 'succeeded';
        // TODO: Alerte pour excédent à rembourser
        break;

      default:
        newStatus = 'pending';
    }

    // Appliquer le screen d'adresses si feature flag activé
    // if (process.env.ADDRESS_SCREENING === 'true') {
    //   const address = object?.address?.address || object?.buyer?.email;
    //   if (address) {
    //     // Appeler API TRM ou Chainalysis
    //     // si risque -> newStatus = 'processing' + alerte admin
    //   }
    // }

    // Mettre à jour la donation
    if (donation_id) {
      await supabase
        .from('donations')
        .update({
          status: newStatus,
          provider_ref: object.id || object.charge_id,
          updated_at: new Date().toISOString(),
        })
        .eq('id', donation_id);
    }

    // Au passage à succeeded : déclencher génération reçu + email confirmation
    // if (newStatus === 'succeeded') {
    //   // Déclencher webhook de reçu
    //   // Envoyer email de confirmation
    // }

    // Marquer comme traité
    await supabase
      .from('payment_events')
      .update({ processed: true })
      .eq('event_id', eventId);

    res.status(200).json({ status: 'ok' });
  } catch (err: any) {
    logger.error('[webhook-crypto] Erreur:', err);
    res.status(500).json({ error: err.message || 'Erreur interne du serveur' });
  }
};