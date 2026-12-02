import fs from 'fs';

// ─── Africa Countries (54) — extracted from src/data/africaCountries.ts ───
const africaCountries = [
  {id:"senegal",name:"Sénégal",marinefName:"Marinef Sénégal",website:"https://senegal.marinefoundation.org",hq:"Dakar, Plateau - Avenue Léopold Sédar Senghor",creationDate:"14 Mars 2024",president:"Dre. Fatoumata Ndiaye",region:"Afrique de l'Ouest",x:12,y:38,contactEmail:"senegal@marinefoundation.org"},
  {id:"cote-divoire",name:"Côte d'Ivoire",marinefName:"Marinef Côte d'Ivoire",website:"https://cotedivoire.marinefoundation.org",hq:"Abidjan, Cocody Mermoz - Face Ambassade",creationDate:"08 Janvier 2024",president:"Mme Koura Niele Ouattara",region:"Afrique de l'Ouest",x:23,y:50,contactEmail:"abidjan.hub@marinefoundation.org"},
  {id:"maroc",name:"Maroc",marinefName:"Marinef Maroc",website:"https://maroc.marinefoundation.org",hq:"Casablanca, Anfa - Boulevard de la Corniche",creationDate:"22 Juin 2024",president:"M. Yassine El Mansouri",region:"Afrique du Nord",x:22,y:15,contactEmail:"maroc@marinefoundation.org"},
  {id:"algerie",name:"Algérie",marinefName:"Marinef Algérie",website:"https://algerie.marinefoundation.org",hq:"Alger, Hydra - Chemin de l'Eurasie",creationDate:"10 Septembre 2024",president:"Mme Amina Benouari",region:"Afrique du Nord",x:34,y:18,contactEmail:"algerie@marinefoundation.org"},
  {id:"tunisie",name:"Tunisie",marinefName:"Marinef Tunisie",website:"https://tunisie.marinefoundation.org",hq:"Tunis, Les Berges du Lac II",creationDate:"15 Novembre 2024",president:"M. Sélim Karoui",region:"Afrique du Nord",x:42,y:12,contactEmail:"tunisie@marinefoundation.org"},
  {id:"egypte",name:"Égypte",marinefName:"Marinef Égypte",website:"https://egypte.marinefoundation.org",hq:"Le Caire, Zamalek - Gabalaya Street",creationDate:"05 Février 2025",president:"Dr. Tarek Abdel Aziz",region:"Afrique du Nord",x:62,y:18,contactEmail:"egypt@marinefoundation.org"},
  {id:"libye",name:"Libye",marinefName:"Marinef Libye",website:"https://libye.marinefoundation.org",hq:"Tripoli, Quartier de l'Andalous",creationDate:"30 Avril 2025",president:"M. Omar Al-Mokhtar",region:"Afrique du Nord",x:50,y:19,contactEmail:"libya@marinefoundation.org"},
  {id:"mauritanie",name:"Mauritanie",marinefName:"Marinef Mauritanie",website:"https://mauritanie.marinefoundation.org",hq:"Nouakchott, Tevragh Zeina",creationDate:"12 Mai 2024",president:"M. Mohamed Ould Kane",region:"Afrique de l'Ouest",x:18,y:31,contactEmail:"mauritania@marinefoundation.org"},
  {id:"mali",name:"Mali",marinefName:"Marinef Mali",website:"https://mali.marinefoundation.org",hq:"Bamako, Badalabougou - Rue du Fleuve",creationDate:"17 Août 2024",president:"Mme Fatoumata Keïta",region:"Afrique de l'Ouest",x:25,y:34,contactEmail:"mali@marinefoundation.org"},
  {id:"niger",name:"Niger",marinefName:"Marinef Niger",website:"https://niger.marinefoundation.org",hq:"Niamey, Plateau - Avenue des Ministères",creationDate:"09 Décembre 2024",president:"M. Ibrahim Djibo",region:"Afrique de l'Ouest",x:35,y:37,contactEmail:"niger@marinefoundation.org"},
  {id:"tchad",name:"Tchad",marinefName:"Marinef Tchad",website:"https://tchad.marinefoundation.org",hq:"N'Djaména, Quartier Sabangali",creationDate:"20 Janvier 2025",president:"Dr. Mahamat Saleh",region:"Afrique Centrale",x:47,y:39,contactEmail:"tchad@marinefoundation.org"},
  {id:"soudan",name:"Soudan",marinefName:"Marinef Soudan",website:"https://soudan.marinefoundation.org",hq:"Khartoum, Amarat District",creationDate:"11 Février 2025",president:"Mme Zeinab Al-Bashir",region:"Afrique de l'Est",x:60,y:36,contactEmail:"sudan@marinefoundation.org"},
  {id:"erythree",name:"Érythrée",marinefName:"Marinef Érythrée",website:"https://erythree.marinefoundation.org",hq:"Asmara, Liberation Avenue",creationDate:"04 Juin 2025",president:"M. Isaias Tekle",region:"Afrique de l'Est",x:69,y:35,contactEmail:"eritrea@marinefoundation.org"},
  {id:"djibouti",name:"Djibouti",marinefName:"Marinef Djibouti",website:"https://djibouti.marinefoundation.org",hq:"Djibouti, Zone Portuaire Sud",creationDate:"18 Juillet 2024",president:"Mme Kadra Ahmed",region:"Afrique de l'Est",x:75,y:40,contactEmail:"djibouti@marinefoundation.org"},
  {id:"ethiopie",name:"Éthiopie",marinefName:"Marinef Éthiopie",website:"https://ethiopie.marinefoundation.org",hq:"Addis-Abeba, Bole Road - Star Building",creationDate:"19 Mars 2024",president:"Dre. Helen Selassie",region:"Afrique de l'Est",x:69,y:44,contactEmail:"ethiopia@marinefoundation.org"},
  {id:"somalie",name:"Somalie",marinefName:"Marinef Somalie",website:"https://somalie.marinefoundation.org",hq:"Mogadiscio, Km 4 - Airport Road",creationDate:"28 Octobre 2024",president:"M. Abdi Farah",region:"Afrique de l'Est",x:78,y:49,contactEmail:"somalia@marinefoundation.org"},
  {id:"kenya",name:"Kenya",marinefName:"Marinef Kenya",website:"https://kenya.marinefoundation.org",hq:"Nairobi, Kilimani - Lenana Road",creationDate:"11 Juin 2024",president:"Mme Grace Mwangi",region:"Afrique de l'Est",x:68,y:53,contactEmail:"kenya@marinefoundation.org"},
  {id:"ouganda",name:"Ouganda",marinefName:"Marinef Ouganda",website:"https://ouganda.marinefoundation.org",hq:"Kampala, Kololo Hill - Wampewo Avenue",creationDate:"03 Février 2025",president:"M. Arthur Ssekandi",region:"Afrique de l'Est",x:63,y:53,contactEmail:"uganda@marinefoundation.org"},
  {id:"rdc",name:"RDC",marinefName:"Marinef RDC-Congo",website:"https://rdc.marinefoundation.org",hq:"Kinshasa, Gombe - Boulevard du 30 Juin",creationDate:"24 Mai 2024",president:"M. Jean-Paul M'Beki",region:"Afrique Centrale",x:52,y:60,contactEmail:"rdc@marinefoundation.org"},
  {id:"congo-brazzaville",name:"Congo-Brazza",marinefName:"Marinef Congo-Brazzaville",website:"https://congo.marinefoundation.org",hq:"Brazzaville, Centre-ville - Face Port Beach",creationDate:"15 Octobre 2024",president:"Mme Clotilde Gouamba",region:"Afrique Centrale",x:47,y:59,contactEmail:"congo@marinefoundation.org"},
  {id:"gabon",name:"Gabon",marinefName:"Marinef Gabon",website:"https://gabon.marinefoundation.org",hq:"Libreville, Sablière - Face Estuaire",creationDate:"20 Avril 2024",president:"Dr. Marc Ondimba",region:"Afrique Centrale",x:44,y:57,contactEmail:"gabon@marinefoundation.org"},
  {id:"rca",name:"République centrafricaine",marinefName:"Marinef Centrafrique",website:"https://rca.marinefoundation.org",hq:"Bangui, Avenue des Martyrs",creationDate:"12 Avril 2025",president:"M. Faustin Touadera Jr.",region:"Afrique Centrale",x:52,y:48,contactEmail:"rca@marinefoundation.org"},
  {id:"cameroun",name:"Cameroun",marinefName:"Marinef Cameroun",website:"https://cameroun.marinefoundation.org",hq:"Douala, Bonanjo - Rue des Banques",creationDate:"30 Juin 2024",president:"Mme Chantal Abega",region:"Afrique Centrale",x:42,y:49,contactEmail:"cameroon@marinefoundation.org"},
  {id:"nigeria",name:"Nigeria",marinefName:"Marinef Nigeria",website:"https://nigeria.marinefoundation.org",hq:"Lagos, Ikoyi - Alfred Rewane Road",creationDate:"15 Avril 2024",president:"M. Chidi Okechukwu",region:"Afrique de l'Ouest",x:35,y:47,contactEmail:"nigeria@marinefoundation.org"},
  {id:"benin",name:"Bénin",marinefName:"Marinef Bénin",website:"https://benin.marinefoundation.org",hq:"Cotonou, Quartier Haie Vive",creationDate:"05 Juillet 2024",president:"Mme Huguette Soglo",region:"Afrique de l'Ouest",x:32,y:49,contactEmail:"benin@marinefoundation.org"},
  {id:"togo",name:"Togo",marinefName:"Marinef Togo",website:"https://togo.marinefoundation.org",hq:"Lomé, Quartier Administratif",creationDate:"12 Août 2024",president:"M. Komlan Adama",region:"Afrique de l'Ouest",x:30,y:49,contactEmail:"togo@marinefoundation.org"},
  {id:"ghana",name:"Ghana",marinefName:"Marinef Ghana",website:"https://ghana.marinefoundation.org",hq:"Accra, Airport Residential Area",creationDate:"18 Février 2024",president:"M. Kwame Nkrumah Jnr",region:"Afrique de l'Ouest",x:28,y:50,contactEmail:"ghana@marinefoundation.org"},
  {id:"burkina-faso",name:"Burkina Faso",marinefName:"Marinef Burkina Faso",website:"https://burkina.marinefoundation.org",hq:"Ouagadougou, Ouaga 2000",creationDate:"27 Août 2024",president:"Mme Assita Sawadogo",region:"Afrique de l'Ouest",x:27,y:43,contactEmail:"burkina@marinefoundation.org"},
  {id:"liberia",name:"Liberia",marinefName:"Marinef Liberia",website:"https://liberia.marinefoundation.org",hq:"Monrovia, Sinkor - Tubman Boulevard",creationDate:"22 Décembre 2024",president:"M. Jefferson Sherman",region:"Afrique de l'Ouest",x:18,y:51,contactEmail:"liberia@marinefoundation.org"},
  {id:"sierra-leone",name:"Sierra Leone",marinefName:"Marinef Sierra Leone",website:"https://sierraleone.marinefoundation.org",hq:"Freetown, Lumley Beach Road",creationDate:"14 Janvier 2025",president:"Mme Haja Kamara",region:"Afrique de l'Ouest",x:15,y:48,contactEmail:"sierraleone@marinefoundation.org"},
  {id:"guinee",name:"Guinée",marinefName:"Marinef Guinée",website:"https://guinee.marinefoundation.org",hq:"Conakry, Kaloum - Boulevard Diallo Telli",creationDate:"07 Mai 2024",president:"M. Aly Diallo",region:"Afrique de l'Ouest",x:17,y:44,contactEmail:"guinee@marinefoundation.org"},
  {id:"guinee-bissau",name:"Guinée-Bissau",marinefName:"Marinef Guinée-Bissau",website:"https://guineebissau.marinefoundation.org",hq:"Bissau, Place des Héros Nationaux",creationDate:"11 Septembre 2024",president:"M. João Bernardo Costa",region:"Afrique de l'Ouest",x:12,y:42,contactEmail:"guineebissau@marinefoundation.org"},
  {id:"gambie",name:"Gambie",marinefName:"Marinef Gambie",website:"https://gambie.marinefoundation.org",hq:"Banjul, Marina Parade",creationDate:"19 Novembre 2024",president:"Mme Isatou Barrow",region:"Afrique de l'Ouest",x:10,y:39,contactEmail:"gambia@marinefoundation.org"},
  {id:"cap-vert",name:"Cap-Vert",marinefName:"Marinef Cap-Vert",website:"https://capvert.marinefoundation.org",hq:"Praia, Achada de Santo António",creationDate:"02 Février 2024",president:"Mme Vera Duarte Santos",region:"Afrique de l'Ouest",x:4,y:33,contactEmail:"capeverde@marinefoundation.org"},
  {id:"guinee-equatoriale",name:"Guinée équatoriale",marinefName:"Marinef Guinée Équatoriale",website:"https://guineeequatoriale.marinefoundation.org",hq:"Malabo, Caracolas Marina",creationDate:"05 Décembre 2024",president:"M. Teodoro Obiang Jnr",region:"Afrique Centrale",x:42,y:54,contactEmail:"guineeq@marinefoundation.org"},
  {id:"sao-tome",name:"Sao Tomé-et-Principe",marinefName:"Marinef Sao Tomé",website:"https://saotome.marinefoundation.org",hq:"Sao Tomé, Avenida 12 de Julho",creationDate:"19 Mars 2025",president:"Mme Maria Do Carmo",region:"Afrique Centrale",x:38,y:57,contactEmail:"saotome@marinefoundation.org"},
  {id:"rwanda",name:"Rwanda",marinefName:"Marinef Rwanda",website:"https://rwanda.marinefoundation.org",hq:"Kigali, Nyarugenge - KN 3 Rd",creationDate:"30 Mai 2024",president:"Mme Solange Karera",region:"Afrique de l'Est",x:62,y:58,contactEmail:"rwanda@marinefoundation.org"},
  {id:"burundi",name:"Burundi",marinefName:"Marinef Burundi",website:"https://burundi.marinefoundation.org",hq:"Bujumbura, Rohero I - Chaussée du Peuple Murundi",creationDate:"14 Octobre 2024",president:"M. Aloys Ndayishimiye",region:"Afrique de l'Est",x:61,y:60,contactEmail:"burundi@marinefoundation.org"},
  {id:"tanzanie",name:"Tanzanie",marinefName:"Marinef Tanzanie",website:"https://tanzanie.marinefoundation.org",hq:"Dar es Salaam, Oysterbay - Haile Selassie Rd",creationDate:"18 Décembre 2024",president:"Dr. Joseph Pombe",region:"Afrique de l'Est",x:67,y:63,contactEmail:"tanzania@marinefoundation.org"},
  {id:"angola",name:"Angola",marinefName:"Marinef Angola",website:"https://angola.marinefoundation.org",hq:"Luanda, Talatona - Via S10",creationDate:"05 Juillet 2024",president:"Mme Helena Neto",region:"Afrique Centrale",x:48,y:70,contactEmail:"angola@marinefoundation.org"},
  {id:"zambie",name:"Zambie",marinefName:"Marinef Zambie",website:"https://zambie.marinefoundation.org",hq:"Lusaka, Rhodes Park - Great East Rd",creationDate:"27 Février 2025",president:"M. Mwansa Kapwepwe",region:"Afrique Australe",x:58,y:73,contactEmail:"zambia@marinefoundation.org"},
  {id:"malawi",name:"Malawi",marinefName:"Marinef Malawi",website:"https://malawi.marinefoundation.org",hq:"Lilongwe, Area 10, Presidential Way",creationDate:"09 Mai 2025",president:"Mme Joyce Banda Jnr",region:"Afrique Australe",x:64,y:72,contactEmail:"malawi@marinefoundation.org"},
  {id:"mozambique",name:"Mozambique",marinefName:"Marinef Mozambique",website:"https://mozambique.marinefoundation.org",hq:"Maputo, Avenida Julius Nyerere",creationDate:"14 Août 2024",president:"M. Armando Guebuza",region:"Afrique Australe",x:65,y:79,contactEmail:"mozambique@marinefoundation.org"},
  {id:"zimbabwe",name:"Zimbabwe",marinefName:"Marinef Zimbabwe",website:"https://zimbabwe.marinefoundation.org",hq:"Harare, Borrowdale - Sam Nujoma St",creationDate:"03 Septembre 2024",president:"Mee. Tsitsi Masiyiwa",region:"Afrique Australe",x:59,y:78,contactEmail:"zimbabwe@marinefoundation.org"},
  {id:"botswana",name:"Botswana",marinefName:"Marinef Botswana",website:"https://botswana.marinefoundation.org",hq:"Gaborone, Phakalane - CBD",creationDate:"01 Décembre 2024",president:"M. Tshekedi Khama",region:"Afrique Australe",x:53,y:82,contactEmail:"botswana@marinefoundation.org"},
  {id:"namibie",name:"Namibie",marinefName:"Marinef Namibie",website:"https://namibie.marinefoundation.org",hq:"Windhoek, Klein Windhoek",creationDate:"10 Octobre 2024",president:"Mme Monica Geingos",region:"Afrique Australe",x:47,y:81,contactEmail:"namibia@marinefoundation.org"},
  {id:"afrique-du-sud",name:"Afrique du Sud",marinefName:"Marinef Afrique du Sud",website:"https://southafrica.marinefoundation.org",hq:"Le Cap, Waterfront - Victoria Wharf",creationDate:"15 Janvier 2024",president:"M. Sibusiso Mandela",region:"Afrique Australe",x:51,y:90,contactEmail:"southafrica@marinefoundation.org"},
  {id:"lesotho",name:"Lesotho",marinefName:"Marinef Lesotho",website:"https://lesotho.marinefoundation.org",hq:"Maseru, Kingsway Road",creationDate:"13 Avril 2025",president:"Mme Lerato Masisi",region:"Afrique Australe",x:56,y:91,contactEmail:"lesotho@marinefoundation.org"},
  {id:"eswatini",name:"Eswatini",marinefName:"Marinef Eswatini",website:"https://eswatini.marinefoundation.org",hq:"Mbabane, Allister Miller Street",creationDate:"05 Janvier 2025",president:"M. Thabo Dlamini",region:"Afrique Australe",x:60,y:87,contactEmail:"eswatini@marinefoundation.org"},
  {id:"madagascar",name:"Madagascar",marinefName:"Marinef Madagascar",website:"https://madagascar.marinefoundation.org",hq:"Antananarivo, Ankorondrano - Ivandry",creationDate:"12 Juillet 2024",president:"Mme Lalao Ravalomanana",region:"Afrique Australe",x:74,y:81,contactEmail:"madagascar@marinefoundation.org"},
  {id:"maurice",name:"Maurice",marinefName:"Marinef Maurice",website:"https://maurice.marinefoundation.org",hq:"Port-Louis, Ébène Cybercity",creationDate:"28 Octobre 2024",president:"M. Jean-Claude de l'Estrac",region:"Afrique Australe",x:83,y:81,contactEmail:"mauritius@marinefoundation.org"},
  {id:"seychelles",name:"Seychelles",marinefName:"Marinef Seychelles",website:"https://seychelles.marinefoundation.org",hq:"Victoria, Mahe - Albert Street",creationDate:"19 Février 2025",president:"Mme Marie-Pierre Lloyd",region:"Afrique de l'Est",x:82,y:63,contactEmail:"seychelles@marinefoundation.org"},
  {id:"comores",name:"Comores",marinefName:"Marinef Comores",website:"https://comores.marinefoundation.org",hq:"Moroni, Boulevard de la Corniche",creationDate:"14 Mai 2025",president:"M. Salim Said",region:"Afrique de l'Est",x:70,y:74,contactEmail:"comores@marinefoundation.org"},
  {id:"soudan-du-sud",name:"Soudan du Sud",marinefName:"Marinef Soudan du Sud",website:"https://soudandusud.marinefoundation.org",hq:"Juba, Hai Malakal District",creationDate:"08 Août 2024",president:"M. John Garang Jnr",region:"Afrique de l'Est",x:62,y:45,contactEmail:"southsudan@marinefoundation.org"},
];

