
import React from 'react';
import {
    ChartNoAxesColumnIncreasing,
    Baby,
    Frown,
    HeartCrack,
    Milk
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { n } from '../litterFormModel';

import {
    setSexCount,
    setStillbornSex,
    setLossSex,
    setCullSex,
    setWeanedSex,
    toggleExtractStillborn,
    toggleExtractLosses
} from '../litterFormModel';

import { FieldRow, NumberInput } from '../fields';

import {
    getLitterFieldLabel,
    isEggLayingSpecies
} from '../../../../utils/litterSpeciesPresentation';

const ReadOnlyTotal = ({ label, value, hint }) => (
    <FieldRow label={label} hint={hint}>
        <input
            type="number"
            readOnly
            value={value ?? 0}
            className="w-full h-[40px] px-3 py-2 text-sm rounded-lg border border-[#D0D9E6] bg-white dark:bg-dark-surface text-gray-800 dark:text-dark-text cursor-not-allowed font-semibold focus:outline-none"
        />
    </FieldRow>
);

const CardHeader = ({ icon: Icon, iconBg, title, subtitle }) => (
    <div className="flex items-start gap-3">
        <div className={`shrink-0 w-10 h-10 rounded-full ${iconBg} flex items-center justify-center text-[#111B35]`}>
            <Icon size={20} />
        </div>

        <div>
            <h3 className="text-[16px] font-bold text-[#111B35] dark:text-dark-text">
                {title}
            </h3>
            <p className="text-[13px] text-[#7284A3] dark:text-dark-text-muted">
                {subtitle}
            </p>
        </div>
    </div>
);

const cardClass =
    'bg-white dark:bg-dark-card-bg rounded-[13px] border border-gray-100 dark:border-dark-border shadow-sm p-5 space-y-4';

const inputClass =
    'w-full h-[40px] px-3 py-2 text-sm rounded-lg border border-[#D0D9E6] bg-white dark:bg-dark-surface text-gray-800 dark:text-dark-text focus:outline-none focus:ring-2 focus:ring-[#9CE4EC]';

export default function StatsSection({
    form,
    setForm,
    setField,
    linkedCounts,
    warnings,
    species = '',
    speciesOptions = []
}) {
    const { t } = useTranslation();
    const minFor = (gender) => linkedCounts[gender] || 0;

    const belowLinked = (gender, value) =>
        minFor(gender) > 0 && (value || 0) < minFor(gender);

    const eggLaying = isEggLayingSpecies(species, speciesOptions);

    const bornTitle = eggLaying ? t('litters.stats.eggBornTitle') : t('litters.stats.bornTitle');
    const bornSubtitle = eggLaying ? t('litters.stats.eggBornDesc') : t('litters.stats.bornDesc');
    const nonViableTitle = eggLaying ? t('litters.stats.eggStillTitle') : t('litters.stats.stillTitle');
    const nonViableSubtitle = eggLaying ? t('litters.stats.eggStillDesc') : t('litters.stats.stillDesc');
    const lossesTitle = t('litters.stats.lossTitle');
    const lossDescription = eggLaying ? t('litters.stats.eggLossDesc') : t('litters.stats.lossDesc');
    const independentTitle = eggLaying ? t('litters.stats.eggWeanTitle') : t('litters.stats.weanTitle');
    const independentDescription = eggLaying ? t('litters.stats.eggWeanDesc') : t('litters.stats.weanDesc');

    return (
        <div className="space-y-3">

            {/* BORN */}
            <div className="flex items-center gap-4 mb-[18px]">
                <div className="w-[46px] h-[46px] rounded-full bg-[#F8D4FA] flex items-center justify-center text-[#111B35] shrink-0">
                    <ChartNoAxesColumnIncreasing size={22} />
                </div>

                <div>
                    <h1 className="text-[22px] font-bold text-[#111B35] dark:text-dark-text">
                        {t('litters.stats.countsTitle')}
                    </h1>
                    <p className="text-[14px] text-[#7284A3] dark:text-dark-text-muted">
                        {eggLaying
                            ? t('litters.stats.eggCountsDesc')
                            : t('litters.stats.countsDesc')}
                    </p>
                </div>
            </div>

            <div className={cardClass}>
                <CardHeader
                    icon={Baby}
                    iconBg="bg-[#DFE5FF]"
                    title={bornTitle}
                    subtitle={bornSubtitle}
                />

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <ReadOnlyTotal
                        label={getLitterFieldLabel(
                            'litterSizeBorn',
                            species,
                            t('litters.stats.totalBorn'),
                            speciesOptions
                        )}
                        value={form.litterSizeBorn}
                        hint={t('litters.stats.autoMFU')}
                    />

                    {[
                        ['maleCount', eggLaying ? t('litters.stats.maleHatch') : t('litters.stats.males'), 'Male'],
                        ['femaleCount', eggLaying ? t('litters.stats.femaleHatch') : t('litters.stats.females'), 'Female'],
                        ['unknownCount', eggLaying ? t('litters.stats.unknownHatch') : t('litters.stats.unknown'), 'Unknown']
                    ].map(([key, label, gender]) => (
                        <FieldRow
                            key={key}
                            label={label}
                            error={
                                belowLinked(gender, form[key])
                                    ? t('litters.stats.atLeast', { count: minFor(gender) })
                                    : undefined
                            }
                        >
                            <NumberInput
                                value={form[key]}
                                min={minFor(gender)}
                                onChange={(v) =>
                                    setForm(fd => setSexCount(fd, key, v))
                                }
                                placeholder={t('litters.stats.zeroPlaceholder')}
                                className={inputClass}
                            />
                        </FieldRow>
                    ))}
                </div>
            </div>

            {/* STILLBORN */}
            <div className={cardClass}>
                <CardHeader
                    icon={Frown}
                    iconBg="bg-[#B9F6E3]"
                    title={nonViableTitle}
                    subtitle={nonViableSubtitle}
                />

                <label className="flex items-start gap-2 text-sm text-[#111B35] dark:text-dark-text cursor-pointer">
                    <input
                        type="checkbox"
                        className="mt-0.5"
                        checked={!!form.extractStillbornFromTotal}
                        onChange={(e) =>
                            setForm(fd =>
                                toggleExtractStillborn(fd, e.target.checked)
                            )
                        }
                    />

                    <span>
                        <span className="font-medium">
                            {eggLaying
                                ? t('litters.stats.eggExtractStill')
                                : t('litters.stats.extractStill')}
                        </span>
                    </span>
                </label>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <ReadOnlyTotal
                        label={getLitterFieldLabel(
                            'stillbornCount',
                            species,
                            t('litters.stats.totalStill'),
                            speciesOptions
                        )}
                        value={form.stillbornCount}
                        hint={t('litters.stats.auto')}
                    />

                    {[
                        ['maleStillborn', t('litters.stats.maleStill'), t('litters.stats.maleEggStill')],
                        ['femaleStillborn', t('litters.stats.femaleStill'), t('litters.stats.femaleEggStill')],
                        ['unknownStillborn', t('litters.stats.unknownStill'), t('litters.stats.unknownEggStill')]
                    ].map(([key, label, eggLabel]) => (
                        <FieldRow
                            key={key}
                            label={
                                eggLaying ? eggLabel : label
                            }
                        >
                            <NumberInput
                                value={form[key]}
                                onChange={(v) =>
                                    setForm(fd => setStillbornSex(fd, key, v))
                                }
                                placeholder={t('litters.stats.zeroPlaceholder')}
                                className={inputClass}
                            />
                        </FieldRow>
                    ))}
                </div>
            </div>

            {/* LOSSES & CULLS */}
            <div className={cardClass}>
                <CardHeader
                    icon={HeartCrack}
                    iconBg="bg-[#FFDDE2]"
                    title={lossesTitle}
                    subtitle={lossDescription}
                />

                <label className="flex items-start gap-2 text-sm text-[#111B35] dark:text-dark-text cursor-pointer">
                    <input
                        type="checkbox"
                        className="mt-0.5"
                        checked={!!form.extractLossesFromTotal}
                        onChange={(e) =>
                            setForm(fd =>
                                toggleExtractLosses(fd, e.target.checked)
                            )
                        }
                    />

                    <span>
                        <span className="font-medium">
                            {t('litters.stats.extractLoss')}
                        </span>
                    </span>
                </label>

                {/* LOSSES */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <ReadOnlyTotal
                        label={t('litters.stats.totalLosses')}
                        value={form.lossesCount}
                        hint={t('litters.stats.auto')}
                    />

                    {[
                        ['maleLosses', t('litters.stats.maleLosses')],
                        ['femaleLosses', t('litters.stats.femaleLosses')],
                        ['unknownLosses', t('litters.stats.unknownLosses')]
                    ].map(([key, label]) => (
                        <FieldRow
                            key={key}
                            label={label}
                        >
                            <NumberInput
                                value={form[key]}
                                onChange={(v) =>
                                    setForm(fd => setLossSex(fd, key, v))
                                }
                                placeholder={t('litters.stats.zeroPlaceholder')}
                                className={inputClass}
                            />
                        </FieldRow>
                    ))}
                </div>

                {/* CULLS - always visible */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <ReadOnlyTotal
                        label={t('litters.stats.totalCulls')}
                        value={form.cullsCount}
                        hint={t('litters.stats.auto')}
                    />

                    {['maleCulls', 'femaleCulls', 'unknownCulls'].map((key) => {
                        const labelMap = { maleCulls: t('litters.stats.maleCulls'), femaleCulls: t('litters.stats.femaleCulls'), unknownCulls: t('litters.stats.unknownCulls') };
                        return (
                            <FieldRow
                                key={key}
                                label={labelMap[key]}
                            >
                                <NumberInput
                                    value={form[key]}
                                    min={0}
                                   onChange={(v) => setForm(fd => setCullSex(fd, key, v))}
                                    placeholder={t('litters.stats.zeroPlaceholder')}
                                    className={inputClass}
                                />
                            </FieldRow>
                        );
                    })}
                </div>
            </div>

            {/* WEANED / INDEPENDENT */}
            <div className={cardClass}>
                <CardHeader
                    icon={Milk}
                    iconBg="bg-[#C9F7FA]"
                    title={independentTitle}
                    subtitle={independentDescription}
                />

                {/* Fill from surviving button */}
                {form.birthDate && !form.weaningConfirmed && (form.maleCount != null || form.femaleCount != null || form.unknownCount != null) && (
                    <div className="flex items-center gap-2 mt-2">
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                const stillborn = n(form.stillbornCount);
                                const losses = n(form.lossesCount);
                                const culls = n(form.cullsCount);
                                const surviving = Math.max(0, (form.litterSizeBorn ?? 0) - stillborn - losses - culls);
                                const maleSurviving = Math.max(0, (form.maleCount ?? 0) - (form.maleStillborn ?? 0) - (form.maleLosses ?? 0) - (form.maleCulls ?? 0));
                                const femaleSurviving = Math.max(0, (form.femaleCount ?? 0) - (form.femaleStillborn ?? 0) - (form.femaleLosses ?? 0) - (form.femaleCulls ?? 0));
                                const unknownSurviving = Math.max(0, surviving - maleSurviving - femaleSurviving);
                                setForm(fd => ({
                                    ...fd,
                                    maleWeaned: maleSurviving,
                                    femaleWeaned: femaleSurviving,
                                    unknownWeaned: unknownSurviving,
                                    litterSizeWeaned: maleSurviving + femaleSurviving + unknownSurviving,
                                }));
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-dark-surface focus:outline-none focus:ring-2 focus:ring-green-400"
                            title={t('litters.stats.fillSurvivingTip')}
                        >
                            <span className="align-middle">{t('litters.stats.fillSurviving')}</span>
                        </button>
                    </div>
                )}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <ReadOnlyTotal
                        label={getLitterFieldLabel(
                            'litterSizeWeaned',
                            species,
                            t('litters.stats.totalWeaned'),
                            speciesOptions
                        )}
                        value={form.litterSizeWeaned}
                        hint={t('litters.stats.auto')}
                    />

                    {[
                        ['maleWeaned', t('litters.stats.maleWeaned'), t('litters.stats.maleFledged')],
                        ['femaleWeaned', t('litters.stats.femaleWeaned'), t('litters.stats.femaleFledged')],
                        ['unknownWeaned', t('litters.stats.unknownWeaned'), t('litters.stats.unknownFledged')]
                    ].map(([key, label, eggLabel]) => (
                        <FieldRow
                            key={key}
                            label={
                                eggLaying ? eggLabel : label
                            }
                        >
                            <NumberInput
                                value={form[key]}
                                onChange={(v) => setForm(fd => setWeanedSex(fd, key, v))}
                                placeholder={t('litters.stats.zeroPlaceholder')}
                                className={inputClass}
                            />
                        </FieldRow>
                    ))}
                </div>
            </div>

            {/* VALIDATION WARNINGS */}
            {warnings.length > 0 && (
                <div
                    role="status"
                    className="rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 text-sm text-amber-800 dark:text-amber-200"
                >
                    <p className="font-semibold">
                        {t('litters.stats.checkNumbers')}
                    </p>

                    <ul className="list-disc ml-5">
                        {warnings.map((w, index) => (
                            <li key={index}>{t(`litters.warn.${w.key}`, w.params)}</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

