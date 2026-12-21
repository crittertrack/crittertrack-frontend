const fs = require('fs');
const path = require('path');
const vm = require('vm');

function loadCatalog(filePath) {
  const code = fs.readFileSync(filePath, 'utf8');
  const transformed = code.replace(/export\s+default\s+/, 'var catalog = ');
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(transformed, sandbox);
  return sandbox.catalog;
}

const enPath = path.join(__dirname, '../src/i18n/locales/en.js');
const frPath = path.join(__dirname, '../src/i18n/locales/fr.js');
const nlPath = path.join(__dirname, '../src/i18n/locales/nl.js');

const en = loadCatalog(enPath);
const fr = loadCatalog(frPath);
const nl = loadCatalog(nlPath);

// Specific missing key fallbacks
const FALLBACKS = {
  en: {
    'common.error': 'Error',
    'common.success': 'Success',
    'animalDetail.behavior.quickAssessment': 'Quick Assessment',
    'animalDetail.behavior.behavioralTemperament': 'Behavior & Temperament',
    'animalDetail.behavior.confidence': 'Confidence',
    'animalDetail.behavior.handling': 'Handling',
    'animalDetail.behavior.activityLevel': 'Activity Level',
    'animalDetail.identification.noProjects': 'No projects assigned.',
    'animalForm.behavioralTemperament': 'Behavior & Temperament',
    'animalForm.notAvailable': 'Not recorded',
    'animalForm.confidence': 'Confidence',
    'animalForm.handling': 'Handling',
    'animalForm.activityLevel': 'Activity Level',
    'animalForm.petBreeder': 'Pet & Breeder',
    'reservations.placementTypeLabel': 'Placement Type',
    'marketplace.placementType': 'Placement',
    'marketplace.allPlacementTypes': 'All placements',
    'marketplace.pet': 'Pet only',
    'marketplace.breeder': 'Breeder only',
    'marketplace.petBreeder': 'Pet & Breeder',
    'budget.source.manual': 'Manual',
    'budget.source.litter': 'Litter',
    'budget.source.animal': 'Animal',
    'budget.source.routine': 'Routine Care',
    'budget.source.care': 'Care Task',
    'budget.source.enclosure': 'Enclosure',
    'budget.source.other': 'Other',
    'publicPages.privateAnimalTitle': 'This Animal is Private',
    'publicPages.privateAnimalDesc': 'This animal doesn’t have a public profile available. The owner has not shared this animal publicly.',
    'publicPages.animalNotFoundTitle': 'Animal Not Found',
    'publicPages.animalNotFoundDesc': 'This animal either doesn’t exist or is not publicly visible.',
    'publicPages.profileNotFoundTitle': 'Profile Not Found',
    'publicPages.profileNotFoundDesc': 'This profile either doesn’t exist or is not publicly visible.',
    'publicPages.goBack': 'Go Back',
    'publicPages.loginRegister': 'Login / Register',
    'publicPages.goHome': 'Go to Home',
    'appRoutes.pageLoadFailed': 'This page failed to load.',
    'appRoutes.appUpdateReload': 'This can happen after an app update. Reloading usually fixes it.',
    'appRoutes.reloadPage': 'Reload Page',
    'homePages.animalPhotograph': 'Animal photograph',
    'homePages.variety': 'Variety',
    'homePages.geneticCode': 'Genetic Code',
    'homePages.bredBy': 'Bred By',
    'homePages.ownedBy': 'Owned By',
    'homePages.identification': 'Identification',
    'homePages.parentsAndProfile': 'Parents & Profile',
    'homePages.breedingInfo': 'Breeding information',
    'homePages.temperamentAndBehaviour': 'Temperament & behaviour',
    'homePages.allYears': 'All years',
    'homePages.passion': 'passion',
    'homePages.love': 'love',
    'homePages.stellarQuality': 'stellar quality',
    'homePages.showcaseAlt': 'Mousery Morningstar showcase',
    'homePages.aboutMeAlt': 'Dani - Mousery Morningstar',
    'homePages.logoAlt': 'Mousery Morningstar Logo',
    'homePages.adoptionPolicies.title': 'Adoption policies',
    'homePages.adoptionPolicies.subtitle': 'Conditions for adopting a mouse from our mousery.',
    'homePages.adoptionPolicies.minAge': 'Minimum adopter age: 16 years (or with parental consent)',
    'homePages.adoptionPolicies.housing': 'Suitable housing must be in place for adoption',
    'homePages.adoptionPolicies.agreement': 'Sign the adoption agreement',
    'homePages.adoptionPolicies.followUp': 'Follow-up checks after adoption are possible',
    'homePages.careGuidelines.title': 'Keeping & care guidelines',
    'homePages.careGuidelines.subtitle': 'Everything you need to know about caring for your mice.',
    'homePages.careGuidelines.housing': 'Suitable housing and bedding',
    'homePages.careGuidelines.foodWater': 'Food and fresh water',
    'homePages.careGuidelines.socialisation': 'Socialisation and handling',
    'homePages.careGuidelines.health': 'Health and hygiene',
    'homePages.contact.title': 'Contact',
    'homePages.contact.subtitle': 'Got a question, want to adopt a mouse, or just say hello? Feel free to contact us.',
    'homePages.contact.email': 'Email:',
    'homePages.contact.location': 'Location:',
    'homePages.contact.country': 'Netherlands',
    'homePages.introducingMice.title': 'Introducing Mice',
    'homePages.introducingMice.subtitle': 'Everything you need to know about introducing new mice to your home and existing colony.',
    'homePages.introducingMice.quarantine': 'Quarantine new mice before introducing them to existing colonies',
    'homePages.introducingMice.slowIntro': 'Slow introduction process using scent swapping and visual contact',
    'homePages.introducingMice.monitor': 'Monitor for signs of stress or aggression during introduction',
    'homePages.introducingMice.hidingSpots': 'Provide multiple hiding spots and resources to reduce competition',
    'homePages.introducingMice.neutering': 'Neutering options if keeping mixed-sex groups',
    'homePages.availableForReservation.title': 'Available for reservation',
    'homePages.availableForReservation.subtitle': 'Mice that can be reserved for future adoption.',
    'homePages.availableForReservation.none': 'There are currently no mice available for reservation.',
    'homePages.readyForAdoption.title': 'Ready for adoption',
    'homePages.readyForAdoption.subtitle': 'Mice that are directly available for adoption to a new home.',
    'homePages.readyForAdoption.none': 'There are currently no mice available for adoption.',
    'homePages.faq.title': 'Frequently Asked Questions',
    'homePages.adoptionProcess.sex': 'Sex',
    'homePages.adoptionProcess.health': 'Health',
    'homePages.adoptionProcess.physicalCondition': 'Physical condition',
  },
  fr: {
    'common.error': 'Erreur',
    'common.success': 'Succès',
    'animalDetail.identification.noProjects': 'Aucun projet attribué.',
    'animalForm.about': 'À propos',
    'animalForm.behavioralTemperament': 'Comportement et tempérament',
    'animalForm.notAvailable': 'Non renseigné',
    'animalForm.confidence': 'Confiance',
    'animalForm.handling': 'Manipulation',
    'animalForm.activityLevel': 'Niveau d’activité',
    'animalForm.petBreeder': 'Animal de compagnie & éleveur',
    'reservations.placementTypeLabel': 'Type de placement',
    'marketplace.placementType': 'Placement',
    'marketplace.allPlacementTypes': 'Tous les placements',
    'marketplace.pet': 'Animal de compagnie uniquement',
    'marketplace.breeder': 'Éleveur uniquement',
    'marketplace.petBreeder': 'Animal de compagnie & éleveur',
    'budget.source.manual': 'Manuel',
    'budget.source.litter': 'Portée',
    'budget.source.animal': 'Animal',
    'budget.source.routine': 'Soins de routine',
    'budget.source.care': 'Tâche de soin',
    'budget.source.enclosure': 'Enclos',
    'budget.source.other': 'Autre',
    'publicPages.privateAnimalTitle': 'Cet animal est privé',
    'publicPages.privateAnimalDesc': 'Cet animal n’a pas de profil public disponible. Son propriétaire ne l’a pas partagé publiquement.',
    'publicPages.animalNotFoundTitle': 'Animal introuvable',
    'publicPages.animalNotFoundDesc': 'Cet animal n’existe pas ou n’est pas visible publiquement.',
    'publicPages.profileNotFoundTitle': 'Profil introuvable',
    'publicPages.profileNotFoundDesc': 'Ce profil n’existe pas ou n’est pas visible publiquement.',
    'publicPages.goBack': 'Retour',
    'publicPages.loginRegister': 'Connexion / Inscription',
    'publicPages.goHome': 'Aller à l’accueil',
    'appRoutes.pageLoadFailed': 'Impossible de charger cette page.',
    'appRoutes.appUpdateReload': 'Cela peut arriver après une mise à jour. Recharger la page règle généralement le problème.',
    'appRoutes.reloadPage': 'Recharger la page',
    'homePages.animalPhotograph': 'Photo de l’animal',
    'homePages.variety': 'Variété',
    'homePages.geneticCode': 'Code génétique',
    'homePages.bredBy': 'Élevé par',
    'homePages.ownedBy': 'Propriétaire',
    'homePages.identification': 'Identification',
    'homePages.parentsAndProfile': 'Parents et profil',
    'homePages.breedingInfo': 'Informations d’élevage',
    'homePages.temperamentAndBehaviour': 'Tempérament et comportement',
    'homePages.allYears': 'Toutes les années',
    'homePages.passion': 'passion',
    'homePages.love': 'amour',
    'homePages.stellarQuality': 'qualité stellaire',
    'homePages.showcaseAlt': 'Présentation de la Mousery Morningstar',
    'homePages.aboutMeAlt': 'Dani - Mousery Morningstar',
    'homePages.logoAlt': 'Logo de la Mousery Morningstar',
    'homePages.adoptionPolicies.title': 'Politiques d’adoption',
    'homePages.adoptionPolicies.subtitle': 'Conditions pour adopter une souris de notre élevage.',
    'homePages.adoptionPolicies.minAge': 'Âge minimum de l’adoptant : 16 ans (ou avec accord parental)',
    'homePages.adoptionPolicies.housing': 'Un logement adapté doit être prêt avant l’adoption',
    'homePages.adoptionPolicies.agreement': 'Signer le contrat d’adoption',
    'homePages.adoptionPolicies.followUp': 'Suivi possible après l’adoption',
    'homePages.careGuidelines.title': 'Guide de maintien et de soins',
    'homePages.careGuidelines.subtitle': 'Tout ce que vous devez savoir pour prendre soin de vos souris.',
    'homePages.careGuidelines.housing': 'Logement et litière adaptés',
    'homePages.careGuidelines.foodWater': 'Nourriture et eau fraîche',
    'homePages.careGuidelines.socialisation': 'Socialisation et manipulation',
    'homePages.careGuidelines.health': 'Santé et hygiène',
    'homePages.contact.title': 'Contact',
    'homePages.contact.subtitle': 'Une question, envie d’adopter ou simplement dire bonjour ? N’hésitez pas à nous contacter.',
    'homePages.contact.email': 'E-mail :',
    'homePages.contact.location': 'Lieu :',
    'homePages.contact.country': 'Pays-Bas',
    'homePages.introducingMice.title': 'Présentation de nouvelles souris',
    'homePages.introducingMice.subtitle': 'Tout ce que vous devez savoir pour introduire de nouvelles souris chez vous et dans une colonie existante.',
    'homePages.introducingMice.quarantine': 'Mettre les nouvelles souris en quarantaine avant de les introduire dans une colonie existante',
    'homePages.introducingMice.slowIntro': 'Processus d’introduction progressif (échange d’odeurs et contact visuel)',
    'homePages.introducingMice.monitor': 'Surveiller les signes de stress ou d’agressivité pendant l’introduction',
    'homePages.introducingMice.hidingSpots': 'Proposer plusieurs cachettes et ressources pour réduire la compétition',
    'homePages.introducingMice.neutering': 'Options de stérilisation si vous gardez des groupes mixtes',
    'homePages.availableForReservation.title': 'Disponibles à la réservation',
    'homePages.availableForReservation.subtitle': 'Souris pouvant être réservées pour une adoption future.',
    'homePages.availableForReservation.none': 'Aucune souris n’est actuellement disponible à la réservation.',
    'homePages.readyForAdoption.title': 'Prêts à l’adoption',
    'homePages.readyForAdoption.subtitle': 'Souris directement disponibles à l’adoption pour un nouveau foyer.',
    'homePages.readyForAdoption.none': 'Aucune souris n’est actuellement disponible à l’adoption.',
    'homePages.faq.title': 'Foire aux questions',
    'homePages.adoptionProcess.sex': 'Sexe',
    'homePages.adoptionProcess.health': 'Santé',
    'homePages.adoptionProcess.physicalCondition': 'Condition physique',
  },
  nl: {
    'common.error': 'Fout',
    'common.success': 'Succes',
    'nav.reservations': 'Reserveringen',
    'animalDetail.behavior.confidence': 'Vertrouwen',
    'animalDetail.behavior.handling': 'Hanteren',
    'animalDetail.identification.noProjects': 'Geen projecten toegewezen.',
    'animalForm.behavioralTemperament': 'Gedrag en Temperament',
    'animalForm.notAvailable': 'Niet opgegeven',
    'animalForm.confidence': 'Vertrouwen',
    'animalForm.handling': 'Hanteren',
    'animalForm.activityLevel': 'Niveau van activiteit',
    'animalForm.petBreeder': 'Huisdier & fokker',
    'reservations.placementTypeLabel': 'Plaatsingstype',
    'marketplace.placementType': 'Plaatsing',
    'marketplace.allPlacementTypes': 'Alle plaatsingen',
    'marketplace.pet': 'Alleen huisdier',
    'marketplace.breeder': 'Alleen fokker',
    'marketplace.petBreeder': 'Huisdier & fokker',
    'budget.source.manual': 'Handmatig',
    'budget.source.litter': 'Nest',
    'budget.source.animal': 'Dier',
    'budget.source.routine': 'Routinezorg',
    'budget.source.care': 'Zorgtaak',
    'budget.source.enclosure': 'Verblijf',
    'budget.source.other': 'Overig',
    'publicPages.privateAnimalTitle': 'Dit dier is privé',
    'publicPages.privateAnimalDesc': 'Dit dier heeft geen openbaar profiel beschikbaar. De eigenaar heeft dit dier niet openbaar gedeeld.',
    'publicPages.animalNotFoundTitle': 'Dier niet gevonden',
    'publicPages.animalNotFoundDesc': 'Dit dier bestaat niet of is niet openbaar zichtbaar.',
    'publicPages.profileNotFoundTitle': 'Profiel niet gevonden',
    'publicPages.profileNotFoundDesc': 'Dit profiel bestaat niet of is niet openbaar zichtbaar.',
    'publicPages.goBack': 'Ga terug',
    'publicPages.loginRegister': 'Inloggen / Registreren',
    'publicPages.goHome': 'Ga naar Home',
    'appRoutes.pageLoadFailed': 'Deze pagina kon niet worden geladen.',
    'appRoutes.appUpdateReload': 'Dit kan gebeuren na een app-update. Vernieuwen lost het meestal op.',
    'appRoutes.reloadPage': 'Pagina vernieuwen',
    'homePages.animalPhotograph': 'Foto van het dier',
    'homePages.variety': 'Variëteit',
    'homePages.geneticCode': 'Genetische code',
    'homePages.bredBy': 'Gefokt door',
    'homePages.ownedBy': 'Eigenaar',
    'homePages.identification': 'Identificatie',
    'homePages.parentsAndProfile': 'Ouders & profiel',
    'homePages.breedingInfo': 'Fok-informatie',
    'homePages.temperamentAndBehaviour': 'Karakter & gedrag',
    'homePages.allYears': 'Alle jaren',
    'homePages.passion': 'passie',
    'homePages.love': 'liefde',
    'homePages.stellarQuality': 'topkwaliteit',
    'homePages.showcaseAlt': 'Mousery Morningstar showcase',
    'homePages.aboutMeAlt': 'Dani - Mousery Morningstar',
    'homePages.logoAlt': 'Mousery Morningstar Logo',
    'homePages.adoptionPolicies.title': 'Adoptiebeleid',
    'homePages.adoptionPolicies.subtitle': 'Voorwaarden voor het adopteren van een muis uit onze opvang/fokkerij.',
    'homePages.adoptionPolicies.minAge': 'Minimale leeftijd adoptant: 16 jaar (of met toestemming van ouders)',
    'homePages.adoptionPolicies.housing': 'Geschikte Huisvesting moet aanwezig zijn voor adoptie',
    'homePages.adoptionPolicies.agreement': 'Onderteken de adoptieovereenkomst',
    'homePages.adoptionPolicies.followUp': 'Nacontroles na adoptie zijn mogelijk',
    'homePages.careGuidelines.title': 'Huisvesting & verzorgingsrichtlijnen',
    'homePages.careGuidelines.subtitle': 'Alles wat je moet weten over de verzorging van je muizen.',
    'homePages.careGuidelines.housing': 'Geschikte huisvesting en bodembedekking',
    'homePages.careGuidelines.foodWater': 'Voer en vers water',
    'homePages.careGuidelines.socialisation': 'Socialisatie en hanteren',
    'homePages.careGuidelines.health': 'Gezondheid en hygiëne',
    'homePages.contact.title': 'Contact',
    'homePages.contact.subtitle': 'Vraag, muis adopteren of hallo zeggen? Neem gerust contact met ons op.',
    'homePages.contact.email': 'E-mail:',
    'homePages.contact.location': 'Locatie:',
    'homePages.contact.country': 'Nederland',
    'homePages.introducingMice.title': 'Muizen koppelen / introduceren',
    'homePages.introducingMice.subtitle': 'Alles wat je moet weten over het introduceren van nieuwe muizen in je groep.',
    'homePages.introducingMice.quarantine': 'Houd nieuwe muizen eerst in quarantaine voordat je ze bij de groep zet',
    'homePages.introducingMice.slowIntro': 'Langzaam koppelproces met geuruitwisseling en visueel contact',
    'homePages.introducingMice.monitor': 'Let op tekenen van stress of agressie tijdens de koppeling',
    'homePages.introducingMice.hidingSpots': 'Zorg voor meerdere schuilplekken en voerbakken om strijd te voorkomen',
    'homePages.introducingMice.neutering': 'Castratie-opties bij gemengde groepen',
    'homePages.availableForReservation.title': 'Beschikbaar voor reservering',
    'homePages.availableForReservation.subtitle': 'Muizen die gereserveerd kunnen worden voor toekomstige adoptie.',
    'homePages.availableForReservation.none': 'Er zijn momenteel geen muizen beschikbaar voor reservering.',
    'homePages.readyForAdoption.title': 'Klaar voor adoptie',
    'homePages.readyForAdoption.subtitle': 'Muizen die direct beschikbaar zijn voor adoptie naar een nieuw huisje.',
    'homePages.readyForAdoption.none': 'Er zijn momenteel geen muizen beschikbaar voor adoptie.',
    'homePages.faq.title': 'Veelgestelde vragen',
    'homePages.adoptionProcess.sex': 'Geslacht',
    'homePages.adoptionProcess.health': 'Gezondheid',
    'homePages.adoptionProcess.physicalCondition': 'Fysieke conditie',
  }
};

