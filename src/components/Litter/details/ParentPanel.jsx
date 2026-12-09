import React, { useEffect, useState } from 'react';
import apiClient from '../../../utils/apiClient';
import { useTranslation } from 'react-i18next';
import { Mars, Venus, SquareArrowOutUpRight } from 'lucide-react';
import { formatDate, calculateBreedingAge } from '../../../utils/dateFormatter';
import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import { breedingLineBgStyle, hideRedundantLegacyLines, sortLinesGradientFirst } from '../../../utils/breedingLineColor';
import { dayOf, varietyOf } from './helpers';
import { Muted } from './ui';

const Line = ({ label, children }) => (
    <div className="text-sm leading-snug">
        <span className="text-gray-500 dark:text-dark-text-muted">{label}: </span>
        <span className="text-gray-900 dark:text-dark-text">{children}</span>
    </div>
);

const codeText = (code) => (typeof code === 'string' && code.trim() ? code : null);

/** Age of the parent on the mating date, or null if either date is missing. */
const ageAtMating = (animal, matingDate) => {
    if (!animal?.birthDate || !matingDate) return null;
    const born = dayOf(animal.birthDate);
    const mated = dayOf(matingDate);
    if (!born || !mated || mated < born) return null;
    return calculateBreedingAge(animal.birthDate, matingDate);
};

export default function ParentPanel({
    role, animal, fallbackId, matingDate, onView, breedingLineDefs = [], animalBreedingLines = {},
}) {
    const { t } = useTranslation();
    const NA = <Muted>{t('litters.details.common.notRecorded')}</Muted>;
    const roleLabel = t(`litters.details.parent.${role.toLowerCase()}`, { defaultValue: role });
    const isSire = role === 'Sire';
    const id = animal?.id_public || fallbackId || null;
    // The litter overview payload / list preview can omit the parent's genetic code, so fetch it
    // when missing instead of showing a false "Not recorded" while it is still loading.
    const litterCode = codeText(animal?.geneticCode || animal?.genetic_code);
    const [fetchedCode, setFetchedCode] = useState(null);
    const [codeLoading, setCodeLoading] = useState(false);
    useEffect(() => {
        setFetchedCode(null);
        if (litterCode || !id) { setCodeLoading(false); return undefined; }
        let cancelled = false;
        setCodeLoading(true);
        apiClient.get(`/animals/any/${encodeURIComponent(id)}`)
            .then(res => {
                if (cancelled) return;
                setFetchedCode(codeText(res?.data?.geneticCode || res?.data?.genetic_code));
            })
            .catch(error => { if (!cancelled) console.error('Error fetching parent genetic code:', error); })
            .finally(() => { if (!cancelled) setCodeLoading(false); });
        return () => { cancelled = true; };
    }, [id, litterCode]);
    const geneticCode = litterCode || fetchedCode;
    const img = animal?.imageUrl || animal?.photoUrl || null;
    const Icon = isSire ? Mars : Venus;
    const iconClass = isSire ? 'text-primary' : 'text-accent';

    const assigned = (id && animalBreedingLines[id]) || [];
    const lines = sortLinesGradientFirst(hideRedundantLegacyLines(
        breedingLineDefs.filter(l => assigned.includes(l.id) && l.name && l.enabled !== false)
    ));
    const variety = varietyOf(animal);
    const age = ageAtMating(animal, matingDate);
    const coi = animal?.inbreedingCoefficient;
    const open = () => id && onView && onView(animal || { id_public: id });

    return (
        <section data-testid={`parent-${role.toLowerCase()}`} className="rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card-bg p-4 flex flex-col relative">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-gray-500 dark:text-dark-text-muted">
                    <Icon size={14} strokeWidth={2.5} className={iconClass} /> {roleLabel.toLocaleUpperCase()}
                </div>
                {id && (
                    <button
                        type="button"
                        onClick={open}
                        title={t('litters.details.parent.open', { role: roleLabel.toLocaleLowerCase() })}
                        aria-label={t('litters.details.parent.open', { role: roleLabel.toLocaleLowerCase() })}
                        className="p-1 rounded-md text-gray-500 dark:text-dark-text-muted hover:bg-gray-100 dark:hover:bg-dark-surface"
                    >
                        <SquareArrowOutUpRight size={16} />
                    </button>
                )}
            </div>

            {!animal && !fallbackId ? (
                <div className="text-sm text-gray-400 dark:text-dark-text-muted py-6 text-center">{t('litters.details.parent.none', { role: roleLabel.toLocaleLowerCase() })}</div>
            ) : (
                <div className="flex flex-col sm:flex-row gap-4 flex-1">
                    <div className="shrink-0 w-full h-40 sm:w-28 sm:min-h-[8rem] sm:self-stretch rounded-lg overflow-hidden bg-gray-100 dark:bg-dark-surface flex items-center justify-center">
                        {img
                            ? <img src={img} alt="" className="w-full h-full object-cover" />
                            : <Icon size={32} className="text-gray-300 dark:text-dark-text-muted" />}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                        <div className="font-semibold text-gray-900 dark:text-dark-text break-words">
                            {animal ? formatAnimalDisplayName(animal) : fallbackId}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-dark-text-muted absolute bottom-2 right-2">{id}</div>
                        <Line label={t('litters.details.parent.variety')}>{variety || NA}</Line>
                        <Line label={t('litters.details.parent.code')}>{geneticCode || (codeLoading ? <Muted>{t('litters.details.common.loading')}</Muted> : NA)}</Line>
                        <Line label={t('litters.details.parent.born')}>{animal?.birthDate ? formatDate(animal.birthDate) : NA}</Line>
                        <Line label={t('litters.details.parent.age')}>{age || NA}</Line>
                        <div className="text-sm leading-snug flex flex-wrap items-center gap-x-1.5 gap-y-1">
                            <span className="text-gray-500 dark:text-dark-text-muted">{t('litters.details.parent.lines')}</span>
                            {lines.length === 0 ? <Muted>{t('litters.details.common.none')}</Muted> : lines.map(l => (
                                <span key={l.id} className="inline-flex items-center gap-1 text-xs text-gray-800 dark:text-dark-text">
                                    <span className="inline-block w-2 h-2 rounded-full" style={breedingLineBgStyle(l.color)} />{l.name}
                                </span>
                            ))}
                        </div>
                        <Line label={t('litters.details.parent.coi')}>{coi !== null && coi !== undefined ? `${Number(coi).toFixed(2)}%` : NA}</Line>
                    </div>
                </div>
            )}
        </section>
    );
}
