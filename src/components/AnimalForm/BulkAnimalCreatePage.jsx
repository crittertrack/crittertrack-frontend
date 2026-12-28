import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2, X } from 'lucide-react';
import apiClient from '../../utils/apiClient';

const GENDER_OPTIONS = ['Male', 'Female', 'Intersex', 'Mixed', 'Unknown'];
const STATUS_OPTIONS = [
  'Pet', 'Growout', 'Breeder', 'Available', 'Booked', 'Retired',
  'Deceased', 'Culled', 'Rehomed', 'Unknown',
];
const BATCH_LIMIT = 100;

const ROW_FIELDS = [
  { key: 'prefix', labelKey: 'animalForm.prefix', type: 'text' },
  { key: 'name', labelKey: 'animals.ui.name', type: 'text', required: true },
  { key: 'suffix', labelKey: 'animalForm.suffix', type: 'text' },
  { key: 'gender', labelKey: 'animalList.gender', type: 'select', options: GENDER_OPTIONS },
  { key: 'status', labelKey: 'animalList.status', type: 'select', options: STATUS_OPTIONS },
  { key: 'birthDate', labelKey: 'litters.dates.birthDate', type: 'date' },
  { key: 'color', labelKey: 'animalList.color', type: 'text' },
  { key: 'coat', labelKey: 'animalDetail.appearance.fields.coat', type: 'text' },
];

const createEmptyRow = () => ({
  prefix: '',
  name: '',
  suffix: '',
  gender: 'Unknown',
  status: 'Pet',
  birthDate: '',
  color: '',
  coat: '',
});

const createEmptyRows = (n) => Array.from({ length: n }, createEmptyRow);

const Field = ({ label, value, onChange, options, required, rowIndex, fieldKey, type = 'text' }) => {
  const { t } = useTranslation();
  const ariaLabel = t('uiLeftovers.bulkRowAria', { label, row: rowIndex + 1 });
  const commonClass = 'w-full min-w-[105px] px-2 py-1.5 rounded-md border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-surface text-gray-800 dark:text-dark-text-primary focus:outline-none focus:ring-1 focus:ring-primary';

  if (options) {
    return (
      <select
        aria-label={ariaLabel}
        value={value ?? ''}
        onChange={(e) => onChange(rowIndex, fieldKey, e.target.value)}
        className={commonClass}
      >
        {options.map((option) => <option key={option} value={option}>{t(`animalList.${String(option).toLowerCase()}`, { defaultValue: option })}</option>)}
      </select>
    );
  }

  return (
    <input
      type={type}
      aria-label={ariaLabel}
      value={value ?? ''}
      onChange={(e) => onChange(rowIndex, fieldKey, e.target.value)}
      placeholder={type === 'date' ? undefined : label}
      required={required}
      className={commonClass}
    />
  );
};

