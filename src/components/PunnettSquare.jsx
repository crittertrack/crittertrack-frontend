import React from 'react';
import { useTranslation } from 'react-i18next';

const PunnettSquare = ({ square, offspringResults, species }) => {
    const { t } = useTranslation();
    if (square?.reason) {
        const message = square.reason === 'too_many_loci'
            ? t('punnett.tooManyLoci', { max: square.maxLoci, cells: 2 ** square.maxLoci, count: square.locusCount })
            : square.reason === 'possible_hets'
                ? t('punnett.possibleHets')
                : t('punnett.unavailable');
        return <p role="status" className="rounded-lg bg-white p-4 text-sm text-gray-700 dark:bg-dark-card-bg dark:text-dark-text-secondary">{message}</p>;
    }

    const genotypeOutcomes = new Map();
    offspringResults.forEach(outcome => {
        outcome.genotypes.forEach(genotype => {
            genotypeOutcomes.set(
                square.loci.map(locus => genotype[locus] || '').join('|'),
                outcome
            );
        });
    });

    const getDisplayPhenotype = (outcome) => species === 'Ball Python'
        ? [outcome.phenotype, ...(outcome.carriers || []).map(carrier => t('punnett.het', { name: carrier }))].filter(Boolean).join(' ')
        : outcome.phenotype || (outcome.carriers || []).map(carrier => t('punnett.carrier', { name: carrier })).join(', ');

    return (
        <div>
            <p className="mb-3 text-sm text-gray-700 dark:text-dark-text-secondary">
                {t('punnett.intro')}
            </p>
            <div className="overflow-auto rounded-lg bg-white dark:bg-dark-card-bg">
                <table className="w-full border-collapse text-center" aria-label={t('punnett.tableLabel')}>
                    <caption className="sr-only">{t('punnett.caption', { loci: square.loci.join(', ') })}</caption>
                    <thead>
                        <tr>
                            <th className="sticky left-0 z-10 border border-indigo-200 bg-indigo-100 p-2 text-xs dark:border-indigo-700 dark:bg-indigo-900/40 dark:text-dark-text-secondary">
                                {t('punnett.corner')}
                            </th>
                            {square.sireGametes.map((gamete, index) => (
                                <th key={`${gamete.label}-${index}`} scope="col" className="min-w-32 border border-indigo-200 bg-indigo-100 p-2 text-xs font-mono dark:border-indigo-700 dark:bg-indigo-900/40 dark:text-dark-text">
                                    {gamete.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {square.damGametes.map((damGamete, row) => (
                            <tr key={`${damGamete.label}-${row}`}>
                                <th scope="row" className="sticky left-0 z-10 min-w-32 border border-indigo-200 bg-indigo-100 p-2 text-xs font-mono dark:border-indigo-700 dark:bg-indigo-900/40 dark:text-dark-text">
                                    {damGamete.label}
                                </th>
                                {square.cells[row].map((cell, column) => {
                                    const outcome = genotypeOutcomes.get(square.loci.map(locus => cell.genotype[locus]).join('|'));
                                    const phenotype = outcome ? getDisplayPhenotype(outcome) : t('punnett.unmatched');
                                    return (
                                        <td key={`${row}-${column}`} className="min-w-32 border border-indigo-200 p-2 align-top dark:border-indigo-700">
                                            <div className="font-semibold text-gray-900 dark:text-dark-text">{phenotype}</div>
                                            <div className="mt-1 break-words font-mono text-xs text-gray-600 dark:text-dark-text-muted">
                                                {square.loci.map(locus => cell.genotype[locus]).join(' · ')}
                                            </div>
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-2" aria-label={t('punnett.ratios')}>
                {offspringResults.map(outcome => (
                    <span key={`${outcome.phenotype}-${(outcome.carriers || []).join(',')}`} className="rounded-full bg-white px-3 py-1 text-sm text-gray-800 dark:bg-dark-card-bg dark:text-dark-text">
                        <span className="font-semibold">{getDisplayPhenotype(outcome)}</span>: {outcome.percentage}%
                    </span>
                ))}
            </div>
        </div>
    );
};

export default PunnettSquare;