const projects = [
  {id:"fefa",name:"FEFA",title:"Femmes Entrepreneures Francophones d'Afrique",sponsor:"OIF – \"La Francophonie avec Elles\"",budget:"450 000 EUR",duration:"36 mois",beneficiaries:"1 000 femmes",location:"Côte d'Ivoire (Abidjan, Bouaké, Yamoussoukro)",generalOverview:"Le projet FEFA vise à stimuler l'autonomie économique des femmes entrepreneures dans l'espace francophone africain. Grâce à des formations rigoureuses, un accompagnement sur mesure et des facilités d'accès au microcrédit en collaboration avec la Marine Bank of Development (MBD), ce projet transforme des initiatives locales en micro-entreprises pérennes et résilientes.",components:["Formation intensive en gestion financière et marketing digital","Accès facilité aux microcrédits via la Marine Bank of Development (MBD)","Mentorat individuel par des expertes et chefs d'entreprises chevronnés","Mise en réseau de coopératives de femmes francophones d'Afrique de l'Ouest"],progress:72,image:"https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800",category:"Entreprenariat",gallery:["https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=600","https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=600","https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=600"],gantt:[{id:"1",task:"Diagnostic & Sélection",phase:"Préparation",start:0,duration:4,progress:100},{id:"2",task:"Formations Collectives",phase:"Exécution",start:3,duration:12,progress:95},{id:"3",task:"Octroi des Microcrédits MBD",phase:"Exécution",start:9,duration:18,progress:80},{id:"4",task:"Suivi et Mentorat",phase:"Mentorat",start:6,duration:24,progress:60},{id:"5",task:"Évaluation d'Impact final",phase:"Clôture",start:30,duration:6,progress:10}],financials:[{name:"Microcrédits distribués",value:200000,color:"#C9A84C"},{name:"Formations & Logistique",value:130000,color:"#0D2B45"},{name:"Mentorat & Suivi de terrain",value:70000,color:"#1A4A6B"},{name:"Audit & Administration",value:50000,color:"#E8D5A3"}]},
  {id:"cfae",name:"CFAE",title:"Chaque Fille à l'École",sponsor:"Banque Mondiale / UNICEF / AFD",budget:"850 000 EUR",duration:"48 mois",beneficiaries:"2 000 jeunes filles",location:"6 villes importantes de l'intérieur de la Côte d'Ivoire",generalOverview:"L'initiative 'Chaque Fille à l'École' lutte contre la déscolarisation des jeunes filles en milieu rural et périurbain. Le programme propose d'enlever les barrières matérielles et financières qui bloquent leur éducation en octroyant des bourses scolaires directes, des kits d'hygiène, un appui économique ciblé à leurs familles, et en menant de vastes actions de sensibilisation communautaire.",components:["Financement de bourses d'études d'excellence de la 6ème à la Terminale","Fourniture de kits scolaires, manuels officiels et bicyclettes de transport","Subventions directes d'appui aux familles vulnérables","Sensibilisation communautaire contre les mariages précoces"],progress:85,image:"https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=800",category:"Éducation",gallery:["https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=600","https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&q=80&w=600","https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=600"],gantt:[{id:"1",task:"Cartographie des bénéficiaires",phase:"Prep",start:0,duration:6,progress:100},{id:"2",task:"Distribution Bourses & Fournitures",phase:"Phase Active",start:4,duration:36,progress:92},{id:"3",task:"Sensibilisation & Mobilisation",phase:"Phase Active",start:6,duration:36,progress:85},{id:"4",task:"Soutien tutorat et devoirs",phase:"Académie",start:9,duration:30,progress:78},{id:"5",task:"Rapports d'études annuels",phase:"Reporting",start:12,duration:36,progress:75}],financials:[{name:"Bourses directes étudiantes",value:450000,color:"#C9A84C"},{name:"Kits & Matériel de transport",value:220000,color:"#0D2B45"},{name:"Sensibilisation aux familles",value:110000,color:"#1A4A6B"},{name:"Frais de suivi institutionnels",value:70000,color:"#E8D5A3"}]},
  {id:"fct",name:"FCT",title:"Femmes, Coopératives et Terre",sponsor:"Banque Mondiale – IDA",budget:"1 200 000 EUR",duration:"48 mois",beneficiaries:"5 000 femmes / 50 coopératives",location:"Côte d'Ivoire – Portée nationale",generalOverview:"Ce programme historique aide les femmes rurales à acquérir leur souveraineté économique en renforçant légalement leur droit d'accès à la terre et en structurant leurs groupements en coopératives solides de production agricole, notamment dans les filières maraîchère, de transformation du manioc et de la noix de cajou.",components:["Structuration juridique et gouvernance de 50 coopératives agricoles","Formations techniques sur l'agriculture durable et agro-écologie de pointe","Accompagnement juridique pour la sécurisation de l'accès foncier rural","Équipements de mécanisation légère et de transformation locale"],progress:45,image:"https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=800",category:"Environnement & Foncier",gallery:["https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&q=80&w=600","https://images.unsplash.com/photo-1605001011156-cbf0b0f67a51?auto=format&fit=crop&q=80&w=600","https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=600"],gantt:[{id:"1",task:"Structuration administrative",phase:"Initialisation",start:0,duration:8,progress:100},{id:"2",task:"Négociation & Sécurisation Foncier",phase:"Juridique",start:6,duration:24,progress:65},{id:"3",task:"Achat de matériel agricole",phase:"Mécanisation",start:12,duration:18,progress:40},{id:"4",task:"Formations agro-écologiques",phase:"Technologique",start:9,duration:24,progress:50},{id:"5",task:"Facilités microcrédits récoltes",phase:"MBD Link",start:18,duration:24,progress:15}],financials:[{name:"Sécurisation Foncier rural",value:480000,color:"#C9A84C"},{name:"Équipements agricoles solides",value:380000,color:"#0D2B45"},{name:"Formations agro-écologiques",value:200000,color:"#1A4A6B"},{name:"Gestion & Transparence administrative",value:140000,color:"#E8D5A3"}]},
  {id:"sod_project",name:"SOD",title:"Sea of Dreams – Dômes d'Abri d'Urgence",sponsor:"UNICEF / Marine Foundation Africa",budget:"320 000 EUR",duration:"24 mois",beneficiaries:"350 mères et enfants protégés",location:"Côte d'Ivoire (Littoral d'Abidjan et Grand-Bassam)",generalOverview:"Le projet Sea of Dreams construit et déploie des dômes d'hébergement éco-conçus et autonomes équipés de malles solaires d'urgence. Conçu pour résister aux agressions du climat littoral, ce programme offre aux mères isolées et à leurs enfants un havre sécurisé de reconstruction sociale de premier niveau.",components:["Construction de dômes bioclimatiques thermo-isolants à faible empreinte carbone","Électrification décentralisée par malles solaires off-grid dotées de batteries lithium","Assistance psycho-sociale et ateliers d'affirmation de soi intégrés","Infrastructures sanitaires d'assainissement et accès à l'eau potable autonomes"],progress:90,image:"https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&q=80&w=800",category:"Hébergement",gallery:["https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=600","https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=600"],gantt:[{id:"1",task:"Étude d'ancrage & Maillage littoral",phase:"Prep",start:0,duration:4,progress:100},{id:"2",task:"Construction de la coque bioclimatique",phase:"Construction",start:3,duration:9,progress:95},{id:"3",task:"Équipement kits solaires autonomes",phase:"Énergie",start:8,duration:6,progress:90},{id:"4",task:"Inauguration et accueil des familles",phase:"Opération",start:12,duration:12,progress:85}],financials:[{name:"Matériaux bioclimatiques dômes",value:160000,color:"#C9A84C"},{name:"Kits solaires off-grid batteries",value:80000,color:"#0D2B45"},{name:"Assistance sociale & psychologique",value:50000,color:"#1A4A6B"},{name:"Suivi de terrain et administration",value:30000,color:"#E8D5A3"}]},
  {id:"hda_project",name:"HDA Caravanes",title:"Health Development Agency – Caravanes Médicales d'Urgence",sponsor:"Ministère de la Santé de Côte d'Ivoire / HDA Solutions",budget:"580 000 EUR",duration:"36 mois",beneficiaries:"12 500 consultations gratuites dispensées",location:"6 régions isolées de l'intérieur et du littoral ivoirien",generalOverview:"Les Caravanes de Santé Mobile de la Health Development Agency (HDA) parcourent les terroirs isolés de Côte d'Ivoire pour offrir gratuitement de la médecine générale de première urgence, des pédiatries d'immunisation et des allocations de pharmacopées de secours indispensables aux familles rurales marginalisées.",components:["Déploiement de cliniques mobiles motorisées entièrement équipées pour la télémédecine","Campagnes bimensuelles systématiques d'immunisation infantile et pédiatrique","Distribution gratuite de trousses de premiers soins et pharmacopées essentielles","Dépistages et orientations gynécologiques d'urgence pour les futures mères"],progress:71,image:"https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800",category:"Soigner",gallery:["https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=600","https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600"],gantt:[{id:"1",task:"Approvisionnement camions & cliniques",phase:"Logistique",start:0,duration:6,progress:100},{id:"2",task:"Recrutement des médecins de brousse",phase:"RH",start:4,duration:4,progress:100},{id:"3",task:"Raid de caravanes intérieures bimensuelles",phase:"Opération",start:6,duration:24,progress:75},{id:"4",task:"Distribution pharmacopées directes",phase:"Soins",start:6,duration:30,progress:60}],financials:[{name:"Véhicules cliniques et carburant",value:280000,color:"#C9A84C"},{name:"Vaccins pédiatriques & Antibiotiques",value:150000,color:"#0D2B45"},{name:"Équipes soignantes & Médecins",value:100000,color:"#1A4A6B"},{name:"Logistique locale et bilans",value:50000,color:"#E8D5A3"}]},
];