const BulkAnimalCreatePage = ({ species, onClose }) => {
    const { t } = useTranslation();
  const [quantity, setQuantity] = useState(2);
  const [rows, setRows] = useState(() => createEmptyRows(2));
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitResults, setSubmitResults] = useState(null);

  useEffect(() => {
    setRows((prev) => {
      if (prev.length === quantity) return prev;
      if (prev.length < quantity) return [...prev, ...createEmptyRows(quantity - prev.length)];
      return prev.slice(0, quantity);
    });
  }, [quantity]);

  const handleQuantityChange = (e) => {
    let val = parseInt(e.target.value, 10);
    if (Number.isNaN(val) || val < 2) val = 2;
    if (val > BATCH_LIMIT) val = BATCH_LIMIT;
    setQuantity(val);
  };

  const handleRowChange = useCallback((index, field, value) => {
    setRows((prev) => prev.map((row, i) => (
      i === index ? { ...row, [field]: value } : row
    )));
  }, []);

  const missingNames = rows.filter((row) => !row.name.trim());
  const canSubmit = !submitting && missingNames.length === 0 && rows.length >= 2;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (missingNames.length > 0) {
      setSubmitError(t('animals.ui.bulkMissingNames', { count: missingNames.length }));
      return;
    }
    if (rows.length < 2) return;

    setSubmitting(true);
    setSubmitError('');
    setSubmitResults(null);

    try {
      const payloads = rows.map((row) => ({
        prefix: row.prefix,
        name: row.name.trim(),
        suffix: row.suffix,
        gender: row.gender,
        status: row.status,
        birthDate: row.birthDate,
        color: row.color,
        coat: row.coat,
      }));

      const res = await apiClient.post(
        `/animals/bulk?species=${encodeURIComponent(species)}`,
        { animals: payloads }
      );
      const result = res.data;
      setSubmitResults(result);
      const createdCount = result?.created?.length || 0;
      if (createdCount > 0) window.dispatchEvent(new Event('animals-changed'));

      if (result?.errors?.length > 0) {
        setSubmitError(t('animals.ui.bulkCreatedWithErrors', {
          count: createdCount,
          errors: result.errors.map((error) => error.message).join('; '),
        }));
      } else if (createdCount > 0) {
        if (onClose) onClose();
      } else {
        setSubmitError(t('animals.ui.bulkNoneCreated'));
      }
    } catch (err) {
      console.error('[BULK] create failed', err);
      setSubmitError(err.response?.data?.message || err.message || t('failedToCreateAnimals'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-dark-card-bg w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-2xl shadow-2xl flex flex-col">
        <div className="flex-shrink-0 border-b border-gray-200 dark:border-dark-border px-5 py-4 flex items-center gap-3">
          <h2 className="text-lg font-bold text-gray-800 dark:text-dark-text-primary flex-1">{t('animals.ui.bulkAddAnimals')}</h2>
          <button type="button" aria-label={t('animals.ui.close')} onClick={onClose} className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-dark-surface-hover">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-semibold text-gray-500 dark:text-dark-text-secondary uppercase tracking-wide mb-1">{t('animals.ui.species')}</label>
              <input value={species ?? ''} readOnly className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-dark-border bg-gray-100 dark:bg-dark-surface text-gray-800 dark:text-dark-text-primary" />
            </div>
            <div className="flex-1 min-w-[160px]">
              <label htmlFor="bulk-animal-quantity" className="block text-xs font-semibold text-gray-500 dark:text-dark-text-secondary uppercase tracking-wide mb-1">{t('animals.ui.quantity')}</label>
              <input id="bulk-animal-quantity" type="number" value={quantity} onChange={handleQuantityChange} min={2} max={BATCH_LIMIT} disabled={submitting} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-dark-border" />
              <p className="text-xs text-gray-400 dark:text-dark-text-secondary mt-1">{t('animals.ui.bulkWillCreate', { count: rows.length })}</p>
            </div>
          </div>

          {(submitError || submitResults) && (
            <div className={`rounded-lg border p-3 ${submitError ? 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-700/60' : 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-700/60'}`}>
              {submitError && <p className="text-sm text-red-700 dark:text-red-300">{submitError}</p>}
              {submitResults && (
                <div className="mt-2 text-sm">
                  <p className="font-semibold mb-1">{t('animals.ui.results')}</p>
                  <p className="text-green-700 dark:text-green-300">{t('animals.ui.bulkCreatedCount', { count: submitResults.created?.length || 0 })}</p>
                  {submitResults.errors?.length > 0 && (
                    <p className="text-red-700 dark:text-red-300">{t('animals.ui.bulkErrors', { errors: submitResults.errors.map((error) => error.message).join('; ') })}</p>
                  )}
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-300 dark:border-dark-border">
                    <th className="py-2 text-left font-semibold text-gray-500 dark:text-dark-text-secondary">#</th>
                    {ROW_FIELDS.map((field) => (
                      <th key={field.key} className="py-2 text-left font-semibold text-gray-500 dark:text-dark-text-secondary">
                        {t(field.labelKey)} {field.required && <span className="text-red-500">*</span>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i} className="border-b border-gray-100 dark:border-dark-border">
                      <td className="py-1.5 text-gray-400">{i + 1}</td>
                      {ROW_FIELDS.map((field) => (
                        <td key={field.key} className="py-1.5">
                          <Field
                            label={t(field.labelKey)}
                            value={row[field.key]}
                            onChange={handleRowChange}
                            options={field.options}
                            required={field.required}
                            rowIndex={i}
                            fieldKey={field.key}
                            type={field.type}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap justify-end gap-3 pt-3 border-t border-gray-200 dark:border-dark-border">
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 dark:hover:bg-dark-surface-hover">{t('animals.ui.cancel')}</button>
              <button type="submit" disabled={!canSubmit} className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 dark:bg-dark-primary text-black font-semibold disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center">
                {submitting ? <><Loader2 size={16} className="animate-spin mr-2" />{t('animals.ui.creating')}</> : <>{t('createAnimals', { count: rows.length })}</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BulkAnimalCreatePage;