// Recursively merge structure to get a unified master key schema
function unionKeys(obj1, obj2, obj3) {
  const resultKeys = new Set([
    ...Object.keys(obj1 || {}),
    ...Object.keys(obj2 || {}),
    ...Object.keys(obj3 || {})
  ]);

  const schema = {};
  for (const key of resultKeys) {
    const v1 = obj1 ? obj1[key] : undefined;
    const v2 = obj2 ? obj2[key] : undefined;
    const v3 = obj3 ? obj3[key] : undefined;

    const sample = v1 !== undefined ? v1 : (v2 !== undefined ? v2 : v3);

    if (typeof sample === 'object' && sample !== null && !Array.isArray(sample)) {
      schema[key] = unionKeys(
        typeof v1 === 'object' ? v1 : {},
        typeof v2 === 'object' ? v2 : {},
        typeof v3 === 'object' ? v3 : {}
      );
    } else {
      schema[key] = 'LEAF';
    }
  }

  return schema;
}

// Add explicit schema path if missing
function ensurePathInSchema(schema, pathArray) {
  let curr = schema;
  for (let i = 0; i < pathArray.length - 1; i++) {
    const p = pathArray[i];
    if (!curr[p] || typeof curr[p] !== 'object') {
      curr[p] = {};
    }
    curr = curr[p];
  }
  const last = pathArray[pathArray.length - 1];
  if (!curr[last]) {
    curr[last] = 'LEAF';
  }
}

