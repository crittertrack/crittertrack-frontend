import React from 'react';
import { useTranslation } from 'react-i18next';
import { Palette, Dna, Sprout, Ruler } from 'lucide-react';
import { InfoCard, InfoItem } from './DashboardComponents';
import { formatDate } from '../../utils/dateFormatter';
import { isFieldHiddenForSpecies, getFieldLabel } from '../../utils/speciesFieldTemplates';
import themeColors from '../../utils/themeColors';
import { getAnimalPhenotypeDisplay } from '../../utils/animalPhenotypeDisplay';
import { getLocalizedLifeStage } from './utils';
import { isLethalLabel } from '../../i18n/geneText';

const FIELD_LABEL_KEYS = {
    Color: 'color',
    Morph: 'morph',
    Markings: 'markings',
    'Scale Pattern': 'scalePattern',
    'Plumage Pattern': 'plumagePattern',
    'Skin Pattern': 'skinPattern',
    Earset: 'earset',
    Coat: 'coat',
    Scalation: 'scalation',
    Plumage: 'plumage',
    Skin: 'skin',
    Coloring: 'coloring',
    'Eye Color': 'eyeColor',
    Body: 'body',
    'Body Girth': 'bodyGirth',
    'Carried Genes': 'carriedGenes',
    'Life Stage': 'lifeStage',
};

