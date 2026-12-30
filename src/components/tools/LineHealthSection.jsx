import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';
import HealthFillIn from './HealthFillIn';
import { Bar, Section, Table, Tile, percent } from './lineReportParts';
import { formatAgeParts } from '../../utils/ageLabel';
import { MIN_FOR_CERTAIN, shareOf } from '../../utils/healthCategories';

const YEAR = 365.25;
const MONTH = YEAR / 12;
const ageLabel = (total) => {
    const years = Math.floor(total / YEAR);
    const months = Math.floor((total - years * YEAR) / MONTH);
    return formatAgeParts({ years, months, days: Math.floor(total - years * YEAR - months * MONTH) });
};

/** Illness and death in a breeding line. Only the owner of the animals gets this data. */
const LineHealthSection = ({ health, line, species, allAnimals, animal, onSaved }) => {
    const { t } = useTranslation();
    const [filling, setFilling] = useState(false);
    const text = (key, values) => t(`lineReport.health.${key}`, allAnimals ? { ...values, context: 'all' } : values);
    const label = (category) => t(`healthCategories.${category}`);
    const note = 'text-sm text-gray-600 dark:text-dark-text-secondary';
    const { illnesses, known, total, silent, beforeWeaning, culledOther, parents } = health;
    const most = Math.max(0, ...illnesses.map((i) => i.count));
    const missing = ['noNews', 'deathUnknown', 'reasonMissing'].filter((key) => silent[key] > 0);

    return (
        <Section id="health" title={t('lineReport.health.title')} hint={t('lineReport.health.hint')}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Tile label={t('lineReport.health.age')} value={health.averageAgeDays === null ? '–' : ageLabel(health.averageAgeDays)} note={health.averageAgeDays === null ? t('lineReport.health.ageFew') : t('lineReport.health.ageOver', { count: health.ageAnimals })} />
                <Tile label={t('lineReport.health.lostEarly')} value={beforeWeaning.deceased} />
                <Tile label={t('lineReport.health.culledEarly')} value={beforeWeaning.culled} />
            </div>

            <p className="mt-4 mb-2 text-sm text-gray-800 dark:text-dark-text">
                {t('lineReport.health.base', { known, total })} {known < 10 && t('lineReport.health.few')}
                {known >= 10 && known < MIN_FOR_CERTAIN && <span className="inline-flex items-start gap-1"><AlertTriangle size={16} className="flex-shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />{t('lineReport.health.small')}</span>}
            </p>
            {illnesses.length === 0 ? <p className={note}>{t('lineReport.health.none')}</p> : (
                <Table head={[t('lineReport.health.illness'), t('lineReport.health.animals'), '', t('lineReport.health.share')]}>
                    {illnesses.map((i) => (
                        <tr key={i.category}>
                            <td className="py-2 pr-3">{label(i.category)}</td>
                            <td className="py-2 pr-3 tabular-nums">{i.count}</td>
                            <td className="py-2 pr-3 w-2/5"><Bar value={i.count} max={most} title={`${label(i.category)}: ${i.count}`} /></td>
                            <td className="py-2 pr-3 tabular-nums">{percent(shareOf(i.count, known))}</td>
                        </tr>
                    ))}
                </Table>
            )}
            {culledOther.length > 0 && <p className={`mt-2 ${note}`}>{t('lineReport.health.culledOther', { list: culledOther.map((c) => `${label(c.category)} (${c.count})`).join(', ') })}</p>}
            {missing.length > 0 && <p className={`mt-2 ${note}`}>{t('lineReport.health.silent', { count: total - known, list: missing.map((key) => t(`lineReport.health.${key}`, { count: silent[key] })).join(', ') })}</p>}

            {(health.todo > 0 || filling) && (
                <div className="mt-4">
                    <p className="text-sm text-gray-800 dark:text-dark-text">
                        {health.todo > 0 && t('lineReport.health.todo', { count: health.todo })} <button type="button" aria-expanded={filling} onClick={() => setFilling((v) => !v)} className="font-medium underline">{t(filling ? 'lineReport.health.close' : 'lineReport.health.fillIn')}</button>
                    </p>
                    {filling && <HealthFillIn line={line} species={species} onSaved={onSaved} />}
                </div>
            )}

            {parents.length > 0 && (
                <div className="mt-6">
                    <h3 className="font-semibold text-gray-800 dark:text-dark-text">{t('lineReport.health.parents')}</h3>
                    <p className={note}>{text('parentsHint')}</p>
                    <Table head={[t('lineReport.health.parent'), t('lineReport.health.offspring')]}>
                        {parents.map((p) => (
                            <tr key={p.id_public}>
                                <td className="py-2 pr-3 align-top">{animal(p.id_public)}</td>
                                <td className="py-2 pr-3">
                                    {p.illnesses.map((i) => {
                                        const share = shareOf(i.count, p.known);
                                        return <span key={i.category} className="block">{t('lineReport.health.of', { illness: label(i.category), number: i.count, known: p.known })}{share !== null && ` (${percent(share)})`}</span>;
                                    })}
                                    {p.known >= 10 && p.known < MIN_FOR_CERTAIN && <span className="block text-xs text-amber-700 dark:text-amber-400">{t('lineReport.health.small')}</span>}
                                    {p.offspring > p.known && <span className="block text-xs text-gray-600 dark:text-dark-text-secondary">{t('lineReport.health.others', { count: p.offspring - p.known })}</span>}
                                </td>
                            </tr>
                        ))}
                    </Table>
                    {health.parentCount > parents.length && <p className={`mt-2 ${note}`}>{t('lineReport.health.moreParents', { shown: parents.length, total: health.parentCount })}</p>}
                </div>
            )}
        </Section>
    );
};

export default LineHealthSection;
