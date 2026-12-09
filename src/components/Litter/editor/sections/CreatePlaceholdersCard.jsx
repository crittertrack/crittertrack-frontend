import React from 'react';
import { CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { remainingToCreate } from '../litterFormModel';
import { FieldRow, NumberInput, SectionTitle, cardClass, secondaryBtn } from '../fields';

const asCount = (v) => parseInt(v, 10) || 0;

/** "Create placeholder animals" (M1.., F1.., U1..) - only offered once the litter has a birth date. */
export default function CreatePlaceholdersCard({ form, linkedCounts, createCounts, setCreateCounts }) {
    const { t } = useTranslation();
    const remaining = remainingToCreate(form, linkedCounts);
    const hasCountInfo = asCount(form.maleCount) > 0 || asCount(form.femaleCount) > 0 || asCount(form.unknownCount) > 0;
    const toCreate = asCount(createCounts.males) + asCount(createCounts.females) + asCount(createCounts.unknown);
    const rows = [
        [t('litters.placeholders.males'), form.maleCount, linkedCounts.Male, remaining.males],
        [t('litters.placeholders.females'), form.femaleCount, linkedCounts.Female, remaining.females],
        [t('litters.placeholders.unknown'), form.unknownCount, linkedCounts.Unknown, remaining.unknown],
    ];

    return (
        <div className={cardClass}>
            <SectionTitle
                title={t('litters.placeholders.title')}
                description={t('litters.placeholders.desc')}
            />
            {!hasCountInfo ? (
                <p className="text-xs italic text-gray-500 dark:text-dark-text-muted">{t('litters.placeholders.needCounts')}</p>
            ) : (
                <div className="text-xs text-gray-600 dark:text-dark-text-secondary grid grid-cols-3 gap-3">
                    {rows.map(([label, total, linked, left]) => (
                        <div key={label} className="rounded-lg border border-gray-200 dark:border-dark-border p-2">
                            <div className="font-semibold">{label}</div>
                            <div>{t('litters.placeholders.setLinked', { set: total || 0, linked: linked || 0 })}</div>
                            <div>{t('litters.placeholders.remaining')} <span className={left > 0 ? 'font-bold' : 'font-bold text-green-600'}>{left}</span></div>
                        </div>
                    ))}
                </div>
            )}

            <div className="grid grid-cols-3 gap-3">
                {[['males', t('litters.placeholders.newMales')], ['females', t('litters.placeholders.newFemales')], ['unknown', t('litters.placeholders.newUnknown')]].map(([key, label]) => (
                    <FieldRow key={key} label={label}>
                        <NumberInput value={asCount(createCounts[key]) || null} onChange={(v) => setCreateCounts(c => ({ ...c, [key]: v ?? 0 }))} placeholder="0" />
                    </FieldRow>
                ))}
            </div>

            {remaining.total > 0 && (
                <button
                    type="button"
                    className={secondaryBtn}
                    onClick={() => setCreateCounts({ males: remaining.males, females: remaining.females, unknown: remaining.unknown })}
                >
                    {t('litters.placeholders.fillAll', { m: remaining.males, f: remaining.females, u: remaining.unknown, total: remaining.total })}
                </button>
            )}
            {hasCountInfo && remaining.total === 0 && (
                <p className="text-xs font-semibold text-green-600 flex items-center gap-1"><CheckCircle size={13} /> {t('litters.placeholders.allDone')}</p>
            )}
            {toCreate > 0 && <p className="text-xs font-semibold text-green-600">{t('litters.placeholders.willCreate', { count: toCreate })}</p>}
        </div>
    );
}