const parseJsonArrayField = (data) => {
    if (!data) return [];
    if (typeof data === 'string') {
        try {
            const parsed = JSON.parse(data);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }
    return Array.isArray(data) ? data : [];
};

export const AppearanceTabContent = ({ animal }) => {
    const { t } = useTranslation();
    const species = animal.species;
    const hidden = (field) => isFieldHiddenForSpecies(field, species);
    const label = (field, def) => {
        const fieldLabel = getFieldLabel(field, species, def);
        const key = FIELD_LABEL_KEYS[fieldLabel];
        return key ? t(`animalDetail.appearance.fields.${key}`) : fieldLabel;
    };
    const appearanceText = (key) => t(`animalDetail.appearance.${key}`);
    return (
        <div className="space-y-6">
                <InfoCard title={t('animalDetail.tabs.appearance')} icon={<Palette size={18} />}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {animal.color && <InfoItem label={label('color', 'Color')} value={animal.color} />}
                        {animal.markings && !hidden('markings') && <InfoItem label={label('markings', 'Markings')} value={animal.markings} />}
                        {animal.earset && !hidden('earset') && <InfoItem label={label('earset', 'Earset')} value={animal.earset} />}
                        {animal.coat && !hidden('coat') && <InfoItem label={label('coat', 'Coat')} value={animal.coat} />}
                        {animal.eyeColor && <InfoItem label={appearanceText('fields.eyeColor')} value={animal.eyeColor} />}
                        {animal.body && <InfoItem label={appearanceText('fields.body')} value={animal.body} />}
                        {animal.carrierTraits && <InfoItem label={appearanceText('fields.carriedGenes')} value={animal.carrierTraits} />}
                    </div>
                </InfoCard>
                <InfoCard title={appearanceText('geneticInfo')} icon={<Dna size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    {(() => {
                        const { phenotype, carriers, possibleCarriers } = getAnimalPhenotypeDisplay(animal);
                        return (
                            <div className="space-y-3">
                                {phenotype && (
                                    <InfoItem label={appearanceText('phenotype')}>
                                        <span className={isLethalLabel(phenotype) ? 'text-red-600 dark:text-red-400 font-semibold' : ''}>{phenotype}</span>
                                    </InfoItem>
                                )}
                                {carriers.length > 0 && (
                                    <InfoItem label={appearanceText('fields.carriedGenes')} value={carriers.join(', ')} />
                                )}
                                {possibleCarriers && possibleCarriers.length > 0 && (
                                    <InfoItem label={appearanceText('possibleCarriedGenes')} value={possibleCarriers.join(', ')} />
                                )}
                                <InfoItem label={appearanceText('genotype')}>
                                    <span className="font-mono text-sm break-all">{animal.geneticCode || appearanceText('notSpecified')}</span>
                                </InfoItem>
                            </div>
                        );
                    })()}
                </InfoCard>
                <InfoCard title={label('lifeStage', 'Life Stage')} icon={<Sprout size={18} />}>
                    <p className="text-gray-700 dark:text-dark-text">{getLocalizedLifeStage(animal.lifeStage, t) || appearanceText('notSpecified')}</p>
                </InfoCard>
                {(() => {
                    const growthRecords = parseJsonArrayField(animal.growthRecords);
                    const sorted = [...growthRecords].sort((a, b) => new Date(a.date) - new Date(b.date));
                    const weights = sorted.map(r => parseFloat(r.weight) || 0).filter(w => w > 0);
                    if (weights.length < 1) return null;

                    const width = 500;
                    const height = 250;
                    const margin = { top: 20, right: 30, bottom: 50, left: 70 };
                    const graphWidth = width - margin.left - margin.right;
                    const graphHeight = height - margin.top - margin.bottom;

                    const minWeight = Math.min(...weights);
                    const maxWeight = Math.max(...weights);
                    const weightPadding = (maxWeight - minWeight) * 0.1 || 5;
                    const weightChartMin = Math.max(0, minWeight - weightPadding);
                    const weightChartMax = maxWeight + weightPadding;
                    const weightRange = weightChartMax - weightChartMin;

                    const weightPoints = sorted.map((record, idx) => ({
                        x: margin.left + (idx / Math.max(1, sorted.length - 1)) * graphWidth,
                        y: margin.top + graphHeight - ((parseFloat(record.weight) - weightChartMin) / weightRange) * graphHeight,
                        ...record
                    }));

                    const weightPathData = weightPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

                    return (
                        <>
                            <InfoCard title={appearanceText('measurementHistory')} icon={<Ruler size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                                <div className="space-y-3 max-h-96 overflow-y-auto">
                                    {growthRecords.length > 0 ? growthRecords.map((rec, i) => (
                                        <div key={i} className="p-3 bg-gray-50 dark:bg-dark-surface rounded-md border-l-4 border-blue-300">
                                            <p className="font-semibold text-gray-900 dark:text-dark-text mb-2">{formatDate(rec.date)}</p>
                                            <div className="grid grid-cols-2 gap-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                                                {rec.weight && (
                                                    <div><span className="font-medium">{appearanceText('fields.weight')}:</span> {rec.weight}{animal.measurementUnits?.weight || 'g'}</div>
                                                )}
                                                {rec.length && (
                                                    <div><span className="font-medium">{appearanceText('fields.length')}:</span> {rec.length}{animal.measurementUnits?.length || 'cm'}</div>
                                                )}
                                                {rec.height && (
                                                    <div><span className="font-medium">{appearanceText('fields.heightAtWithers')}:</span> {rec.height}cm</div>
                                                )}
                                                {rec.chestGirth && (
                                                    <div><span className="font-medium">{label('chestGirth', 'Chest Girth')}:</span> {rec.chestGirth}cm</div>
                                                )}
                                                {rec.bcs && (
                                                    <div><span className="font-medium">{appearanceText('fields.bodyCondition')}:</span> {rec.bcs}</div>
                                                )}
                                            </div>
                                            {rec.notes && (
                                                <p className="mt-2 text-xs text-gray-600 dark:text-dark-text-secondary italic">{appearanceText('note')}: {rec.notes}</p>
                                            )}
                                        </div>
                                    )) : (
                                        <p className="text-sm text-gray-400 dark:text-dark-text-muted">{appearanceText('noMeasurementsRecorded')}</p>
                                    )}
                                </div>
                            </InfoCard>
                            <InfoCard title={appearanceText('weightGrowthCurve')} icon={<Ruler size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                                <svg width="100%" height="300" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet">
                                    {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                                        const y = margin.top + graphHeight * (1 - ratio);
                                        const axisLabel = (weightChartMin + weightRange * ratio).toFixed(1);
                                        return (
                                            <g key={`grid-${i}`}>
                                                <line x1={margin.left} y1={y} x2={width - margin.right} y2={y} stroke="#e5e7eb" strokeWidth="1" strokeDasharray="4" />
                                                <text x={margin.left - 12} y={y} textAnchor="end" dy="0.3em" fontSize="11" fill="#6b7280">{axisLabel}</text>
                                            </g>
                                        );
                                    })}
                                    <line x1={margin.left} y1={height - margin.bottom} x2={width - margin.right} y2={height - margin.bottom} stroke="#1f2937" strokeWidth="2" />
                                    <text x={margin.left + graphWidth / 2} y={height - 8} textAnchor="middle" fontSize="12" fill="#1f2937" fontWeight="600">{appearanceText('date')}</text>
                                    {weightPoints.map((p, i) => (
                                        i % Math.max(1, Math.floor(weightPoints.length / 5)) === 0 && (
                                            <text key={`date-${i}`} x={p.x} y={height - margin.bottom + 25} textAnchor="middle" fontSize="10" fill="#6b7280">
                                                {formatDate(p.date)}
                                            </text>
                                        )
                                    ))}
                                    <path d={weightPathData} fill="none" stroke={themeColors['info-blue']} strokeWidth="2" />
                                    {weightPoints.map((p, i) => (
                                        <circle key={`point-${i}`} cx={p.x} cy={p.y} r="5" fill={themeColors['info-blue']} stroke="#fff" strokeWidth="2">
                                            <title>{`${appearanceText('date')}: ${formatDate(p.date)}\n${appearanceText('fields.weight')}: ${p.weight} ${animal.measurementUnits?.weight || 'g'}`}</title>
                                        </circle>
                                    ))}
                                </svg>
                            </InfoCard>
                        </>
                    );
                })()}
            </div>
    );
};