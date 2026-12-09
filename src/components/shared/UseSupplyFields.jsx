import React from 'react';
import { useTranslation } from 'react-i18next';
import { getCompatibleFeedingUnits } from '../../utils/feedingUnits';

// Input fields for the "use supplies" form: supply picker, quantity + unit, date and note.

const inputCls = 'w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text rounded-lg px-2 py-1.5';

export default function UseSupplyFields({ supplies, form, setForm, pickSupply }) {
    const { t } = useTranslation();
    const selected = supplies.find(s => s._id === form.supplyId) || null;
    const units = selected ? getCompatibleFeedingUnits(selected.unit) : [];
    const unpriced = selected && (selected.costPerUnit === null || selected.costPerUnit === undefined);

    return (
        <>
            <select aria-label={t('budget.useSupply.supply')} value={form.supplyId} onChange={e => pickSupply(e.target.value)} className={inputCls} data-testid="use-supply-select">
                <option value="">{t('budget.useSupply.choose')}</option>
                {supplies.map(s => (
                    <option key={s._id} value={s._id}>
                        {t('budget.useSupply.inStock', { name: s.name, stock: s.currentStock ?? 0, unit: s.unit ? ` ${s.unit}` : '' })}
                    </option>
                ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
                <input
                    type="number" min="0" step="any" aria-label={t('budget.useSupply.quantity')} placeholder={t('budget.useSupply.quantity')}
                    value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))}
                    className={inputCls} data-testid="use-supply-qty"
                />
                {units.length > 0 ? (
                    <select aria-label={t('budget.useSupply.unit')} value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} className={inputCls}>
                        {units.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                ) : (
                    <input type="text" aria-label={t('budget.useSupply.unit')} placeholder={t('budget.useSupply.unit')} value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} className={inputCls} />
                )}
            </div>
            {unpriced && (
                <p className="text-xs text-amber-700 dark:text-amber-400" data-testid="use-supply-unpriced">
                    {t('budget.useSupply.unpriced')}
                </p>
            )}
            <div className="grid grid-cols-2 gap-2">
                <input type="date" aria-label={t('budget.useSupply.date')} value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className={inputCls} />
                <input type="text" aria-label={t('budget.useSupply.note')} placeholder={t('budget.useSupply.notePlaceholder')} value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} className={inputCls} />
            </div>
        </>
    );
}
