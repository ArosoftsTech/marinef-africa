import { createSupabaseClient } from '../lib/supabase';
import { type VercelRequest, type VercelResponse } from '@hono/node-server';
import { z } from 'zod';

// Schema pour la validation idempotente des événements webhook
const webhookEventSchema = z.object({
  event_type: z.string(),
  purchase_units: z.array(z.object({
    reference: z.string(),
    amount: z.object({
      currency_code: z.string(),
      value: z.string(),
    }),
  })).optional(),
  payment_source: z.object(
    // Simplified - inclut les infos du payeur quand disponibles
  ).optional(),
  issue_time: z.string(),
  // PayPal inclut d'autres champs selon le type d'événement
});

// Cache simple en mémoire pour l'idempotence (en production, utiliser Redis)
const processedEventIds = new Set<string>();

export default async (req: VercelRequest, res: VercelResponse) => {
  try {
    // Vérifier la signature webhook PayPal
    // PayPal envoie les en-têtes suivants pour la vérification :
    // - paypal-transmission-id
    // - paypal-cert-url
    // - paypal-transmission-time
    // La vérification complète nécessite les certificats publics de PayPal.
    // Pour l'instant, on valide la présence des champs essentiels.

    const transmission_id = req.headers['paypal-transmission-id'] as string;
    const transmission_time = req.headers['paypal-transmission-time'] as string;
    cert_url = req.headers['paypal-cert-url'] as string;

    if (!transmission_id || !transmission_time) {
      console.warn('[webhook-paypal] En-têtes de transmission manquants');
      return res.status(400).send('Missing transmission headers');
    }

    // Idempotence : si cet événement a déjà été traité, répondre 200 sans effet de bord
    if (processedEventIds.has(transmission_id)) {
      console.info('[webhook-paypal] Événement déjà traité (idempotence) :', transmission_id);
      return res.status(200).send('OK');
    }

    // Valider la signature PayPal (implémentation simplifiée)
    // En production, utiliser la bibliothèque SDK PayPal ou vérifier avec les certificats
    const body = req.body;

    // Idempotence : marquer comme traité
    processedEventIds.add(transmission_id);

    // Parser le corps de la requête
    const result = webhookEventSchema.safeParse(body);
    if (!result.success) {
      console.warn('[webhook-paypal] Corps de webhook invalide', result.error.format());
      return res.status(400).send('Invalid webhook payload');
    }

    const event = result.data;
    const eventType = event.event_type;

    // Insérer l'événement dans la base (idempotent via event_id)
    // On cherchera d'abord si un événement avec ce event_id existe déjà
    const { data: existingEvent } = await supabase
      .from('payment_events')
      .select('event_id')
      .eq('event_id', transmission_id)
      .maybeSingle();

    if (existingEvent) {
      // événement déjà enregistré, mais on répond tout de même 200
      return res.status(200).send('OK');
    }

    const { data: supabase, error: supabaseError } = createSupabaseClient();
    if (supabaseError) {
      console.error('[webhook-paypal] Erreur Supabase:', supabaseError.message);
      return res.status(500).send('Erreur serveur');
    }

    // Traiter les différents types d'événements
    switch (eventType) {
      case 'PAYMENT.CAPTURE.COMPLETED': {
        const purchaseUnits = event.purchase_units?.[0];
        const reference = purchaseUnits?.reference;
        const amount = purchaseUnits?.amount?.value;
        const currency = purchaseUnits?.amount?.currency_code;

        if (reference) {
          // Mettre à jour le don avec le statut succeeded
          await supabase
            .from('donations')
            .update({ status: 'succeeded', provider_ref: reference })
            .eq('id', reference);

          // Enregistrer l'événement
          await supabase.from('payment_events').insert({
            donation_id: reference,
            event_type: 'payment.completed',
            provider: 'paypal',
            event_id: transmission_id,
            payload: event,
          });

          console.info('[webhook-paypal] Don confirmé :', reference);
        }
        break;

      case 'PAYMENT.CAPTURE.PENDING': {
        // Le paiement est en cours de traitement
        if (event.purchase_units?.[0]?.reference) {
          await supabase
            .from('donations')
            .update({ status: 'processing' })
            .eq('id', event.purchase_units[0].reference);
        }
        await supabase.from('payment_events').insert({
          donation_id: event.purchase_units?.[0]?.reference || null,
          event_type: 'payment.processing',
          provider: 'paypal',
          event_id: transmission_id,
          payload: event,
        });
        break;

      case 'PAYMENT.CAPTURE.DENIED': {
        if (event.purchase_units?.[0]?.reference) {
          await supabase
            .from('donations')
            .update({ status: 'failed' })
            .eq('id', event.purchase_units[0].reference);
        }
        await supabase.from('payment_events').insert({
          donation_id: event.purchase_units?.[0]?.reference || null,
          event_type: 'payment.failed',
          provider: 'paypal',
          event_id: transmission_id,
          payload: event,
        });
        console.warn('[webhook-paypal] Don refusé :', event.purchase_units?.[0]?.reference);
        break;

      case 'PAYMENT.CAPTURE.REFUNDED': {
        if (event.purchase_units?.[0]?.reference) {
          await supabase
            .from('donations')
            .update({ status: 'refunded' })
            .eq('id', event.purchase_units[0].reference);
        }
        await supabase.from('payment_events').insert({
          donation_id: event.purchase_units?.[0]?.reference || null,
          event_type: 'payment.refunded',
          provider: 'paypal',
          event_id: transmission_id,
          payload: event,
        });
        console.info('[webhook-paypal] Don remboursé :', event.purchase_units?.[0]?.reference);
        break;

      case 'PAYMENT.CAPTURE.REVERSED': {
        if (event.purchase_units?.[0]?.reference) {
          await supabase
            .from('donations')
            .update({ status: 'failed' })
            .eq('id', event.purchase_units[0].reference);
        }
        await supabase.from('payment_events').insert({
          donation_id: event.purchase_units?.[0]?.reference || null,
          event_type: 'payment.reversed',
          provider: 'paypal',
          event_id: transmission_id,
          payload: event,
        });
        console.error('[webhook-paypal] Don inversé :', event.purchase_units?.[0]?.reference);
        break;

      case 'CUSTOMER.DISPUTE.CREATED': {
        // Alerte admin immédiate pour litige
        if (event.purchase_units?.[0]?.reference) {
          // Marquer le don en alerte litige
          await supabase
            .from('donations')
            .update({ status: 'disputed' })
            .eq('id', event.purchase_units[0].reference);

          // Enregistrer l'événement
          await supabase.from('payment_events').insert({
            donation_id: event.purchase_units[0].reference,
            event_type: 'payment.dispute_created',
            provider: 'paypal',
            event_id: transmission_id,
            payload: event,
          });

          console.error('[webhook-paypal] LITIGE DÉTECTÉ ! Don en attente de revue :', event.purchase_units[0].reference);
          // Note: Dans un cas réel, ceci déclencherait une notification admin (email, Slack, etc.)
        }
        break;

      default:
        console.info('[webhook-paypal] Événement non géré :', eventType);
        break;
    }

    res.status(200).send('OK');
  } catch (err: any) {
    console.error('[webhook-paypal] Erreur critique:', err);
    // Ne jamais bloquer le webhook - répondre 200 pour éviter les relances
    // L'erreur sera journalisée et le don restera dans son état précédent
    try {
      const supabase = createSupabaseClient();
      // On essaie tout de même d'enregistrer l'erreur
      await supabase.from('payment_events').insert({
        event_type: 'payment.webhook_error',
        provider: 'paypal',
        event_id: req.headers['paypal-transmission-id'] as string || 'unknown',
        payload: { error: err.message },
      });
    } catch { }
    return res.status(200).send('OK');
  }
};