const blogPosts = [
  {id:"vision-oceans",title:"Marine Foundation Global Africa : notre vision pour les océans et le développement",subtitle:"La fondation internationale inaugure son siège africain à Abidjan pour porter le message de la civilisation océanique.",excerpt:"Sous le haut patronage de la présidente Koura Niele Ouattara, découvrez les axes majeurs d'engagement pour bâtir une ère de paix et d'essor économique.",content:"À l'aube d'un siècle où le destin de l'humanité et la santé des océans fusionnent de manière indissociable, la Marine Foundation Global lance officiellement ses ambitions majeures pour le continent africain.",category:"Événement",date:"2026-06-01",author:"Koura Niele Ouattara",image:"https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&q=80&w=800",readTime:"5 min",likes:124,status:"Publié",comments:[{id:"1",author:"Koffi Benjamin",text:"Une initiative magnifique et vitale pour la Côte d'Ivoire et toute la sous-région !",date:"2026-06-02"},{id:"2",author:"Dr. Aminata Touré",text:"En tant que chercheuse en biologie marine, je salue l'intégration des aspects d'éducation supérieure et de finance agricole.",date:"2026-06-03"}]},
  {id:"scolarisation-filles",title:"Pourquoi scolariser les filles est le meilleur investissement en Côte d'Ivoire",subtitle:"Retour sur les avancées spectaculaires et les défis majeurs relevés par le projet CFAE - Chaque Fille à l'École.",excerpt:"En mobilisant d'importantes bourses et des partenariats internationaux avec l'UNICEF et l'AFD, nous donnons le pouvoir à une nouvelle génération de leaders.",content:"Dans de nombreuses communautés rurales de Côte d'Ivoire, les barrières socioculturelles et financières empêchent encore trop de talentueuses jeunes filles de poursuivre leurs études au-delà du cycle primaire.",category:"Éducation",date:"2026-05-24",author:"Equipe CFAE",image:"https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=800",readTime:"4 min",likes:98,status:"Publié",comments:[{id:"1",author:"Mariam C.",text:"Merci pour cette action formidable. Amélie est une source d'inspiration.",date:"2026-05-25"}]},
  {id:"autonomisation-cooperatives",title:"La coopérative agricole, levier de l'autonomisation des femmes",subtitle:"Comment le projet FCT structure les groupements de Côte d'Ivoire en pôles d'exportation durable.",excerpt:"Grâce au soutien solide de l'IDA de la Banque Mondiale, 50 coopératives obtiennent de l'équipement lourd et des microcrédits de récoltes stratégiques.",content:"À travers toute la Côte d'Ivoire, les femmes effectuent près de 60% des travaux de production maraîchère, mais ne détiennent qu'une infime fraction des titres d'exploitation légale.",category:"Environnement & Foncier",date:"2026-05-15",author:"Direction Projets FCT",image:"https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=800",readTime:"6 min",likes:142,status:"Publié",comments:[]},
  {id:"mbd-credit-agricole",title:"Marine Bank of Development : l'accès au crédit pour toutes",subtitle:"La MBD brise l'exclusion bancaire en proposant des produits financiers éthiques adaptés aux entrepreneures.",excerpt:"Découvrez comment notre institution financière intégrée offre des microcrédits à taux préférentiel de démarrage pour propulser l'économie rurale.",content:"Pour une femme entrepreneure sans garanties immobilières classiques, obtenir un prêt dans une grande banque de la place relève souvent de l'impossible.",category:"Finance éthique",date:"2026-05-02",author:"Jean-Marc Yacé (Conseil MBD)",image:"https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&q=80&w=800",readTime:"4 min",likes:110,status:"Publié",comments:[{id:"1",author:"Fatimata D.",text:"La MBD est une bouffée d'air frais pour nos petites activités de commerce à Bouaké. Procédure simple et respectueuse !",date:"2026-05-03"}]},
  {id:"appel-aux-partenaires-afrique",title:"Rejoignez notre mission : grand appel à partenaires institutionnels et techniques",subtitle:"La fondation lance une campagne internationale de partenariats multi-secteurs pour étendre son réseau.",excerpt:"Que vous soyez un fonds d'investissement éthique, une ONG médicale ou un partenaire technologique, associez-vous à nos 8 entités.",content:"La grandeur de notre feuille de route pour le continent exige une alliance de compétences d'exception.",category:"Partenariats",date:"2026-04-20",author:"Secrétariat Général",image:"https://images.unsplash.com/photo-1521737711867-e3b90473bd58?auto=format&fit=crop&q=80&w=800",readTime:"5 min",likes:165,status:"Publié",comments:[]},
];

