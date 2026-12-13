import i18n from '../i18n';

const getSpeciesNamesForLocale = (resourceKey) => {
    const language = i18n.resolvedLanguage || i18n.language;
    const names = i18n.getResource(language, 'translation', resourceKey);
    return names && typeof names === 'object' ? names : {};
};

export const getLocalizedSpeciesName = (species) => {
    if (!species) return species;
    return getSpeciesNamesForLocale('speciesNames')[species] || species;
};

export const getSpeciesDisplayName = (species) => {
    if (!species) return species;
    const localizedName = getSpeciesNamesForLocale('speciesNamesPlural')[species];
    if (localizedName) return localizedName;

    const displayNames = {
        'Fancy Mouse': 'Fancy Mice',
        'Mouse': 'Fancy Mice', // Backwards compatibility
        'Fancy Rat': 'Fancy Rats',
        'Rat': 'Fancy Rats', // Backwards compatibility
        'Russian Dwarf Hamster': 'Russian Dwarf Hamsters',
        'Campbells Dwarf Hamster': 'Campbells Dwarf Hamsters',
        'Roborovski Dwarf Hamster': 'Roborovski Dwarf Hamsters',
        'Chinese Dwarf Hamster': 'Chinese Dwarf Hamsters',
        'Gerbil': 'Gerbils',
        'Mastomys': 'Mastomys',
        'Syrian Hamster': 'Syrian Hamsters',
        'Hamster': 'Hamsters', // Backwards compatibility
        'Guinea Pig': 'Guinea Pigs'
    };
    return displayNames[species] || species;
};

// Map species to their latin names for display
export const getSpeciesLatinName = (species) => {
    const latinNames = {
        'Fancy Mouse': 'Mus musculus',
        'Mouse': 'Mus musculus',
        'Fancy Rat': 'Rattus norvegicus',
        'Rat': 'Rattus norvegicus',
        'Russian Dwarf Hamster': 'Phodopus sungorus',
        'Campbells Dwarf Hamster': 'Phodopus campbelli',
        'Roborovski Dwarf Hamster': 'Phodopus roborovskii',
        'Chinese Dwarf Hamster': 'Cricetulus griseus',
        'Gerbil': 'Meriones unguiculatus',
        'Mastomys': 'Mastomys natalensis',
        'Syrian Hamster': 'Mesocricetus auratus',
        'Guinea Pig': 'Cavia porcellus'
    };
    return latinNames[species] || null;
};