const masterSchema = unionKeys(en, fr, nl);

// Ensure new paths exist in masterSchema
['error', 'success'].forEach(key => {
  ensurePathInSchema(masterSchema, ['common', key]);
});

['manual', 'litter', 'animal', 'routine', 'care', 'enclosure', 'other'].forEach(src => {
  ensurePathInSchema(masterSchema, ['budget', 'source', src]);
});

['privateAnimalTitle', 'privateAnimalDesc', 'animalNotFoundTitle', 'animalNotFoundDesc', 'profileNotFoundTitle', 'profileNotFoundDesc', 'goBack', 'loginRegister', 'goHome'].forEach(key => {
  ensurePathInSchema(masterSchema, ['publicPages', key]);
});

['pageLoadFailed', 'appUpdateReload', 'reloadPage'].forEach(key => {
  ensurePathInSchema(masterSchema, ['appRoutes', key]);
});

// homePages keys
[
  'animalPhotograph', 'variety', 'geneticCode', 'bredBy', 'ownedBy', 'identification',
  'parentsAndProfile', 'breedingInfo', 'temperamentAndBehaviour', 'allYears',
  'passion', 'love', 'stellarQuality', 'showcaseAlt', 'aboutMeAlt', 'logoAlt'
].forEach(k => ensurePathInSchema(masterSchema, ['homePages', k]));

