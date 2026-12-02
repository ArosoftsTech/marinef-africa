/**
 * Simulation Engine — Moteur de simulation des 5 axes d'impact
 * Extracté de useHomeState.ts pour réduire la taille du hook
 */

type Language = 'FR' | 'EN' | 'PT' | 'ES' | 'AR' | 'RU' | 'JP' | 'HE' | 'KO';

interface SimulationCallbacks {
  setIsSimulating: (v: boolean) => void;
  setSuccessMessage: (v: string | null) => void;
  setSimulationLogs: (update: string[] | ((prev: string[]) => string[])) => void;
}

/**
 * Lance la simulation pour un axe et un type d'action donnés.
 * Retourne une fonction de nettoyage (clearInterval).
 */
export function runSimulation(
  axeId: number,
  actionType: string,
  language: Language,
  { setIsSimulating, setSuccessMessage, setSimulationLogs }: SimulationCallbacks,
): () => void {
  setIsSimulating(true);
  setSuccessMessage(null);
  setSimulationLogs([]);

  const t = (fr: string, en: string, pt: string) =>
    language === 'EN' ? en : language === 'PT' ? pt : fr;

  let steps: string[] = [];

  if (axeId === 1) {
    steps =
      actionType === 'solar'
        ? [
            t(
              "🔄 [CONN] Établissement de la liaison hertzienne avec l'antenne Kennedy d'Abidjan...",
              '🔄 [CONN] Establishing hertzian link with Abidjan Kennedy antenna...',
              '🔄 [CONN] Estabelecendo enlace com a antena de Abidjan Kennedy...',
            ),
            t(
              '📡 [SENSORS] Vérification de l\'alimentation photovoltaïque du conteneur central...',
              '📡 [SENSORS] Verifying solar power feed of central container...',
              '📡 [SENSORS] Verificando gerador solar fotovoltaico central...',
            ),
            t(
              '⚡ [ACTION] Commutation automatique du relais de puissance inverseur de dôme...',
              '⚡ [ACTION] Switching dome power load relay...',
              '⚡ [ACTION] Ativando relé eletrônico do dôme principal...',
            ),
            t(
              "✅ [OK] Trousse solaire d'éclairage d'urgence connectée avec succès !",
              '✅ [OK] Emergency solar light kit successfully connected!',
              '✅ [OK] Kit solar de iluminação de emergência conectado!',
            ),
            t(
              '📊 [IMPACT] +1 Dôme autonome alimenté en électricité propre de secours.',
              '📊 [IMPACT] +1 Autonomous dome powered clean energy source.',
              '📊 [IMPACT] +1 Dôme autônomo iluminado com energia limpa.',
            ),
          ]
        : [
            t(
              "🔄 [CONN] Authentification des mandats de construction du dôme...",
              '🔄 [CONN] Authenticating Sea of Dreams construct mandate...',
              '🔄 [CONN] Autenticando mandato de construção do dôme...',
            ),
            t(
              '📐 [GPS] Positionnement géographique certifié sur le littoral...',
              '📐 [GPS] Anchoring geographical coordinate mapping...',
              '📐 [GPS] Ancorando coordenadas geográficas na praia...',
            ),
            t(
              "🏗️ [CONSTRUCT] Assemblage de la structure thermo-isolée...",
              '🏗️ [CONSTRUCT] Assembling structural thermal panels...',
              '🏗️ [CONSTRUCT] Montando painéis térmicos estruturais...',
            ),
            t(
              "✅ [OK] Nouveau dôme d'accueil inauguré avec clé de signature !",
              '✅ [OK] New community shelter dome inaugurated!',
              '✅ [OK] Novo dôme comunitário inaugurado com sucesso!',
            ),
            t(
              "📊 [IMPACT] Capacité opérationnelle accrue. +4 places d'abri actives.",
              '📊 [IMPACT] Increased local capacity. +4 active mother beds.',
              '📊 [IMPACT] Capacidade operacional expandida. +4 camas ativas.',
            ),
          ];
  } else if (axeId === 2) {
    steps =
      actionType === 'caravan'
        ? [
            t(
              "🔄 [CONN] Enregistrement de l'itinéraire de la caravane médicale...",
              '🔄 [CONN] Registering health route database...',
              '🔄 [CONN] Registando rota da caravana médica...',
            ),
            t(
              '🏥 [DISPATCH] Activation du camion clinique mobile motorisé HDA...',
              '🏥 [DISPATCH] Activating mobile medical unit truck...',
              '🏥 [DISPATCH] Ativando caminhão de clínica móvel HDA...',
            ),
            t(
              "📦 [MEDICINE] Chargement de doses d'immunisation infantile...",
              '📦 [MEDICINE] Loading pediatric immunity dosages...',
              '📦 [MEDICINE] Carregando vacinas imunológicas infantis...',
            ),
            t(
              '✅ [OK] Caravane médicale en mouvement et géolocalisée en direct !',
              '✅ [OK] HDA Caravan successfully dispatched & tracked live!',
              '✅ [OK] Caravana médica em movimento com rastreio ativo!',
            ),
            t(
              "📊 [IMPACT] Consultations d'urgences pédiatriques gratuites ouvertes.",
              '📊 [IMPACT] Pediatric urgent care session fully opened.',
              '📊 [IMPACT] Consultas gratuitas de urgência iniciadas.',
            ),
          ]
        : [
            t(
              '🔄 [CONN] Connexion au point de dépôt de la pharmacie centrale...',
              '🔄 [CONN] Resolving secure pharmacy inventory stream...',
              '🔄 [CONN] Ligando ao inventário farmacêutico central...',
            ),
            t(
              '🧪 [CHECK] Contrôle qualité du lot de vaccins et antibiotiques...',
              '🧪 [CHECK] Checking medical quality batch certifications...',
              '🧪 [CHECK] Controlando certificados de lotes médicos...',
            ),
            t(
              '📥 [FILL] Réassort complet de la malle médicale mobile...',
              '📥 [FILL] Restoring mobile emergency care cabinets...',
              '📥 [FILL] Abastecendo armários médicos das equipes...',
            ),
            t(
              '✅ [OK] Inventaire de la pharmacopée restauré à 100% !',
              '✅ [OK] Mobile pharmacopoeia fully stocked!',
              '✅ [OK] Vacinas e medicamentos restaurados a 100%!',
            ),
            t(
              '📊 [IMPACT] Prêt pour 500 nouvelles consultations gratuites.',
              '📊 [IMPACT] Ground team ready for 500 free consultations.',
              '📊 [IMPACT] Equipe de terra pronta para 500 novos exames.',
            ),
          ];
  } else if (axeId === 3) {
    steps =
      actionType === 'scholar'
        ? [
            t(
              "🔄 [CONN] Validation du registre de bourses d'excellence CFAE...",
              '🔄 [CONN] Validating CFAE academic registry database...',
              '🔄 [CONN] Validando registro das bolsas de estudo CFAE...',
            ),
            t(
              '🎓 [ACADEMIC] Sélection des dossiers de jeunes filles rurales...',
              '🎓 [ACADEMIC] Selecting outstanding girls from rural sectors...',
              '🎓 [ACADEMIC] Selecionando meninas de escolas rurais...',
            ),
            t(
              "💼 [DISTRIBUTE] Attribution de la malle d'appui numérique...",
              '💼 [DISTRIBUTE] Allocating school packs and laptop gear...',
              '💼 [DISTRIBUTE] Alocando kits escolares e laptops...',
            ),
            t(
              '✅ [OK] Financement annuel de bourses émis avec succès !',
              '✅ [OK] Educational scholarship funds securely assigned!',
              '✅ [OK] Bolsas de estudo e fundos transferidos!',
            ),
            t(
              '📊 [IMPACT] +1 Jeune boursière pleinement scolarisée et sécurisée.',
              '📊 [IMPACT] +1 Girl fully secured for the next school year.',
              '📊 [IMPACT] +1 Jovem garantida com segurança educacional total.',
            ),
          ]
        : [
            t(
              "🔄 [CONN] Initialisation du pôle d'enseignement OMI 'Sea Campus'...",
              '🔄 [CONN] Initializing Sea Campus blue economy stream...',
              '🔄 [CONN] Ativando servidores virtuais da Sea Campus...',
            ),
            t(
              '🧠 [LECTURE] Lancement du séminaire en biotechnologie côtière...',
              '🧠 [LECTURE] Launching live oceanography web keynotes...',
              '🧠 [LECTURE] Iniciando aula de biotecnologia marinha...',
            ),
            t(
              "💻 [STREAM] Diffusion du flux d'apprentissage vers les dômes...",
              '💻 [STREAM] Broadcasting scientific feed to rural relay hubs...',
              '💻 [STREAM] Transmitindo sinal HD para hub rurais...',
            ),
            t(
              '✅ [OK] Cours scientifique blue-economy complété en direct !',
              '✅ [OK] IMO coastal biotech masterclass fully active!',
              '✅ [OK] Seminário concluído com total sucesso!',
            ),
            t(
              '📊 [IMPACT] 45 Étudiantes encadrées par les scientifiques maritimes.',
              '📊 [IMPACT] 45 Scholars mentored by world ocean elite.',
              '📊 [IMPACT] 45 Alunos formados pela elite oceânica.',
            ),
          ];
  } else if (axeId === 4) {
    steps =
      actionType === 'microcredit'
        ? [
            t(
              '🔄 [CONN] Initialisation du grand livre de la Marine Bank of Development (MBD)...',
              '🔄 [CONN] Initializing Marine Bank of Development (MBD) ledger...',
              '🔄 [CONN] Inicializando registro da Marine Bank of Development (MBD)...',
            ),
            t(
              "📈 [RISK] Vérification automatisée d'éligibilité au microcrédit selon les statuts FEFA...",
              '📈 [RISK] Running automated microcredit eligibility check under FEFA guidelines...',
              '📈 [RISK] Analisando elegibilidade de microcrédito sob diretrizes da FEFA...',
            ),
            t(
              '🪙 [FUNDS] Déblocage de 500 EUR de fonds de microfinancement solidaire par jetons mobiles...',
              '🪙 [FUNDS] Disbursing 500 EUR solidary micro-financing mobile tokens...',
              '🪙 [FUNDS] Liberando 500 EUR de fundos de financiamento solidário por carteira móvel...',
            ),
            t(
              "✅ [OK] Fonds transférés avec succès sur le portefeuille éco-mobile de la coopérative !",
              '✅ [OK] Funds successfully dispatched to female cooperative phone wallets!',
              '✅ [OK] Recursos transferidos com sucesso para a cooperativa feminina!',
            ),
            t(
              "📊 [IMPACT] +1 Femme entrepreneure sécurisée avec un capital d'amorçage autonome.",
              '📊 [IMPACT] +1 Entrepreneur empowered with autonomous starting capital.',
              '📊 [IMPACT] +1 Empreendedora empoderada com capital inicial autônomo.',
            ),
          ]
        : [
            t(
              "🔄 [CONN] Connexion aux relais numériques d'apprentissage ruraux...",
              '🔄 [CONN] Connecting to rural educational relay points...',
              '🔄 [CONN] Conectando aos pontos de transmissão educacional rurais...',
            ),
            t(
              "📊 [AUDIT] Lancement de l'atelier de gouvernance comptable et d'autonomie financière...",
              '📊 [AUDIT] Launching financial literacy & bookkeeping software session...',
              '📊 [AUDIT] Iniciando ateliê de literacia financeira e gestão básica...',
            ),
            t(
              '💼 [COACH] Accompagnement de 20 leaders de coopératives sur leur prévisionnel...',
              '💼 [COACH] Assisting 20 active co-op leaders in business planning...',
              '💼 [COACH] Orientando 20 líderes de cooperativas locais sobre fluxo de caixa...',
            ),
            t(
              '✅ [OK] Session de mentorat entrepreneurial complétée avec succès !',
              '✅ [OK] Business mentoring round table completed successfully!',
              '✅ [OK] Sessão de mentoria concluída com total sucesso!',
            ),
            t(
              '📊 [IMPACT] Augmentation de l\'indice de viabilité économique locale.',
              '📊 [IMPACT] Increased local economic sustainability index.',
              '📊 [IMPACT] Índice de sustentabilidade económica regional incrementado.',
            ),
          ];
  } else {
    // axeId === 5 (ou fallback)
    steps =
      actionType === 'preserve'
        ? [
            t(
              "🔄 [CONN] Synchronisation du flux d'observation satellite de la lagune côtière...",
              '🔄 [CONN] Mapping coastal lagoon satellite observation feeds...',
              '🔄 [CONN] Atualizando feed de satélite das lagunas costeiras...',
            ),
            t(
              '🌿 [BIOTOP] Lancement du protocole de biosurveillance de la mangrove d\'Abidjan...',
              '🌿 [BIOTOP] Initiating smart monitoring of mangrove restoration zone...',
              '🌿 [BIOTOP] Iniciando monitoramento ecológico das zonas de manguezal...',
            ),
            t(
              '🌊 [ACTION] Re-fertilisation de la flore marine par bouturage indigène...',
              '🌊 [ACTION] Restoring native marine flora along Abidjan\'s coast...',
              '🌊 [ACTION] Plantando mudas de flora costeira nativa em Abidjan...',
            ),
            t(
              '✅ [OK] Sanctuaire lagunaire déclaré sanctuarisé et enregistré !',
              '✅ [OK] Local lagoon biological sanctuary registered online!',
              '✅ [OK] Santuário biológico lagunar ativado e monitorado!',
            ),
            t(
              '📊 [IMPACT] Équilibre écologique rétabli. +1.5 Tonne de séquestration carbone active.',
              '📊 [IMPACT] Restored ecological balance. +1.5 Tons of active carbon capture.',
              '📊 [IMPACT] Balanço ecológico restaurado. +1.5 Toneladas de captura de carbono.',
            ),
          ]
        : [
            t(
              '🔄 [CONN] Interfaçage avec les micro-onduleurs du réseau local...',
              '🔄 [CONN] Registering grid telemetry with central energy hub...',
              '🔄 [CONN] Registando telemetria elétrica com a central...',
            ),
            t(
              '⚡ [SENSORS] Contrôle des réserves de stockage de la pompe solaire rurale...',
              '⚡ [SENSORS] Checking battery reserves of solar water pump...',
              '⚡ [SENSORS] Verificando baterias no compressor solar de água...',
            ),
            t(
              '☀️ [ACTION] Déploiement de panneaux solaires pour le dispensaire des pêcheurs...',
              '☀️ [ACTION] Dispatching solar panels to remote fishing clinics...',
              '☀️ [ACTION] Instalando placas solares na vila de pescadores...',
            ),
            t(
              "✅ [OK] Micro-grid solaire opérationnel et délivrant l'énergie !",
              '✅ [OK] Clean energy grid power fully active and delivering!',
              '✅ [OK] Micro-rede solar ativada e distribuindo carga elétrica!',
            ),
            t(
              '📊 [IMPACT] +200 familles de pêcheurs alimentées en électricité d\'usage direct.',
              '📊 [IMPACT] +200 fishers supplied daily with clean refrigeration power.',
              '📊 [IMPACT] +200 pescadores beneficiados com energia sustentável fria.',
            ),
          ];
  }

  let idx = 0;
  const interval = setInterval(() => {
    if (idx < steps.length) {
      setSimulationLogs((prev) => [...prev, steps[idx]]);
      idx++;
    } else {
      clearInterval(interval);
      setIsSimulating(false);
      const successMsg =
        language === 'EN'
          ? 'Simulation Complete! Core system reports success.'
          : language === 'PT'
            ? 'Simulação Concluída! Sucesso absoluto do sistema.'
            : 'Simulation Terminée ! Succès absolu enregistré.';
      setSuccessMessage(successMsg);
    }
  }, 450);

  return () => clearInterval(interval);
}