const partners = [
  {id:"oif",name:"OIF – Secrétariat de la Francophonie",type:"institutionnel",logo:"OIF",website:"https://www.francophonie.org"},
  {id:"unicef",name:"UNICEF Afrique",type:"institutionnel",logo:"UNICEF",website:"https://www.unicef.org"},
  {id:"afd",name:"AFD – Agence Française de Développement",type:"financier",logo:"AFD",website:"https://www.afd.fr"},
  {id:"wb",name:"Groupe de la Banque Mondiale",type:"financier",logo:"Banque Mondiale",website:"https://www.worldbank.org"},
  {id:"govci",name:"Gouvernement de Côte d'Ivoire",type:"institutionnel",logo:"Ministère Famille / Femme CI",website:"https://www.gouv.ci"},
  {id:"mbd_p",name:"Marine Bank of Development Corp.",type:"financier",logo:"MBD Financial",website:"#"},
  {id:"ida_wb",name:"Association Internationale de Développement (IDA)",type:"financier",logo:"IDA - BM",website:"https://ida.worldbank.org"},
  {id:"waterotor_co",name:"Waterotor Energy Technologies Inc.",type:"technique",logo:"Waterotor Corp",website:"https://waterotor.com"},
  {id:"hda_tech",name:"Health Development Solutions",type:"technique",logo:"HDA Diagnostics",website:"#"},
  {id:"seacampus_inst",name:"Institut Océanographique International",type:"technique",logo:"IOI Marine",website:"#"},
  {id:"rtici",name:"RTI - Radiodiffusion Télévision Ivoirienne",type:"media",logo:"RTI Group",website:"https://www.rti.ci"},
  {id:"fratmat",name:"Fraternité Matin Newspaper",type:"media",logo:"Fratmat",website:"https://www.fratmat.info"},
];