['title', 'subtitle', 'minAge', 'housing', 'agreement', 'followUp'].forEach(k => {
  ensurePathInSchema(masterSchema, ['homePages', 'adoptionPolicies', k]);
});

['title', 'subtitle', 'housing', 'foodWater', 'socialisation', 'health'].forEach(k => {
  ensurePathInSchema(masterSchema, ['homePages', 'careGuidelines', k]);
});

['title', 'subtitle', 'email', 'location', 'country'].forEach(k => {
  ensurePathInSchema(masterSchema, ['homePages', 'contact', k]);
});

['title', 'subtitle', 'quarantine', 'slowIntro', 'monitor', 'hidingSpots', 'neutering'].forEach(k => {
  ensurePathInSchema(masterSchema, ['homePages', 'introducingMice', k]);
});

['title', 'subtitle', 'none'].forEach(k => {
  ensurePathInSchema(masterSchema, ['homePages', 'availableForReservation', k]);
});

['title', 'subtitle', 'none'].forEach(k => {
  ensurePathInSchema(masterSchema, ['homePages', 'readyForAdoption', k]);
});

['title'].forEach(k => {
  ensurePathInSchema(masterSchema, ['homePages', 'faq', k]);
});

['sex', 'health', 'physicalCondition'].forEach(k => {
  ensurePathInSchema(masterSchema, ['homePages', 'adoptionProcess', k]);
});

