import apiClient from '../../utils/apiClient';

// Above this the calculation could freeze the page.
const MAX_COMBINATIONS = 5000;

/**
 * Expected colours of a pair, with the same rules as the offspring calculator.
 * Returns { outcomes: [{ label, percentage }] } or { reason: 'noCode' | 'noGenetics' | 'tooMany' | 'needsMoreLoci' | 'failed' }.
 */
export const expectedColors = async (sire, dam, t) => {
    if (!sire?.geneticCode || !dam?.geneticCode) return { reason: 'noCode' };
    try {
        const { BUILT_IN_GENE_LOCI, readGeneticCode, crossOffspring, offspringLabel } = await import('../GeneticsCalculator');
        const species = sire.species === 'Natal Rats' ? 'Mastomys' : sire.species; // the calculator's own name for them
        let geneLoci = BUILT_IN_GENE_LOCI[species];
        if (!geneLoci) {
            try {
                geneLoci = (await apiClient.get(`/public/genetics/${encodeURIComponent(species)}`)).data?.geneLoci;
            } catch (error) {
                if (error.response?.status !== 404) throw error;
            }
            if (!geneLoci) return { reason: 'noGenetics' };
        }
        const parent1 = readGeneticCode(sire.geneticCode, geneLoci);
        const parent2 = readGeneticCode(dam.geneticCode, geneLoci);
        if (!Object.keys(parent1).length || !Object.keys(parent2).length) return { reason: 'noCode' };
        const { outcomes, reason } = crossOffspring({
            species, geneLoci, parent1, parent2,
            parent1PossibleHets: sire.possibleHets || [], parent2PossibleHets: dam.possibleHets || [],
            maxCombinations: MAX_COMBINATIONS,
        });
        if (reason) return { reason: reason === 'empty' ? 'noCode' : reason };
        return { outcomes: outcomes.map((outcome) => ({ label: offspringLabel(outcome, species, t) || '–', percentage: Number(outcome.percentage) })) };
    } catch (error) {
        console.error('[Trial pairs] Failed to calculate colours:', error);
        return { reason: 'failed' };
    }
};