const heroSlides = [
  {id:"slide1",imageUrl:"https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&q=80&w=1600",title:"Marine Foundation Global – Africa",subtitle:"Abidjan, Cocody · Côte d'Ivoire",description:"Pacific Era For Ocean Civilizations",primaryBtnText:"Découvrir nos projets",secondaryBtnText:"Faire un Don d'Impact",sortOrder:0},
  {id:"slide2",imageUrl:"https://images.unsplash.com/photo-1489710437720-ebb67ec84dd2?auto=format&fit=crop&q=80&w=1600",title:"Bourses d'Éducation d'Excellence",subtitle:"Programme National de Bourses CFAE",description:"Financement intégral des fournitures et dotation en bicyclettes pour des milliers de jeunes élèves",primaryBtnText:"Voir notre Impact Éducatif",secondaryBtnText:"Devenir Sponsor",sortOrder:1},
  {id:"slide3",imageUrl:"https://images.unsplash.com/photo-1504150558240-0b4fd8946624?auto=format&fit=crop&q=80&w=1600",title:"Énergies Hydroliennes Navales",subtitle:"Souveraineté Énergétique des Côtes d'Ivoire",description:"Distribution d'hydroliennes Waterotor de 20kW et amélioration des cliniques de secours côtier HDA",primaryBtnText:"Découvrir la Technologie",secondaryBtnText:"Participer au Financement",sortOrder:2},
];

