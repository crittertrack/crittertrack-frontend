import React from 'react';
import { getDateLocale } from '../../../../utils/dateLocale';
import { PawPrint, List } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { linkableOffspring, linkOffspring, unlinkOffspring } from '../litterFormModel';
import { SectionTitle, cardClass, secondaryBtn } from '../fields';
import CreatePlaceholdersCard from './CreatePlaceholdersCard';
import { getLitterFieldLabel, isEggLayingSpecies } from '../../../../utils/litterSpeciesPresentation';
import { valueLabel } from '../../../../utils/valueLabel';

const animalLabel = (a) =>
    `${a.prefix ? `${a.prefix} ` : ''}${a.name}${a.suffix ? ` ${a.suffix}` : ''} - ${a.id_public} (${valueLabel(a.gender)}${a.birthDate ? `, ${new Date(a.birthDate).toLocaleDateString(getDateLocale())}` : ''})`;

export default function OffspringSection({
    form, setForm, myAnimals, animalsLoaded, linkedCounts, createCounts, setCreateCounts, takenIds,
    isEdit = false, species = '', speciesOptions = [],

}) {
    const { t } = useTranslation();
    const eggLaying = isEggLayingSpecies(species, speciesOptions);
    const birthDateLabel = getLitterFieldLabel('birthDate', species, t('litters.dates.birthDate'), speciesOptions);
    const hasParents = !!(form.sireId_public && form.damId_public);
    const candidates = linkableOffspring(myAnimals, form, takenIds);
    const linkedCount = form.linkedOffspringIds?.length || 0;

    const toggle = (animal, checked) => {
        if (!checked) return setForm(fd => unlinkOffspring(fd, animal.id_public));
        const result = linkOffspring(form, animal);
        if (result.needsConfirm) {
            const { animalDate, litterDate } = result.needsConfirm;
            const ok = window.confirm(t('litters.offspring.confirmDate', { animalDate, litterDate }));
            if (!ok) return undefined;
            return setForm(linkOffspring(form, animal, { acceptDateChange: true }).form);
        }
        return setForm(result.form);
    };

    if (!hasParents) {
        return (
            <div className="space-y-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-300 shrink-0"><PawPrint size={24} /></div>
                    <div><h1 className="text-xl font-semibold text-gray-900 dark:text-dark-text">{t('litters.offspring.title')}</h1><p className="text-sm text-gray-500 dark:text-dark-text-muted">{t('litters.offspring.desc')}</p></div>
                </div>
                <div className={cardClass}>
                    <p className="text-sm text-gray-500 dark:text-dark-text-muted">{t('litters.offspring.needParents')}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4 sm:space-y-5">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-300 shrink-0"><PawPrint size={24} /></div>
                <div><h1 className="text-xl font-semibold text-gray-900 dark:text-dark-text">{t('litters.offspring.title')}</h1><p className="text-sm text-gray-500 dark:text-dark-text-muted">{t('litters.offspring.desc')}</p></div>
            </div>
            <div className={cardClass}>
                <p className="text-sm text-gray-500 dark:text-dark-text-muted bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-lg px-3 py-2">{t('litters.offspring.laterNote')}</p>
                <p className="text-xs text-gray-500 dark:text-dark-text-muted">{eggLaying ? t('litters.offspring.howToEgg') : t('litters.offspring.howTo')}</p>
                {form.birthDate ? null : <p className="text-xs italic text-gray-500 dark:text-dark-text-muted">{t('litters.offspring.needDate', { label: birthDateLabel.toLowerCase() })}</p>}
                {form.birthDate && <CreatePlaceholdersCard form={form} linkedCounts={linkedCounts} createCounts={createCounts} setCreateCounts={setCreateCounts} />}
                <div className="flex gap-2">
                    <button type="button" className={secondaryBtn} onClick={() => { setForm(fd => ({ ...fd, maleCount: (parseInt(fd.maleCount,10)||0)+1 })); setCreateCounts(c => ({ ...c, males: (parseInt(c?.males,10)||0)+1 })); }}>{t('litters.offspring.addMale')}</button>
                    <button type="button" className={secondaryBtn} onClick={() => { setForm(fd => ({ ...fd, femaleCount: (parseInt(fd.femaleCount,10)||0)+1 })); setCreateCounts(c => ({ ...c, females: (parseInt(c?.females,10)||0)+1 })); }}>{t('litters.offspring.addFemale')}</button>
                </div>
                <p className="text-xs font-semibold text-cyan-600 dark:text-cyan-400">{t('litters.offspring.total', { count: linkedCount + (createCounts?.males || 0) + (createCounts?.females || 0) + (createCounts?.unknown || 0) })}</p>
            </div>
            <div className={cardClass}>
                <SectionTitle title={t('litters.offspring.listTitle')} icon={List} iconBg="bg-cyan-100" iconColor="text-cyan-600" description={t('litters.offspring.listDesc')} />
                {!animalsLoaded ? <p className="text-sm text-gray-500">{t('litters.offspring.loading')}</p> : (candidates.length === 0 && linkedCount === 0) ? (
                    <div className="flex flex-col items-center gap-3 py-6 text-center">
                        <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-300"><PawPrint size={24} /></div>
                        <p className="text-sm text-gray-500 dark:text-dark-text-muted">{t('litters.offspring.empty')}</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <div className="space-y-1 min-w-[320px]">
                            {candidates.map(animal => (
                                <label key={animal.id_public} className="flex items-center gap-2 p-2 rounded cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-surface border-b border-gray-100 dark:border-dark-border">
                                    <input type="checkbox" className="h-4 w-4" checked={!!form.linkedOffspringIds?.includes(animal.id_public)} onChange={(e) => toggle(animal, e.target.checked)} />
                                    <span className="text-sm text-gray-800 dark:text-dark-text">{animalLabel(animal)}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                )}
                {form.linkedOffspringIds?.length > 0 && <p className="text-xs font-semibold text-green-600">{t('litters.offspring.linked', { count: form.linkedOffspringIds.length })}</p>}
            </div>
        </div>
    );
}
