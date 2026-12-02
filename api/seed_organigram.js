import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY/SUPABASE_ANON_KEY must be set in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const members = [
  {
    id: 'org-1',
    name: 'Koura Niele Ouattara',
    position: "Conseil d'Administration (Présidente)",
    phone: '0747559956',
    department: "Conseil d'Administration",
    level: 0,
    sort_order: 0,
  },
  {
    id: 'org-2',
    name: 'Haidara Lacine',
    position: 'Direction Executive (D/E)',
    phone: '0505733152',
    department: 'Direction Executive',
    level: 1,
    parent_id: 'org-1',
    sort_order: 0,
  },
  {
    id: 'org-3',
    name: 'Dosso Yaya',
    position: 'Coordination des Actions',
    phone: '0709172531',
    department: 'Coordination des Actions',
    level: 2,
    parent_id: 'org-2',
    sort_order: 0,
  },
  {
    id: 'org-4-1',
    name: 'Coulibaly Moussa',
    position: 'Département Gestion des Projets',
    phone: '0757815744',
    department: 'Gestion des Projets',
    level: 3,
    parent_id: 'org-3',
    sort_order: 0,
  },
  {
    id: 'org-4-2',
    name: 'Silue Tiangazion Lacine',
    position: 'Département Administration et Finance',
    phone: '0708087373',
    department: 'Administration et Finance',
    level: 3,
    parent_id: 'org-3',
    sort_order: 1,
  },
  {
    id: 'org-4-3',
    name: 'Mme Popo née Ouattara Anne Siwagnomete',
    position: 'Santé, Éducation et Actions Sociales',
    phone: '0777804550',
    department: 'Santé, Éducation et Actions Sociales',
    level: 3,
    parent_id: 'org-3',
    sort_order: 2,
  },
  {
    id: 'org-4-4',
    name: 'Jennifer Kakpo',
    position: 'Infrastructures, Industrie et Innovation',
    phone: '+33781273580',
    department: 'Infrastructures, Industrie et Innovation',
    level: 3,
    parent_id: 'org-3',
    sort_order: 3,
  },
  {
    id: 'org-4-5',
    name: 'M. Kouakou Eugene',
    position: 'Agriculture, Développement Rural et Changement Climatique',
    phone: '0777052445',
    department: 'Agriculture, Développement Rural',
    level: 3,
    parent_id: 'org-3',
    sort_order: 4,
  },
  {
    id: 'org-4-6',
    name: 'Me Djire Ousmane',
    position: 'Paix, Justice et Citoyenneté',
    phone: '0707578646',
    department: 'Paix, Justice et Citoyenneté',
    level: 3,
    parent_id: 'org-3',
    sort_order: 5,
  },
  {
    id: 'org-4-7',
    name: 'Koffi Paule Helene',
    position: 'Formation et Renforcement des Capacités',
    phone: '0767929211',
    department: 'Formation et Renforcement',
    level: 3,
    parent_id: 'org-3',
    sort_order: 6,
  },
  {
    id: 'org-4-8',
    name: 'Kouame N\'da Koffi Christophe',
    position: 'Communication et TIC',
    phone: '0747707925',
    department: 'Communication et TIC',
    level: 3,
    parent_id: 'org-3',
    sort_order: 7,
  },
  {
    id: 'org-5-1',
    name: 'Coulibaly Apalo Stephane',
    position: 'Directeur Projets, Financement et Partenariats',
    phone: '0777262234',
    department: 'Gestion des Projets',
    level: 4,
    parent_id: 'org-4-1',
    sort_order: 0,
  },
  {
    id: 'org-5-2',
    name: 'Olivier Diabou Bagnimo',
    position: 'Directeur Suivi-Évaluation des Projets',
    phone: '0707556856',
    department: 'Gestion des Projets',
    level: 4,
    parent_id: 'org-4-1',
    sort_order: 1,
  },
  {
    id: 'org-5-3',
    name: 'Traore Mamadou',
    position: 'Ressources Humaines',
    phone: '0709813640',
    department: 'Administration et Finance',
    level: 4,
    parent_id: 'org-4-2',
    sort_order: 0,
  },
  {
    id: 'org-5-4',
    name: 'Traore Drissa',
    position: 'Finances et Comptabilité',
    phone: '0757968386',
    department: 'Administration et Finance',
    level: 4,
    parent_id: 'org-4-2',
    sort_order: 1,
  },
];

async function seed() {
  console.log('Seeding organigram members...');
  
  // 1. Delete all existing records
  const { error: deleteError } = await supabase
    .from('organigram_members')
    .delete()
    .neq('id', 'non-existent-id'); // Delete everything
    
  if (deleteError) {
    console.error('Error clearing organigram_members table:', deleteError);
    process.exit(1);
  }
  console.log('Cleared existing organigram members.');

  // 2. Insert new records
  const { data, error: insertError } = await supabase
    .from('organigram_members')
    .insert(members)
    .select();

  if (insertError) {
    console.error('Error inserting organigram members:', insertError);
    process.exit(1);
  }

  console.log(`Successfully seeded ${data.length} organigram members in Supabase!`);
  process.exit(0);
}

seed();