const ngoMembers = [
  {id:"member1",name:"Adama Traoré",role:"moderator",email:"adama.traore@marinefoundation.org",phone:"+225 07 48 29 10 11",organization:"Secrétariat Abidjan Cocody",status:"active",registeredDate:"2026-01-15"},
  {id:"member2",name:"Awa Diallo",role:"agent",email:"awa.diallo@marinefoundation.org",phone:"+225 05 11 22 33 44",organization:"Coopérative Féminine de Bouaké",status:"active",registeredDate:"2026-03-22"},
];

const countryLeaders = [
  {id:"leader1",name:"Amadou Sall",country:"Sénégal",email:"amadou.sall@marinefoundation.sen",phone:"+221 77 555 44 33",hubResponsible:"Hub Central Côte d'Ivoire",status:"active",assignedDate:"2026-02-18"},
];

const ngoReports = [
  {id:"report1",memberId:"member2",memberName:"Awa Diallo",memberRole:"agent",title:"Visite de délimitation foncière et cadastre",content:"La délimitation provisoire des terres de la coopérative de Logouata (3.5 hectares) a été menée à bien.",date:"2026-06-05",region:"Gagnoa (Logouata)",status:"reviewed"},
];

const ngoTasks = [
  {id:"task1",assignedToId:"member2",assignedToName:"Awa Diallo",title:"Sondage microfinance FEFA",description:"Vérifier la bonne distribution des microcrédits d'impact auprès des productrices de Gagnoa.",region:"Gagnoa",dueDate:"2026-06-25",status:"in_progress",createdDate:"2026-06-10"},
];

