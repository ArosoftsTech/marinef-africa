import { createSupabaseClient } from '../lib/supabase';
import { type VercelRequest, type VercelResponse } from '@hono/node-server';
import { z } from 'zod';

// Validation schema for PayPal order creation
const createPaypalOrderSchema = z.object({
  amount: z.number().positive('Le montant doit être positif').int('Le montant doit être un nombre entier'),
  currency: z.enum(['USD']).refined(val => val === 'USD'),
  project: z.string().optional(),
  donor_name: z.string().min(1, 'Le nom du donateur est requis'),
  donor_email: z.string().email('Email invalide').optional(),
  is_anonymous: z.boolean().default(false),
  message: z.string().optional(),
  payment_method: z.string().default('paypal'),
});

export default async (req: VercelRequest, res: VercelResponse) => {
  try {
    // Validation entrante
    const result = createPaypalOrderSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: result.error.format() });
      return;
    }

    const {
      amount,
      currency,
      project,
      donor_name,
      donor_email,
      is_anonymous,
      message,
      payment_method,
    } = result.data;

    // Initialisation Supabase
    const supabase = createSupabaseClient();

    // Vérifier ou créer le donateur
    let { data: donor, error: donorError } = await supabase
      .from('donors')
      .select('*')
      .eq('email', donor_email ?? null)
      .single();

    if (donorError && donorError.code !== 'PGRST116') {
      // Erreur autre que "pas de ligne trouvée"
      res.status(500).json({ error: 'Erreur lors de la récupération du donateur' });
      return;
    }

    // Créer ou récupérer le donateur
    if (!donor) {
      const { data: newDonor, error: insertError } = await supabase
        .from('donors')
        .insert({
          name: donor_name,
          email: donor_email ?? null,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (insertError) {
        res.status(500).json({ error: 'Erreur lors de la création du donateur' });
        return;
      }
      donor = newDonor;
    }

    // Insérer la donation en statut 'pending'
    const { data: donation, error: donateError } = await supabase
      .from('donations')
      .insert({
        donor_id: donor.id,
        amount,
        currency,
        project: project || null,
        payment_method: 'paypal',
        status: 'pending',
        is_anonymous,
        message,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (donateError) {
      res.status(500).json({ error: 'Erreur lors de l\'enregistrement du don' });
      return;
    }

    // Créer la commande PayPal Orders v2
    // Utilisation de l'environnement sandbox par défaut
    const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID || '';
    const PAYPAL_SECRET = process.env.PAYPAL_SECRET || '';
    const PAYPAL_MODE = process.env.PAYPAL_MODE || 'sandbox'; // 'sandbox' ou 'production'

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

    const orderRequestBody = {
      intent: 'CAPTURE',
      purchase_units: [
        {
          amount: {
            currency_code: currency,
            value: amount.toString(),
          },
          reference: donation.id,
          description: project ? `Don au projet ${project}` : 'Don à la Marine Foundation Africa',
        },
      ],
      application_context: {
        return_url: `${process.env.VITE_API_URL || 'http://localhost:5000'}/don/merci?paypal-donation=${donation.id}`,
        cancel_url: `${process.env.VITE_API_URL || 'http://localhost:5000'}/don/annule`,
      },
    };

    const accessToken = await getAccessToken();

    const orderResponse = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(orderRequestBody),
    });

    const orderData = await orderResponse.json();

    if (!orderResponse.ok) {
      // En cas d'erreur, marquer le don en échec
      await supabase
        .from('donations')
        .update({ status: 'failed' })
        .eq('id', donation.id);

      // Enregistrement de l'événement d'erreur
      await supabase.from('payment_events').insert({
        donation_id: donation.id,
        event_type: 'payment.init_failed',
        provider: 'paypal',
        event_id: orderData.id ?? null,
        payload: { message: orderData.message ?? 'Erreur inconnue' },
      });

      const errorMsg = orderData.message || 'Erreur lors de la création de l\'ordre PayPal';
      res.status(500).json({ error: errorMsg });
      return;
    }

    // Mettre à jour le don avec la référence PayPal
    await supabase
      .from('donations')
      .update({
        provider_ref: orderData.id,
        status: 'processing',
      })
      .eq('id', donation.id);

    // Répondre uniquement avec l'ID de commande et l'URL d'approbation
    res.status(200).json({
      order_id: orderData.id,
      approve_url: orderData.links?.find((link: any) => link.rel === 'approve')?.href || '',
      donation_id: donation.id,
    });

  } catch (err: any) {
    console.error('[create-paypal-order] Erreur:', err);
    res.status(500).json({ error: err.message || 'Erreur interne du serveur' });
  }
};