function getValue(obj, pathArray) {
  let curr = obj;
  for (const k of pathArray) {
    if (curr === undefined || curr === null) return undefined;
    curr = curr[k];
  }
  return curr;
}

// Build aligned object for a locale following the master schema
function buildAlignedObject(schema, localeObj, lang, currentPath = []) {
  const result = {};
  for (const key of Object.keys(schema)) {
    const fullPath = [...currentPath, key];
    const pathStr = fullPath.join('.');

    if (schema[key] === 'LEAF') {
      let val = getValue(localeObj, fullPath);

      // Check explicit overrides / fixes
      if (FALLBACKS[lang] && FALLBACKS[lang][pathStr]) {
        val = FALLBACKS[lang][pathStr];
      }

      // If still missing, fallback to another language
      if (val === undefined || val === null) {
        if (lang === 'fr') {
          val = getValue(en, fullPath) || getValue(nl, fullPath) || pathStr;
        } else if (lang === 'nl') {
          val = getValue(en, fullPath) || getValue(fr, fullPath) || pathStr;
        } else {
          val = getValue(fr, fullPath) || getValue(nl, fullPath) || pathStr;
        }
        console.log(`[${lang.toUpperCase()}] Backfilled missing key '${pathStr}' -> '${val}'`);
      }
      result[key] = val;
    } else {
      const childObj = getValue(localeObj, fullPath) || {};
      result[key] = buildAlignedObject(schema[key], childObj, lang, fullPath);
    }
  }
  return result;
}