const fieldSurveys = [
  {id:"survey1",investigatorId:"member2",investigatorName:"Awa Diallo",respondentGroup:"Mères de familles littorales",region:"Grand-Bassam",subject:"water_access",opinionText:"L'accès à l'eau salubre reste la priorité n°1 pour nos foyers.",satisfactionLevel:4,date:"2026-06-09",locationCoords:"5.2104, -3.7383"},
];

const campaignStats = {
  capitaux: 2512400, boursesCount: 500, agricultricesCount: 1240,
  auditNotes: "Conforme OIF / BM audits",
  fundingDistribution: [
    {label:"Composante 1 : Microfinance agricole féminine & bornages MBD/FCT",count:1250000},
    {label:"Composante 2 : Bourses scolaires & distribution vélos CFAE",count:850000},
    {label:"Composante 3 : Énergies hydroliennes Waterotor & cliniques HDA",count:412400},
  ],
};

function esc(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return String(val);
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  if (typeof val === 'object') return `'${JSON.stringify(val).replace(/'/g, "''")}'::jsonb`;
  return `'${String(val).replace(/'/g, "''")}'`;
}

function escArr(arr) {
  const vals = arr.filter(v => v !== null && v !== undefined).map(v => {
    if (typeof v === 'object') return `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`;
    return esc(v);
  });
  return vals.join(',\n  ');
}

let sql = `-- ============================================================
-- MARINE FOUNDATION GLOBAL AFRICA — Seed Data
-- Execute in Supabase SQL Editor
-- ============================================================

-- 1. Add missing columns to africa_countries
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS marinef_name TEXT;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS hq TEXT;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS creation_date TEXT;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS president TEXT;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS x NUMERIC DEFAULT 50;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS y NUMERIC DEFAULT 50;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS contact_email TEXT;

-- 2. Seed data (DELETE + INSERT for idempotency)
BEGIN;

`;

// ── africa_countries ──
sql += `DELETE FROM public.africa_countries;\n`;
sql += `INSERT INTO public.africa_countries (id,name,marinef_name,website,hq,creation_date,president,region,x,y,contact_email,capital,population,coastal,status,leader_name,leader_title,projects_count,description,flag_emoji,coordinates) VALUES\n`;
const countryRows = africaCountries.map(c =>
  `  (${esc(c.id)},${esc(c.name)},${esc(c.marinefName)},${esc(c.website)},${esc(c.hq)},${esc(c.creationDate)},${esc(c.president)},${esc(c.region)},${c.x},${c.y},${esc(c.contactEmail)},NULL,NULL,FALSE,'active',NULL,NULL,0,NULL,NULL,NULL::jsonb)`
);
sql += countryRows.join(',\n') + ';\n\n';

