import { createClient } from '@supabase/supabase-js';

// ⚠️ Ancienne clé service_role exposée — à régénérer impérativement.
// Voir l'audit AUDIT-SITE.md pour l'historique de l'exposition.

const SUPABASE_URL = 'https://eucsoooaannqhmizycqn.supabase.co';
// SERVICE_ROLE_KEY retirée — utilisez maintenant la variable d'environnement
// SUPABASE_SERVICE_ROLE_KEY définie dans api/.env de production.

const supabase = createClient(SUPABASE_URL, '', {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function main() {
  // Check donors table
  const { data: donors, error: donorsError } = await supabase.from('donors').select('*').limit(5);
  console.log('Donors table:', donorsError ? 'ERROR: ' + donorsError.message : `${donors?.length || 0} rows`);
  if (donors) console.log(donors);

  // Check donations table columns
  const { data: donations, error: donationsError } = await supabase.from('donations').select('*').limit(3);
  console.log('\nDonations table:', donationsError ? 'ERROR: ' + donationsError.message : `${donations?.length || 0} rows`);
  if (donations) console.log(Object.keys(donations[0] || {}));

  // Check donation_events table
  const { data: events, error: eventsError } = await supabase.from('donation_events').select('*').limit(3);
  console.log('\nDonation events table:', eventsError ? 'ERROR: ' + eventsError.message : `${events?.length || 0} rows`);
  if (events) console.log(Object.keys(events[0] || {}));

  // Check RLS policies
  const { data: policies, error: policiesError } = await supabase
    .from('pg_policies')
    .select('tablename, policyname, cmd, roles')
    .eq('schemaname', 'public')
    .in('tablename', ['donors', 'donations', 'donation_events'])
    .order('tablename');
  console.log('\nRLS Policies:');
  if (policiesError) {
    console.log('ERROR:', policiesError.message);
  } else if (policies) {
    policies.forEach(p => console.log(`  ${p.tablename}.${p.policyname}: ${p.cmd} (${p.roles})`));
  }
}

main();