const alignedEn = buildAlignedObject(masterSchema, en, 'en');
const alignedFr = buildAlignedObject(masterSchema, fr, 'fr');
const alignedNl = buildAlignedObject(masterSchema, nl, 'nl');

// Code formatter to produce clean JavaScript object string
function formatJsObject(obj, indentLevel = 1) {
  const indent = ' '.repeat(indentLevel * 4);
  const nextIndent = ' '.repeat((indentLevel + 1) * 4);
  const keys = Object.keys(obj);

  const lines = keys.map(key => {
    const validIdentifier = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key);
    const keyStr = validIdentifier ? key : `'${key.replace(/'/g, "\\'")}'`;
    const val = obj[key];

    if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
      return `${nextIndent}${keyStr}: {\n${formatJsObject(val, indentLevel + 1)}\n${nextIndent}},`;
    } else {
      const escapedVal = String(val)
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/\n/g, '\\n')
        .replace(/\r/g, '\\r');
      return `${nextIndent}${keyStr}: '${escapedVal}',`;
    }
  });

  return lines.join('\n');
}

function generateLocaleFileContent(headerComment, catalogObj) {
  return `${headerComment}\nexport default {\n${formatJsObject(catalogObj, 0)}\n};\n`;
}

const enHeader = `// English source-of-truth catalog for the CritterTrack UI.\n// Keys are grouped by surface: common, controls, nav, animalList, animalHome, search, collections, enclosures, auth.`;
const frHeader = `// French (Français) catalog for the CritterTrack UI.`;
const nlHeader = `// Dutch (Nederlands) catalog for the CritterTrack UI.`;

const newEnContent = generateLocaleFileContent(enHeader, alignedEn);
const newFrContent = generateLocaleFileContent(frHeader, alignedFr);
const newNlContent = generateLocaleFileContent(nlHeader, alignedNl);

fs.writeFileSync(enPath, newEnContent, 'utf8');
fs.writeFileSync(frPath, newFrContent, 'utf8');
fs.writeFileSync(nlPath, newNlContent, 'utf8');

console.log('Successfully written synchronized i18n files (en.js, fr.js, nl.js).');