// ── projects ──
sql += `DELETE FROM public.projects;\n`;
sql += `INSERT INTO public.projects (id,name,title,sponsor,budget,duration,beneficiaries,location,general_overview,components,progress,image,category,gallery,gantt,financials) VALUES\n`;
const projectRows = projects.map(p =>
  `  (${esc(p.id)},${esc(p.name)},${esc(p.title)},${esc(p.sponsor)},${esc(p.budget)},${esc(p.duration)},${esc(p.beneficiaries)},${esc(p.location)},${esc(p.generalOverview)},${escArr([p.components])},${p.progress},${esc(p.image)},${esc(p.category)},${escArr([p.gallery])},${escArr([p.gantt])},${escArr([p.financials])})`
);
sql += projectRows.join(',\n') + ';\n\n';

// ── blog_posts ──
sql += `DELETE FROM public.blog_posts;\n`;
sql += `INSERT INTO public.blog_posts (id,title,subtitle,excerpt,content,category,date,author,image,read_time,likes,comments,status) VALUES\n`;
const blogRows = blogPosts.map(p =>
  `  (${esc(p.id)},${esc(p.title)},${esc(p.subtitle)},${esc(p.excerpt)},${esc(p.content)},${esc(p.category)},${esc(p.date)},${esc(p.author)},${esc(p.image)},${esc(p.readTime)},${p.likes},${escArr([p.comments])},${esc(p.status)})`
);
sql += blogRows.join(',\n') + ';\n\n';

// ── partners ──
sql += `DELETE FROM public.partners;\n`;
sql += `INSERT INTO public.partners (id,name,type,logo,website,benefits) VALUES\n`;
const partnerRows = partners.map(p =>
  `  (${esc(p.id)},${esc(p.name)},${esc(p.type)},${esc(p.logo)},${esc(p.website)},'[]'::jsonb)`
);
sql += partnerRows.join(',\n') + ';\n\n';

// ── hero_slides ──
sql += `DELETE FROM public.hero_slides;\n`;
sql += `INSERT INTO public.hero_slides (id,image_url,title,subtitle,description,primary_btn_text,secondary_btn_text,sort_order) VALUES\n`;
const slideRows = heroSlides.map(s =>
  `  (${esc(s.id)},${esc(s.imageUrl)},${esc(s.title)},${esc(s.subtitle)},${esc(s.description)},${esc(s.primaryBtnText)},${esc(s.secondaryBtnText)},${s.sortOrder})`
);
sql += slideRows.join(',\n') + ';\n\n';

// ── campaign_stats ──
sql += `DELETE FROM public.campaign_stats;\n`;
sql += `INSERT INTO public.campaign_stats (capitaux,bourses_count,agricultrices_count,audit_notes,funding_distribution) VALUES\n`;
sql += `  (${campaignStats.capitaux},${campaignStats.boursesCount},${campaignStats.agricultricesCount},${esc(campaignStats.auditNotes)},${escArr([campaignStats.fundingDistribution])});\n\n`;

// ── ngo_members ──
sql += `DELETE FROM public.ngo_members;\n`;
sql += `INSERT INTO public.ngo_members (id,name,role,email,phone,organization,status,registered_date) VALUES\n`;
const memberRows = ngoMembers.map(m =>
  `  (${esc(m.id)},${esc(m.name)},${esc(m.role)},${esc(m.email)},${esc(m.phone)},${esc(m.organization)},${esc(m.status)},${esc(m.registeredDate)})`
);
sql += memberRows.join(',\n') + ';\n\n';

// ── country_leaders ──
sql += `DELETE FROM public.country_leaders;\n`;
sql += `INSERT INTO public.country_leaders (id,name,country,email,phone,hub_responsible,status,assigned_date) VALUES\n`;
const leaderRows = countryLeaders.map(l =>
  `  (${esc(l.id)},${esc(l.name)},${esc(l.country)},${esc(l.email)},${esc(l.phone)},${esc(l.hubResponsible)},${esc(l.status)},${esc(l.assignedDate)})`
);
sql += leaderRows.join(',\n') + ';\n\n';

// ── ngo_reports ──
sql += `DELETE FROM public.ngo_reports;\n`;
sql += `INSERT INTO public.ngo_reports (id,member_id,member_name,member_role,title,content,date,region,status) VALUES\n`;
const reportRows = ngoReports.map(r =>
  `  (${esc(r.id)},${esc(r.memberId)},${esc(r.memberName)},${esc(r.memberRole)},${esc(r.title)},${esc(r.content)},${esc(r.date)},${esc(r.region)},${esc(r.status)})`
);
sql += reportRows.join(',\n') + ';\n\n';

// ── ngo_tasks ──
sql += `DELETE FROM public.ngo_tasks;\n`;
sql += `INSERT INTO public.ngo_tasks (id,assigned_to_id,assigned_to_name,title,description,region,due_date,status,urgency,created_date) VALUES\n`;
const taskRows = ngoTasks.map(t =>
  `  (${esc(t.id)},${esc(t.assignedToId)},${esc(t.assignedToName)},${esc(t.title)},${esc(t.description)},${esc(t.region)},${esc(t.dueDate)},${esc(t.status)},NULL,${esc(t.createdDate)})`
);
sql += taskRows.join(',\n') + ';\n\n';

// ── field_surveys ──
sql += `DELETE FROM public.field_surveys;\n`;
sql += `INSERT INTO public.field_surveys (id,investigator_id,investigator_name,respondent_group,region,subject,opinion_text,satisfaction_level,date,location_coords) VALUES\n`;
const surveyRows = fieldSurveys.map(s =>
  `  (${esc(s.id)},${esc(s.investigatorId)},${esc(s.investigatorName)},${esc(s.respondentGroup)},${esc(s.region)},${esc(s.subject)},${esc(s.opinionText)},${s.satisfactionLevel},${esc(s.date)},${esc(s.locationCoords)})`
);
sql += surveyRows.join(',\n') + ';\n\n';

sql += `COMMIT;\n\n-- Verification\nSELECT 'Seed data inserted successfully' AS result;\n`;

fs.writeFileSync('supabase/seed_full.sql', sql);
console.log('✅ Generated supabase/seed_full.sql');
