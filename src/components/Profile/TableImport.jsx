import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, CheckCircle, FileText, Loader2, Upload } from 'lucide-react';
import apiClient from '../../utils/apiClient';
import { formatDate } from '../../utils/dateFormatter';
import { getLocalizedSpeciesName } from '../../utils/speciesUtils';
import { valueLabel } from '../../utils/valueLabel';
import {
    GENDER_OPTIONS, IMPORT_FIELDS, STATUS_OPTIONS, distinctValues, guessColumns, guessValue, loadChoices, saveChoices,
} from '../../utils/tableImport';

const VALUE_FIELDS = ['species', 'gender', 'status'];
const MAX_VALUES = 40;
const PAGE = 50;
// Issues in which part of the row is left out; the others are only good to know.
const NOTES = ['nameFromId'];

const selectClass = 'w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg text-gray-800 dark:text-dark-text';
const primaryClass = 'bg-primary dark:bg-dark-primary hover:bg-primary-dark text-black font-bold py-2 px-4 rounded-lg shadow-sm transition flex items-center gap-2 disabled:opacity-50';
const plainClass = 'bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text font-bold py-2 px-4 rounded-lg transition disabled:opacity-50';

/** Import of animals from any CSV or Excel file: say which column is what, check, import. */
const TableImport = ({ speciesList = [], showModalMessage }) => {
    const { t } = useTranslation();
    const [file, setFile] = useState(null);
    const [table, setTable] = useState(null); // { headers, rows, sheets, sheet, tooMany }
    const [columns, setColumns] = useState([]);
    const [species, setSpecies] = useState('');
    const [values, setValues] = useState({}); // { gender: { v: 'Female' }, ... } only what the user changed
    const [dateOrder, setDateOrder] = useState('DMY');
    const [preview, setPreview] = useState(null);
    const [choices, setChoices] = useState({}); // { rowNumber: 'import' | 'skip' }
    const [onlyAttention, setOnlyAttention] = useState(false);
    const [shown, setShown] = useState(PAGE);
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState(null);

    const speciesNames = useMemo(() => speciesList.map(({ name }) => ({ name, label: getLocalizedSpeciesName(name) }))
        .sort((a, b) => a.label.localeCompare(b.label)), [speciesList]);
    const options = { species: speciesNames.map(({ name }) => name), gender: GENDER_OPTIONS, status: STATUS_OPTIONS };
    const optionLabel = (field, option) => (field === 'species' ? getLocalizedSpeciesName(option) : valueLabel(option));
    const fieldLabel = (field) => (['sire', 'dam', 'remarksLabelled', 'breederAssignedId'].includes(field) ? t(`tableImport.fields.${field}`) : t(`changeLog.fields.${field}`));

    // What each value in the gender, status and species columns means: the choice of the user, else an earlier choice, else a guess.
    const valueRows = useMemo(() => {
        if (!table) return [];
        const remembered = loadChoices().values;
        return VALUE_FIELDS.filter((field) => columns.includes(field)).map((field) => ({
            field,
            rows: distinctValues(table.rows, columns.indexOf(field)).map((value) => ({
                value, meaning: values[field]?.[value] ?? remembered[field]?.[value] ?? guessValue(field, value, speciesNames),
            })),
        }));
    }, [table, columns, values, speciesNames]);

    const fail = (err) => showModalMessage(t('tableImport.title'), err.response?.data?.message || t('tableImport.failed'));

    const read = async (chosen, sheet) => {
        if (!chosen) return;
        setBusy(true);
        setPreview(null);
        setResult(null);
        try {
            const form = new FormData();
            if (sheet) form.append('sheet', sheet);
            form.append('file', chosen);
            const { data } = await apiClient.post('/import/table/read', form);
            const remembered = loadChoices();
            setFile(chosen);
            setTable(data);
            setColumns(guessColumns(data.headers, remembered.columns));
            setSpecies((current) => current || (speciesList.some(({ name }) => name === remembered.species) ? remembered.species : ''));
            setValues({});
        } catch (err) {
            fail(err);
        } finally {
            setBusy(false);
        }
    };

    const request = () => ({
        headers: table.headers, rows: table.rows, columns, dateOrder, choices,
        ...(columns.includes('species') ? {} : { species }),
        values: Object.fromEntries(valueRows.map(({ field, rows }) => [field, Object.fromEntries(rows.filter(({ meaning }) => meaning).map(({ value, meaning }) => [value, meaning]))])),
    });

    const check = async (changes = {}) => {
        setBusy(true);
        try {
            const body = { ...request(), choices: {}, ...changes };
            const { data } = await apiClient.post('/import/table/preview', body);
            saveChoices({ headers: table.headers, columns, values, species: body.species });
            setChoices({});
            setShown(PAGE);
            setOnlyAttention(false);
            setPreview(data);
        } catch (err) {
            fail(err);
        } finally {
            setBusy(false);
        }
    };

    const start = async () => {
        setBusy(true);
        try {
            const { data } = await apiClient.post('/import/table', request());
            setResult(data);
            setTable(null);
            setPreview(null);
            setFile(null);
            if (data.created) window.dispatchEvent(new Event('animals-changed'));
        } catch (err) {
            fail(err);
        } finally {
            setBusy(false);
        }
    };

    const setColumn = (index, field) => setColumns((current) => current.map((old, i) => {
        if (i === index) return field;
        return field && old === field && !['remarks', 'remarksLabelled'].includes(field) ? '' : old; // a field comes from one column
    }));

    const actionOf = (row) => (row.action === 'error' ? 'error' : choices[row.row] || row.action);
    const needsAttention = (row) => row.action === 'error' || row.duplicateOf || row.issues.some(({ code }) => !NOTES.includes(code));
    const count = preview ? preview.rows.filter((row) => actionOf(row) === 'import').length : 0;
    const attention = preview ? preview.rows.filter(needsAttention) : [];
    const list = onlyAttention ? attention : preview?.rows || [];

    const ready = (columns.includes('name') || columns.includes('breederAssignedId')) && (columns.includes('species') || species);
    const parent = (item) => (item ? `${item.name}${item.linked ? (item.id_public ? ` (${item.id_public})` : '') : ` (${t('tableImport.nameOnly')})`}` : '');

    return (
        <div className="border-t dark:border-dark-border pt-5" data-tutorial-target="table-import">
            <h4 className="font-semibold text-gray-700 dark:text-dark-text-secondary mb-1 flex items-center gap-2"><Upload size={16} className="shrink-0" /> {t('tableImport.title')}</h4>
            <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-3">{t('tableImport.intro')}</p>

            {!preview && (
                <label className="flex flex-col items-center justify-center w-full min-h-[5rem] p-3 border-2 border-dashed border-gray-300 dark:border-dark-border rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-surface-hover transition mb-4 relative text-center">
                    <input type="file" accept=".csv,.txt,.tsv,.xlsx,.xls,.ods" disabled={busy} aria-label={t('tableImport.choose')}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        onChange={(e) => { read(e.target.files?.[0]); e.target.value = ''; }} />
                    <span className="text-sm text-gray-600 dark:text-dark-text-secondary flex items-center gap-1.5 break-all">
                        {busy && !table ? <Loader2 className="animate-spin" size={16} /> : <FileText size={16} />}{file ? file.name : t('tableImport.choose')}
                    </span>
                </label>
            )}

            {table && !preview && (
                <div className="space-y-4">
                    {table.tooMany && <p className="text-sm text-amber-700 dark:text-amber-300">{t('tableImport.tooMany', { max: table.rows.length })}</p>}
                    {table.sheets.length > 1 && (
                        <label className="block text-sm text-gray-700 dark:text-dark-text-secondary max-w-xs">{t('tableImport.sheet')}
                            <select value={table.sheet} disabled={busy} onChange={(e) => read(file, e.target.value)} className={selectClass}>
                                {table.sheets.map((name) => <option key={name} value={name}>{name}</option>)}
                            </select>
                        </label>
                    )}

                    <div>
                        <h5 className="font-semibold text-sm text-gray-800 dark:text-dark-text">{t('tableImport.columnsTitle')}</h5>
                        <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-2">{t('tableImport.columnsHelp', { count: table.rows.length })}</p>
                        <ul className="divide-y divide-gray-200 dark:divide-dark-border border border-gray-200 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg">
                            {table.headers.map((header, i) => {
                                const name = header || t('tableImport.column', { number: i + 1 });
                                return (
                                    <li key={i} className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 items-center">
                                        <div className="min-w-0">
                                            <div className="text-sm font-semibold text-gray-800 dark:text-dark-text break-words">{name}</div>
                                            <div className="text-xs text-gray-500 dark:text-dark-text-muted truncate">{distinctValues(table.rows, i).slice(0, 3).join(' · ')}</div>
                                        </div>
                                        <select value={columns[i] || ''} onChange={(e) => setColumn(i, e.target.value)} aria-label={t('tableImport.meaningOf', { name })}
                                            className={`${selectClass} ${columns[i] ? '' : 'text-gray-500 dark:text-dark-text-muted'}`}>
                                            <option value="">{t('tableImport.ignore')}</option>
                                            {IMPORT_FIELDS.map((field) => <option key={field} value={field}>{fieldLabel(field)}</option>)}
                                        </select>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>

                    {!columns.includes('species') && (
                        <label className="block text-sm font-semibold text-gray-800 dark:text-dark-text max-w-xs">{t('tableImport.speciesForAll')}
                            <select value={species} onChange={(e) => setSpecies(e.target.value)} className={`${selectClass} font-normal mt-1`}>
                                <option value="">{t('uiLeftovers.selectSpecies')}</option>
                                {speciesNames.map(({ name, label }) => <option key={name} value={name}>{label}</option>)}
                            </select>
                        </label>
                    )}

                    {valueRows.filter(({ rows }) => rows.length > 0).map(({ field, rows }) => (
                        <div key={field}>
                            <h5 className="font-semibold text-sm text-gray-800 dark:text-dark-text mb-1">{t('tableImport.valuesTitle', { field: fieldLabel(field) })}</h5>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                                {[...rows].sort((a, b) => !!a.meaning - !!b.meaning).slice(0, MAX_VALUES).map(({ value, meaning }) => (
                                    <label key={value} className="flex items-center gap-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                                        <span className="w-1/3 break-words">{value}</span>
                                        <select value={meaning} onChange={(e) => setValues((current) => ({ ...current, [field]: { ...current[field], [value]: e.target.value } }))}
                                            className={`${selectClass} flex-1 min-w-0 ${meaning ? '' : '!border-amber-500 !border-2'}`}>
                                            <option value="">{t('tableImport.notRecognised')}</option>
                                            {options[field].map((option) => <option key={option} value={option}>{optionLabel(field, option)}</option>)}
                                        </select>
                                    </label>
                                ))}
                            </div>
                            {rows.length > MAX_VALUES && <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">{t('tableImport.manyValues', { count: rows.length })}</p>}
                        </div>
                    ))}

                    <div>
                        <button type="button" onClick={() => check()} disabled={busy || !ready} className={primaryClass}>
                            {busy && <Loader2 className="animate-spin" size={16} />}{t('tableImport.check')}
                        </button>
                        <p className="text-xs text-gray-500 dark:text-dark-text-muted mt-1">{ready ? t('tableImport.nothingSaved') : t('tableImport.needed')}</p>
                    </div>
                </div>
            )}

            {preview && (
                <div className="space-y-3">
                    <p className="text-sm text-gray-800 dark:text-dark-text">
                        <strong>{t('tableImport.willImport', { count })}</strong>{' '}
                        {attention.length > 0 && t('tableImport.attention', { count: attention.length })}
                    </p>
                    {preview.dateOrder === 'unclear' && (
                        <label className="block text-sm text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/60 rounded-lg p-3">{t('tableImport.dateOrder')}
                            <select value={dateOrder} disabled={busy} onChange={(e) => { setDateOrder(e.target.value); check({ dateOrder: e.target.value }); }} className={`${selectClass} mt-1 max-w-xs`}>
                                <option value="DMY">{t('tableImport.dayFirst')}</option>
                                <option value="MDY">{t('tableImport.monthFirst')}</option>
                            </select>
                        </label>
                    )}
                    {attention.length > 0 && (
                        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                            <input type="checkbox" checked={onlyAttention} onChange={(e) => { setOnlyAttention(e.target.checked); setShown(PAGE); }} />
                            {t('tableImport.onlyAttention')}
                        </label>
                    )}
                    <ul className="divide-y divide-gray-200 dark:divide-dark-border border border-gray-200 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg">
                        {list.slice(0, shown).map((row) => {
                            const action = actionOf(row);
                            const name = row.name || t('tableImport.row', { number: row.row + 2 });
                            const facts = [getLocalizedSpeciesName(row.species), valueLabel(row.gender), row.birthDate && formatDate(row.birthDate), valueLabel(row.status),
                                row.sire && t('tableImport.sireIs', { name: parent(row.sire) }), row.dam && t('tableImport.damIs', { name: parent(row.dam) })];
                            return (
                                <li key={row.row} className={`flex items-start gap-3 p-3 ${action === 'import' ? '' : 'opacity-75'}`}>
                                    <input type="checkbox" className="mt-1" disabled={busy || action === 'error'} checked={action === 'import'} aria-label={t('tableImport.importRow', { name })}
                                        onChange={(e) => setChoices((current) => ({ ...current, [row.row]: e.target.checked ? 'import' : 'skip' }))} />
                                    <div className="min-w-0 text-sm">
                                        <div className="font-semibold text-gray-800 dark:text-dark-text break-words">{name}</div>
                                        <div className="text-xs text-gray-500 dark:text-dark-text-muted break-words">{facts.filter(Boolean).join(' · ')}</div>
                                        {row.duplicateOf && (
                                            <div className="text-xs text-amber-700 dark:text-amber-300">
                                                {row.duplicateOf.id_public ? t(row.duplicateOf.otherMember ? 'tableImport.elsewhere' : 'tableImport.duplicate', { name: row.duplicateOf.name, id: row.duplicateOf.id_public }) : t('tableImport.duplicateRow', { name: row.duplicateOf.name, number: row.duplicateOf.row + 2 })}
                                            </div>
                                        )}
                                        {row.issues.map(({ code, value }, i) => (
                                            <div key={i} className={`text-xs ${row.action === 'error' ? 'text-red-700 dark:text-red-300' : NOTES.includes(code) ? 'text-gray-500 dark:text-dark-text-muted' : 'text-amber-700 dark:text-amber-300'}`}>
                                                {t(`tableImport.issues.${code}`, { value })}
                                            </div>
                                        ))}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                    {list.length > shown && <button type="button" onClick={() => setShown((n) => n + PAGE)} className={plainClass}>{t('tableImport.showMore', { count: list.length - shown })}</button>}
                    <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={start} disabled={busy || count === 0} className={primaryClass}>
                            {busy && <Loader2 className="animate-spin" size={16} />}{t('tableImport.import', { count })}
                        </button>
                        <button type="button" onClick={() => setPreview(null)} disabled={busy} className={plainClass}>{t('tableImport.back')}</button>
                    </div>
                </div>
            )}

            {result && (
                <div role="status" className="rounded-lg border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 p-3 text-sm text-gray-800 dark:text-dark-text space-y-1">
                    <p className="font-semibold flex items-center gap-1.5"><CheckCircle size={16} className="text-green-600" />{t('tableImport.done', { count: result.created })}</p>
                    {result.skipped > 0 && <p>{t('tableImport.skipped', { count: result.skipped })}</p>}
                    {result.failed.length > 0 && (
                        <div>
                            <p className="flex items-center gap-1.5"><AlertTriangle size={14} className="text-amber-600" />{t('tableImport.notAdded', { count: result.failed.length })}</p>
                            <ul className="list-disc list-inside text-xs max-h-40 overflow-y-auto">
                                {result.failed.map((item) => <li key={item.row}>{item.name || t('tableImport.row', { number: item.row + 2 })}: {t(`tableImport.issues.${item.reason}`)}</li>)}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default TableImport;
