// The normal (wild type) genotype of a locus, used when a gene is unknown for one parent.
// Species files that list the wild type first mark it with `withListedWildtypes`; for other
// loci the first uppercase homozygous combination is used, which is only right when the
// mutation is recessive.
export const getWildtypeCombination = (geneLoci, locus) => {
    const { wildtype, combinations = [] } = geneLoci?.[locus] || {};
    if (wildtype) return wildtype;
    const dominant = combinations.find(combo => {
        const [first, second] = combo.replace(/\s*\(lethal\)\s*/gi, '').split('/');
        return first && first === second && first[0] === first[0].toUpperCase();
    });
    return dominant || combinations[0] || '';
};

export const withListedWildtypes = (geneLoci) => Object.fromEntries(
    Object.entries(geneLoci).map(([locus, data]) => [locus, { wildtype: data.combinations[0], ...data }])
);
