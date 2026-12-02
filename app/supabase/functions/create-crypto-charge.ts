import { createSupabaseClient } from '../lib/supabase';
import { type VercelRequest, type VercelResponse } from '@hono/node-server';
import { z } from 'zod';
import { sha256 } from '@noble/hashes/sha256';
import { encodeBase64 } from '@noble/hcodes';

// Validation schema for crypto charge creation
const createCryptoChargeSchema = z.object({
  amount: z.number().positive('Le montant doit être positif').int('Le montant doit être un nombre entier'),
  currency: z.enum(['EUR', 'USD', 'XOF']).refined(val => ['EUR', 'USD', 'XOF'].includes(val)),
  project: z.string().optional(),
  donor_name: z.string().min(1, 'Le nom du donateur est requis'),
  donor_email: z.string().email('Email invalide').optional(),
  is_anonymous: z.boolean().default(false),
  message: z.string().optional(),
  provider: z.string().default('coinbasecommerce'),
});

export default async (req: VercelRequest, res: VercelResponse) => {
  try {
    // Validation entrante
    const result = createCryptoChargeSchema.safeParse(req.body);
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
      provider,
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
        payment_method: `crypto_${provider}`,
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

    // Créer la charge chez le fournisseur crypto
    // Utilisation de Coinbase Commerce par défaut
    const PORTAL_URL = `https://commerce.coinbase.com/checkout`;
    const API_BASE = 'https://api.coinbase.com';

    // Préparation des métadonnées
    const metadata = {
      donation_id: donation.id,
      donor_email: donor.email,
      provider: 'coinbasecommerce',
    };

    // Génération d'une référence unique pour l'idempotence
    const provider_ref = `donation_${donation.id}_${Date.now()}`;

    // Appel à l'API Coinbase Commerce (sandbox pour le test)
    const chargeResponse = await fetch(`${API_BASE}/charges`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'CB-API-KEY': process.env.COINBASE_COMMERCE_API_KEY || '',
      },
      body: JSON.stringify({
        name: 'Marine Foundation Africa - Don',
        description: project ? `Don au projet ${project}` : 'Don à la Marine Foundation Africa',
        local_currency: currency,
        price_amount: amount,
        price_currency: currency,
        redirect_url: `${process.env.VITE_API_URL || 'http://localhost:5000'}/don/merci`,
        cancel_url: `${process.env.VITE_API_URL || 'http://localhost:5000'}/don/annule`,
        metadata,
        // Timeout raisonnable : 24 heures
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      }),
    });

    const chargeData = await chargeResponse.json();

    if (!chargeResponse.ok) {
      // En cas d'erreur, marquer le don en échec
      await supabase
        .from('donations')
        .update({ status: 'failed', provider_ref: provider_ref })
        .eq('id', donation.id);

      res.status(500).json({ error: chargeData.message || 'Erreur lors de la création de la charge' });
      return;
    }

    // Mettre à jour le don avec l'URL de paiement et la référence
    await supabase
      .from('donations')
      .update({
        provider_ref,
        status: 'processing',
      })
      .eq('id', donation.id);

    // Répondre uniquement avec l'URL de paiement hébergée
    res.status(200).json({
      payment_url: chargeData.data?.url || chargeData.data?.hosted_url || chargeData.data?.redirect_url || '',
      provider: 'coinbasecommerce',
      donation_id: donation.id,
    });

  } catch (err: any) {
    logger.error('[create-crypto-charge] Erreur:', err);
    res.status(500).json({ error: err.message || 'Erreur interne du serveur' });
  }
};