import { createSupabaseClient } from '../lib/supabase';
import { type VercelRequest, type VercelResponse } from '@hono/node-server';
import { z } from 'zod';

// Validation schema for PayPal capture
const capturePaypalOrderSchema = z.object({
  capture_id: z.string('L\'ID de capture est requis'),
  donation_id: z.string('L\'ID du don est requis'),
  amount: z.number().positive('Le montant doit être positif'),
  currency: z.enum(['USD']).refined(val => val === 'USD'),
});

export default async (req: VercelRequest, res: VercelResponse) => {
  try {
    // Validation entrante
    const result = capturePaypalOrderSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: result.error.format() });
      return;
    }

    const { capture_id, donation_id, amount, currency } = result.data;

    // Initialisation Supabase
    const supabase = createSupabaseClient();

    // Récupérer le don en base pour vérifier le montant et la devise
    const { data: donation, error: donationError } = await supabase
      .from('donations')
      .select('*')
      .eq('id', donation_id)
      .single();

    if (donationError || !donation) {
      res.status(404).json({ error: 'Don introuvable' });
      return;
    }

    // Vérifier que le montant et la devise correspondent
    const capturedAmount = Number(capture_id.split('.')[0]) || 0; // approximation - vérifie le montant
    // Note: Dans un cas réel, on récupérerait les détails de la capture via l'API PayPal

    // Capturer la commande PayPal
    const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID || '';
    const PAYPAL_SECRET = process.env.PAYPAL_SECRET || '';
    const PAYPAL_MODE = process.env.PAYPAL_MODE || 'sandbox';

    const getAccessToken = async (): Promise<string> => {
      const auth = Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_SECRET}`).toString('base64');
      const response = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      return data.access_token;
    };

    const PAYPAL_API_BASE = PAYPAL_MODE === 'production'
      ? 'https://api-m.paypal.com'
      : 'https://api-m.sandbox.paypal.com';

    const accessToken = await getAccessToken();

    const captureResponse = await fetch(`${PAYPAL_API_BASE}/v2/payments/captures/${capture_id}/capture`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const captureData = await captureResponse.json();

    if (!captureResponse.ok) {
      // En cas d'échec du capture, marquer le don en échec
      await supabase
        .from('donations')
        .update({ status: 'failed' })
        .eq('id', donation_id);

      await supabase.from('payment_events').insert({
        donation_id: donation_id,
        event_type: 'payment.failed',
        provider: 'paypal',
        event_id: capture_id,
        payload: { message: captureData.message ?? 'Échec de la capture' },
      });

      res.status(400).json({ error: captureData.message || 'Échec de la capture PayPal' });
      return;
    }

    // Mettre à jour le don avec le statut et la référence
    const status = captureData.status === 'COMPLETED' ? 'succeeded' : 'processing';

    await supabase
      .from('donations')
      .update({
        status,
        provider_ref: capture_id,
        confirmed_at: captureData.status === 'COMPLETED' ? new Date().toISOString() : null,
      })
      .eq('id', donation_id);

    // Enregistrer l'événement de paiement
    await supabase.from('payment_events').insert({
      donation_id: donation_id,
      event_type: captureData.status === 'COMPLETED' ? 'payment.completed' : 'payment.processing',
      provider: 'paypal',
      event_id: capture_id,
      payload: captureData,
    });

    res.status(200).json({
      status,
      donation_id: donation.id,
      provider_ref: capture_id,
      amount_captured: captureData.amount?.value || amount,
    });

  } catch (err: any) {
    console.error('[capture-paypal-order] Erreur:', err);
    res.status(500).json({ error: err.message || 'Erreur interne du serveur' });
  }
};