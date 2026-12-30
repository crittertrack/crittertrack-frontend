// Guesses for the import of any table: which column is what, and what "v" or "Kleurmuis" means.
// They are only suggestions; the user sees and can change every one of them.

export const IMPORT_FIELDS = [
    'name', 'prefix', 'suffix', 'species', 'gender', 'birthDate', 'deceasedDate', 'status', 'sire', 'dam',
    'breederAssignedId', 'pedigreeRegistrationId', 'microchipNumber', 'ringId', 'tattooId', 'eartagNumber',
    'breed', 'color', 'coat', 'earset', 'markings', 'eyeColor', 'geneticCode', 'weight', 'manualBreederName', 'remarks', 'remarksLabelled',
];
const REPEATABLE = ['remarks', 'remarksLabelled'];
export const GENDER_OPTIONS = ['Male', 'Female', 'Intersex', 'Mixed', 'Unknown'];
export const STATUS_OPTIONS = ['Pet', 'Growout', 'Breeder', 'Available', 'Booked', 'Retired', 'Deceased', 'Culled', 'Rehomed', 'Unknown'];

export const simplify = (value) => String(value ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9♂♀]+/g, '');
const words = (text) => text.split(' ');

// Names of columns, without spaces, accents and punctuation (Dutch, English, French).
const COLUMN_NAMES = {
    name: words('name naam nom animalname naamdier diernaam nomanimal givenname roepnaam callname animal dier'),
    prefix: words('prefix voorvoegsel prefixe kennelnaam kennelname cattery rattery mousery stalnaam'),
    suffix: words('suffix achtervoegsel suffixe'),
    species: words('species diersoort soort espece animaltype'),
    gender: words('gender sex geslacht sekse sexe mf mv'),
    birthDate: words('birthdate dateofbirth dob birth born geboortedatum gebdatum geboren geboorte datedenaissance naissance neele hatchdate'),
    deceasedDate: words('deceaseddate deathdate dateofdeath dod died deceased sterfdatum overlijdensdatum datumoverlijden overleden overledenop datededeces deces mortle'),
    status: words('status statut'),
    sire: words('sire father vader pere sirename fathername naamvader vadernaam sireid fatherid vaderid sirenumber pa'),
    dam: words('dam mother moeder mere damname mothername naammoeder moedernaam damid motherid moederid damnumber ma'),
    breederAssignedId: words('id nr no number nummer numero animalid dierid diernummer identification idnumber idnr code registrationnumber registratienummer regnr'),
    pedigreeRegistrationId: words('pedigreenumber pedigreeid stamboomnummer stamboomnr numerodepedigree pedigree pedigreeregistrationid'),
    microchipNumber: words('microchip chip chipnummer chipnr microchipnumber chipnumber puce numerodepuce transponder'),
    ringId: words('ring ringnumber ringnummer ringnr ringid bague numerodebague'),
    tattooId: words('tattoo tatoeage tattoonumber tattooid tatouage'),
    eartagNumber: words('eartag eartagnumber oormerk oormerknummer oornummer boucle boucledoreille'),
    breed: words('breed ras race'),
    color: words('color colour kleur couleur variety varieteit variete'),
    coat: words('coat vacht vachttype haar haartype coattype pelage poil fur'),
    earset: words('earset ears oren oorstand oreilles'),
    markings: words('markings marking tekening aftekening patroon pattern marquages motif'),
    eyeColor: words('eyecolor eyecolour eyes oogkleur ogen yeux couleurdesyeux'),
    geneticCode: words('genetics geneticcode genotype genen genetica genetischecode codegenetique genetique'),
    weight: words('weight gewicht poids weightg gewichtg gewichtgram'),
    manualBreederName: words('breeder fokker eleveur breedername naamfokker fokkernaam'),
    remarks: words('remarks remark notes note comments comment opmerkingen opmerking notities bijzonderheden remarques commentaires commentaire'),
};

const GENDER_WORDS = {
    Male: words('m male man mannelijk mannetje mannelijke ram reu kater buck boar stud beer bok hengst haan masculin 10 ♂ jongen'),
    Female: words('f v female vrouw vrouwelijk vrouwtje vrouwelijke voedster teef poes doe sow bitch zeug geit merrie hen femelle feminin 01 ♀ meisje'),
    Intersex: words('intersex intersekse intersexe'),
    Mixed: words('mixed gemengd groep mixte'),
    Unknown: words('unknown onbekend onb inconnu inconnue unsexed u 001 geen'),
};
const STATUS_WORDS = {
    Pet: words('pet huisdier compagnie animaldecompagnie'),
    Growout: words('growout opfok growingout holdback encroissance'),
    Breeder: words('breeder fokdier fok breeding active actief actif reproducteur reproductrice'),
    Available: words('available beschikbaar tekoop forsale disponible avendre'),
    Booked: words('booked reserved gereserveerd reserve'),
    Retired: words('retired gepensioneerd metpensioen pensioen retraite'),
    Deceased: words('deceased dead died overleden dood gestorven decede decedee mort'),
    Culled: words('culled geruimd euthanized geeuthanaseerd'),
    Rehomed: words('rehomed sold verkocht herplaatst geplaatst weg vendu vendue replace'),
    Unknown: words('unknown onbekend inconnu'),
};
const findWord = (lists, value) => Object.keys(lists).find((option) => simplify(option) === value || lists[option].includes(value)) || '';

/** One field (or '') per column. `remembered` holds earlier choices: { simplified header: field }. */
export const guessColumns = (headers, remembered = {}) => {
    const used = new Set();
    const claim = (field) => {
        if (!field || (used.has(field) && !REPEATABLE.includes(field))) return '';
        used.add(field);
        return field;
    };
    const names = headers.map(simplify);
    // Earlier choices go first, so a guess never takes a field away from them.
    const chosen = names.map((name) => (name && Object.prototype.hasOwnProperty.call(remembered, name) ? { field: claim(IMPORT_FIELDS.includes(remembered[name]) ? remembered[name] : '') } : null));
    return names.map((name, i) => (chosen[i] ? chosen[i].field : claim(name && Object.keys(COLUMN_NAMES).find((field) => COLUMN_NAMES[field].includes(name)))));
};

/** What a value in a gender, status or species column probably means, or ''. */
export const guessValue = (field, value, speciesNames = []) => {
    const text = simplify(value);
    if (!text) return '';
    if (field === 'gender') return findWord(GENDER_WORDS, text);
    if (field === 'status') return findWord(STATUS_WORDS, text);
    // speciesNames: [{ name, label }]
    const exact = speciesNames.find(({ name, label }) => [name, label].some((known) => simplify(known) === text));
    const similar = speciesNames.filter(({ name, label }) => text.length > 3 && [name, label].some((known) => simplify(known).includes(text) || text.includes(simplify(known))));
    return exact?.name || (similar.length === 1 ? similar[0].name : '');
};

export const distinctValues = (rows, column) => [...new Set(rows.map((row) => row[column]).filter(Boolean))];

const STORAGE_KEY = 'ct_import_choices';
export const loadChoices = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return { columns: saved?.columns || {}, values: saved?.values || {}, species: saved?.species || '' };
    } catch { return { columns: {}, values: {}, species: '' }; }
};
export const saveChoices = ({ headers, columns, values, species }) => {
    const saved = loadChoices();
    headers.forEach((header, i) => { if (simplify(header)) saved.columns[simplify(header)] = columns[i] || ''; });
    Object.entries(values).forEach(([field, map]) => { saved.values[field] = { ...saved.values[field], ...map }; });
    if (species) saved.species = species;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); } catch { /* storage full or off: only the memory is lost */ }
};
