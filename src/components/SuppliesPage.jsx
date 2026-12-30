import { getDateLocale } from '../utils/dateLocale';
import React, { useState, useEffect, useCallback } from 'react';
import { Package, Plus, Edit, Trash2, Search, X, Calendar, Filter, Download, TrendingUp, TrendingDown, Info, Loader2, Save, ShoppingBag, RefreshCw, AlertTriangle, Check, ChevronDown, ChevronUp } from 'lucide-react';
import apiClient from '../utils/apiClient';
import DatePicker from './DatePicker';
import { parseLocalDate } from '../utils/dateFormatter';
import InfoButton from './shared/InfoButton';
import { useTranslation } from 'react-i18next';

const SuppliesPage = ({ authToken, API_BASE_URL, showModalMessage }) => {
    const { t } = useTranslation();
    const [supplies, setSupplies] = useState([]);
    const [suppliesLoading, setSuppliesLoading] = useState(true);
    const [supplyForm, setSupplyForm] = useState({ name: '', category: 'Other', currentStock: '', unit: '', reorderThreshold: '', notes: '', isFeederAnimal: false, feederType: '', feederSize: '', costPerUnit: '', nextOrderDate: '', orderFrequency: '', orderFrequencyUnit: 'months', kcalPer100g: '', kcalPerItem: '', proteinPct: '', fatPct: '', fiberPct: '', moisturePct: '', itemWeightG: '' });
    const [supplyFormVisible, setSupplyFormVisible] = useState(false);
    const [editingSupplyId, setEditingSupplyId] = useState(null);
    const [supplySaving, setSupplySaving] = useState(false);
    const [supplyCategoryFilter, setSupplyCategoryFilter] = useState('All');
    const [restockingSupplyId, setRestockingSupplyId] = useState(null);
    const [restockForm, setRestockForm] = useState({ qty: '', cost: '', date: new Date().toISOString().slice(0, 10), notes: '', litterId: '' });
    const [restockSaving, setRestockSaving] = useState(false);
    // Litters a restock can be tagged to, so the cost shows up in that litter's Finances card.
    const [litters, setLitters] = useState([]);
    // Shared with Budget Tracker's currency picker (same localStorage key) so both stay in sync.
    const [currency, setCurrency] = useState(() => localStorage.getItem('budgetCurrency') || 'USD');
    const currencyOptions = [
        { code: 'USD', symbol: '$', name: 'US Dollar' },
        { code: 'EUR', symbol: '€', name: 'Euro' },
        { code: 'GBP', symbol: '£', name: 'British Pound' },
        { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
        { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
        { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
        { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
        { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
        { code: 'SEK', symbol: 'kr', name: 'Swedish Krona' },
        { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar' },
        { code: 'MXN', symbol: 'Mex$', name: 'Mexican Peso' },
        { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
        { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar' },
        { code: 'NOK', symbol: 'kr', name: 'Norwegian Krone' },
        { code: 'KRW', symbol: '₩', name: 'South Korean Won' },
        { code: 'TRY', symbol: '₺', name: 'Turkish Lira' },
        { code: 'RUB', symbol: '₽', name: 'Russian Ruble' },
        { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
        { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
        { code: 'ZAR', symbol: 'R', name: 'South African Rand' },
        { code: 'HUF', symbol: 'Ft', name: 'Hungarian Forint' },
        { code: 'PLN', symbol: 'zł', name: 'Polish Zloty' },
        { code: 'DKK', symbol: 'kr', name: 'Danish Krone' }
    ];
    const getCurrencySymbol = () => currencyOptions.find(c => c.code === currency)?.symbol || '$';
    const handleCurrencyChange = (newCurrency) => {
        setCurrency(newCurrency);
        localStorage.setItem('budgetCurrency', newCurrency);
    };

    const fetchSupplies = useCallback(async () => {
        if (!authToken) return;
        setSuppliesLoading(true);
        try {
            const res = await apiClient.get(`/supplies`);
            setSupplies(res.data || []);
        } catch (err) { console.error('[fetchSupplies]', err); }
        setSuppliesLoading(false);
    }, [authToken, API_BASE_URL]);

    const fetchLitters = useCallback(async () => {
        if (!authToken) return;
        try {
            const res = await apiClient.get(`/litters`);
            setLitters(Array.isArray(res.data) ? res.data : []);
        } catch (err) { console.error('[fetchLitters]', err); }
    }, [authToken]);

    useEffect(() => { fetchSupplies(); }, [fetchSupplies]);
    useEffect(() => { fetchLitters(); }, [fetchLitters]);

    useEffect(() => {
        const handleSupplyUpdated = (event) => {
            const updatedSupply = event.detail;
            if (!updatedSupply?._id) return;
            setSupplies(previous => previous.map(supply =>
                supply._id === updatedSupply._id ? { ...supply, ...updatedSupply } : supply
            ));
        };
        window.addEventListener('supply-updated', handleSupplyUpdated);
        return () => window.removeEventListener('supply-updated', handleSupplyUpdated);
    }, []);

    const CATEGORIES = ['Food', 'Bedding', 'Medication', 'Other'];
    const CATEGORY_COLORS = {
        Food: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
        Bedding: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300',
        Medication: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300',
        Other: 'bg-gray-100 dark:bg-dark-surface text-gray-600 dark:text-dark-text-secondary',
    };
    const BUDGET_CATEGORY_MAP = { Food: 'food', Bedding: 'housing', Medication: 'medical', Other: 'other' };
    const isLow = (item) => item.reorderThreshold != null && item.currentStock <= item.reorderThreshold;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const isOverdue = (item) => item.nextOrderDate && parseLocalDate(item.nextOrderDate) < today;
    const isDueSoon = (item) => { if (!item.nextOrderDate) return false; const d = parseLocalDate(item.nextOrderDate); const diff = (d - today) / (1000 * 60 * 60 * 24); return diff >= 0 && diff <= 14; };
    const needsAttention = (item) => isLow(item) || isOverdue(item);
    const filtered = supplyCategoryFilter === 'All' ? supplies : supplies.filter(s => s.category === supplyCategoryFilter);
    const lowStockItems = supplies.filter(isLow);
    const overdueItems = supplies.filter(isOverdue);
    const attentionItems = supplies.filter(needsAttention);

    const handleSupplySubmit = async () => {
        if (!supplyForm.name.trim()) return;
        setSupplySaving(true);
        try {
            const { kcalPer100g, kcalPerItem, proteinPct, fatPct, fiberPct, moisturePct, itemWeightG, ...rest } = supplyForm;
            const nutrition = {};
            const assign = (k, v) => { if (v !== '' && v != null) nutrition[k] = v; };
            assign('kcalPer100g', kcalPer100g); assign('kcalPerItem', kcalPerItem); assign('proteinPct', proteinPct); assign('fatPct', fatPct); assign('fiberPct', fiberPct); assign('moisturePct', moisturePct); assign('itemWeightG', itemWeightG);
            const payload = { ...rest, nutrition: Object.keys(nutrition).length ? nutrition : null };
            if (editingSupplyId) {
                const res = await apiClient.patch(`/supplies/${editingSupplyId}`, payload);
                // Merge, don't replace \u2014 a queued (offline) patch only echoes back the sent
                // fields, which lack _id and would otherwise break future edits/deletes on this item.
                setSupplies(prev => prev.map(s => s._id === editingSupplyId ? { ...s, ...res.data } : s));
            } else {
                const res = await apiClient.post(`/supplies`, payload);
                setSupplies(prev => [...prev, res.data]);
            }
            setSupplyForm({ name: '', category: 'Other', currentStock: '', unit: '', reorderThreshold: '', notes: '', isFeederAnimal: false, feederType: '', feederSize: '', costPerUnit: '', nextOrderDate: '', orderFrequency: '', orderFrequencyUnit: 'months', kcalPer100g: '', kcalPerItem: '', proteinPct: '', fatPct: '', fiberPct: '', moisturePct: '', itemWeightG: '' });
            setSupplyFormVisible(false);
            setEditingSupplyId(null);
        } catch (err) { console.error(err); }
        setSupplySaving(false);
    };

    const handleSupplyDelete = async (id) => {
        if (!window.confirm(t('supplies.confirmDelete'))) return;
        try {
            await apiClient.delete(`/supplies/${id}`);
            setSupplies(prev => prev.filter(s => s._id !== id));
        } catch (err) { console.error(err); }
    };

    const handleSupplyEdit = (item) => {
        setSupplyForm({
            name: item.name,
            category: item.category,
            currentStock: item.currentStock ?? '',
            unit: item.unit || '',
            reorderThreshold: item.reorderThreshold ?? '',
            notes: item.notes || '',
            isFeederAnimal: item.isFeederAnimal || false,
            feederType: item.feederType || '',
            feederSize: item.feederSize || '',
            costPerUnit: item.costPerUnit ?? '',
            nextOrderDate: item.nextOrderDate ? new Date(item.nextOrderDate).toISOString().split('T')[0] : '',
            orderFrequency: item.orderFrequency ?? '',
            orderFrequencyUnit: item.orderFrequencyUnit || 'months',
            kcalPer100g: item.nutrition?.kcalPer100g ?? '',
            kcalPerItem: item.nutrition?.kcalPerItem ?? '',
            proteinPct: item.nutrition?.proteinPct ?? '',
            fatPct: item.nutrition?.fatPct ?? '',
            fiberPct: item.nutrition?.fiberPct ?? '',
            moisturePct: item.nutrition?.moisturePct ?? '',
            itemWeightG: item.nutrition?.itemWeightG ?? '',
        });
        setEditingSupplyId(item._id);
        setSupplyFormVisible(true);
    };

    const openRestock = (item) => {
        setRestockingSupplyId(item._id);
        const suggestCost = item.isFeederAnimal && item.costPerUnit ? '' : '';
        setRestockForm({ qty: '', cost: suggestCost, date: new Date().toISOString().slice(0, 10), notes: '', litterId: '' });
        setSupplyFormVisible(false);
        setEditingSupplyId(null);
    };

    const handleRestockSubmit = async (item) => {
        const qty = parseFloat(restockForm.qty);
        const cost = parseFloat(restockForm.cost);
        if (!qty || qty <= 0 || !restockForm.cost || cost < 0) return;
        setRestockSaving(true);
        try {
            const newStock = (item.currentStock || 0) + qty;
            const stockPatch = { currentStock: newStock };
            if (item.orderFrequency && item.orderFrequencyUnit) {
                const base = new Date();
                if (item.orderFrequencyUnit === 'days') base.setDate(base.getDate() + Number(item.orderFrequency));
                else if (item.orderFrequencyUnit === 'weeks') base.setDate(base.getDate() + Number(item.orderFrequency) * 7);
                else if (item.orderFrequencyUnit === 'months') base.setMonth(base.getMonth() + Number(item.orderFrequency));
                stockPatch.nextOrderDate = base.toISOString().split('T')[0];
            }
            const supplyRes = await apiClient.patch(
                `/supplies/${item._id}`,
                stockPatch
            );
            setSupplies(prev => prev.map(s => s._id === item._id ? supplyRes.data : s));

            const feederLabel = item.isFeederAnimal && (item.feederType || item.feederSize)
                ? ` · ${[item.feederType, item.feederSize].filter(Boolean).join(' ')}`
                : '';
            await apiClient.post(
                `/budget/transactions`,
                {
                    type: 'expense',
                    price: cost,
                    date: restockForm.date || new Date().toISOString().slice(0, 10),
                    category: BUDGET_CATEGORY_MAP[item.category] || 'other',
                    description: `Supplies restock: ${item.name}${feederLabel} (${qty}${item.unit ? ' ' + item.unit : ''})`,
                    notes: restockForm.notes || null,
                    litterId: restockForm.litterId || null,
                }
            );
            setRestockingSupplyId(null);
        } catch (err) { console.error(err); }
        setRestockSaving(false);
    };

    return (
        <div className="w-full max-w-7xl mx-auto p-2 sm:p-4">
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 sm:p-6 space-y-4">
                <div className="flex items-center justify-end gap-2">
                    <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-dark-text-secondary">
                        {t('supplies.currency')}
                        <select
                            value={currency}
                            onChange={e => handleCurrencyChange(e.target.value)}
                            className="border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400"
                            title={t('supplies.currencyTitle')}
                        >
                            {currencyOptions.map(curr => (
                                <option key={curr.code} value={curr.code}>{curr.symbol} {curr.code}</option>
                            ))}
                        </select>
                    </label>
                    <button onClick={fetchSupplies} disabled={suppliesLoading}
                        className="flex items-center gap-1 text-xs text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text transition disabled:opacity-50">
                        <RefreshCw size={12} /> {t('supplies.refresh')}
                    </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <Package size={18} className="shrink-0 text-blue-600 dark:text-dark-info-blue-hover" />
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text">{t('supplies.title')}</h3>
                        <span className="text-xs bg-blue-100 dark:bg-dark-info-blue/20 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full">{t('supplies.items', { count: supplies.length })}</span>
                        <InfoButton title={t('supplies.title')} lessonId="supplies-inventory">
                            <p>{t('supplies.info1')}</p>
                            <p>{t('supplies.info2')}</p>
                        </InfoButton>
                    </div>
                    <button
                        onClick={() => { setSupplyForm({ name: '', category: 'Other', currentStock: '', unit: '', reorderThreshold: '', notes: '', isFeederAnimal: false, feederType: '', feederSize: '', costPerUnit: '', nextOrderDate: '', orderFrequency: '', orderFrequencyUnit: 'months' }); setEditingSupplyId(null); setSupplyFormVisible(v => !v); }}
                        className="flex shrink-0 items-center gap-1 whitespace-nowrap px-3 py-1.5 bg-blue-600 dark:bg-dark-info-blue hover:bg-blue-700 dark:hover:bg-dark-info-blue-hover text-white text-sm rounded-lg font-medium transition"
                    >
                        <Plus size={14} /> {t('supplies.addItem')}
                    </button>
                </div>

                {attentionItems.length > 0 && (
                    <div className="flex items-start gap-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/60 rounded-xl p-3">
                        <AlertTriangle size={16} className="text-amber-500 dark:text-amber-400 mt-0.5 shrink-0" />
                        <div className="text-sm text-amber-700 dark:text-amber-300 space-y-0.5">
                            {lowStockItems.length > 0 && <div><span className="font-semibold">{t('supplies.lowStock')}</span> {lowStockItems.map(i => i.name).join(', ')}</div>}
                            {overdueItems.length > 0 && <div><span className="font-semibold">{t('supplies.orderOverdue')}</span> {overdueItems.map(i => i.name).join(', ')}</div>}
                        </div>
                    </div>
                )}

                {supplyFormVisible && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700/60 rounded-xl p-4 space-y-3">
                        <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-300">{editingSupplyId ? t('supplies.editItem') : t('supplies.newItem')}</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('supplies.name')}</label>
                                <input type="text" value={supplyForm.name} onChange={e => setSupplyForm(f => ({ ...f, name: e.target.value }))} placeholder={t('supplies.namePlaceholder')} className="w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400" />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('supplies.category')}</label>
                                <select value={supplyForm.category} onChange={e => setSupplyForm(f => ({ ...f, category: e.target.value, isFeederAnimal: e.target.value === 'Food' ? f.isFeederAnimal : false }))} className="w-full text-sm border border-gray-300 dark:border-dark-text rounded-lg px-3 py-1.5 bg-white dark:bg-dark-surface dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400">
                                    {CATEGORIES.map(c => <option key={c} value={c}>{t(`supplies.cat_${c}`, { defaultValue: c })}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('supplies.currentStock')}</label>
                                <input type="number" min="0" value={supplyForm.currentStock} onChange={e => setSupplyForm(f => ({ ...f, currentStock: e.target.value }))} placeholder="0" className="w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400" />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('supplies.unitLabel')}</label>
                                <input type="text" value={supplyForm.unit} onChange={e => setSupplyForm(f => ({ ...f, unit: e.target.value }))} placeholder={t('supplies.unitPlaceholder')} className="w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400" />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('supplies.costPerUnit', { symbol: getCurrencySymbol() })}</label>
                                <input type="number" min="0" step="0.01" value={supplyForm.costPerUnit} onChange={e => setSupplyForm(f => ({ ...f, costPerUnit: e.target.value }))} placeholder={t('supplies.zeroPlaceholder')} className="w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400" />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('supplies.reorderAt')}</label>
                                <input type="number" min="0" value={supplyForm.reorderThreshold} onChange={e => setSupplyForm(f => ({ ...f, reorderThreshold: e.target.value }))} placeholder={t('supplies.reorderPlaceholder')} className="w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400" />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('supplies.notes')}</label>
                                    <input type="text" value={supplyForm.notes} onChange={e => setSupplyForm(f => ({ ...f, notes: e.target.value }))} placeholder={t('supplies.notes')} className="w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400" />
                            </div>
                        </div>
                        <div className="border-t border-blue-200 dark:border-blue-700/60 pt-3 space-y-2">
                            <p className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary">{t('supplies.reorderSchedule')} <span className="font-normal text-gray-400 dark:text-dark-text-muted">{t('supplies.reorderScheduleOptional')}</span></p>
                            <p className="text-[11px] text-gray-400 dark:text-dark-text-muted">{t('supplies.reorderScheduleHint')}</p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('supplies.nextOrderDate')}</label>
                                    <input type="date" value={supplyForm.nextOrderDate} onChange={e => setSupplyForm(f => ({ ...f, nextOrderDate: e.target.value }))} className="w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('supplies.repeatEvery')}</label>
                                    <input type="number" min="1" value={supplyForm.orderFrequency} onChange={e => setSupplyForm(f => ({ ...f, orderFrequency: e.target.value }))} placeholder={t('supplies.repeatPlaceholder')} className="w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('supplies.frequencyUnit')}</label>
                                    <select value={supplyForm.orderFrequencyUnit} onChange={e => setSupplyForm(f => ({ ...f, orderFrequencyUnit: e.target.value }))} className="w-full text-sm border border-gray-300 dark:border-dark-text rounded-lg px-3 py-1.5 bg-white dark:bg-dark-surface dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-blue-400">
                                        <option value="days">{t('supplies.days')}</option>
                                        <option value="weeks">{t('supplies.weeks')}</option>
                                        <option value="months">{t('supplies.months')}</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div className="border-t border-blue-200 dark:border-blue-700/60 pt-3 space-y-2">
                            <p className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary">{t('supplies.nutrition')}</p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {['kcalPer100g', 'kcalPerItem', 'proteinPct', 'fatPct', 'fiberPct', 'moisturePct', 'itemWeightG'].map((key) => (
                                    <div key={key}>
                                        <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t(`supplies.${key}`)}</label>
                                        <input type="number" value={supplyForm[key]} onChange={e => setSupplyForm(prev => ({ ...prev, [key]: e.target.value }))} className="w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                                    </div>
                                ))}
                            </div>
                        </div>
                            {supplyForm.category === 'Food' && (
                                <div className="col-span-2">
                                    <label className="flex items-center gap-2 cursor-pointer select-none">
                                        <input type="checkbox" checked={supplyForm.isFeederAnimal} onChange={e => setSupplyForm(f => ({ ...f, isFeederAnimal: e.target.checked }))} className="w-4 h-4 accent-blue-600" />
                                        <span className="text-sm font-medium text-gray-700 dark:text-dark-text-secondary">{t('supplies.isFeeder')}</span>
                                    </label>
                                </div>
                            )}
                        {supplyForm.category === 'Food' && supplyForm.isFeederAnimal && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700/60 rounded-lg p-3">
                                <div>
                                    <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('supplies.feederType')}</label>
                                    <input type="text" value={supplyForm.feederType} onChange={e => setSupplyForm(f => ({ ...f, feederType: e.target.value }))} list="feeder-type-list" placeholder={t('supplies.feederTypePlaceholder')} className="w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                                    <datalist id="feeder-type-list"><option value="Mice" /><option value="Rats" /><option value="Gerbils" /><option value="Crickets" /><option value="Dubia Roaches" /><option value="Mealworms" /><option value="Superworms" /><option value="Waxworms" /><option value="Hornworms" /><option value="Fish" /></datalist>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('supplies.size')}</label>
                                    <input type="text" value={supplyForm.feederSize} onChange={e => setSupplyForm(f => ({ ...f, feederSize: e.target.value }))} list="feeder-size-list" placeholder={t('supplies.sizePlaceholder')} className="w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                                    <datalist id="feeder-size-list"><option value="Pinky" /><option value="Fuzzy" /><option value="Hopper" /><option value="Weaned" /><option value="Adult" /><option value="Small" /><option value="Medium" /><option value="Large" /><option value="XL" /></datalist>
                                </div>
                            </div>
                        )}
                        <div className="flex gap-2 justify-end pt-1">
                            <button onClick={() => { setSupplyFormVisible(false); setEditingSupplyId(null); }} className="px-3 py-1.5 text-sm text-gray-600 dark:text-dark-text-muted hover:bg-gray-100 dark:hover:bg-dark-surface-hover rounded-lg transition">{t('supplies.cancel')}</button>
                            <button onClick={handleSupplySubmit} disabled={supplySaving || !supplyForm.name.trim()} className="px-3 py-1.5 bg-blue-600 dark:bg-dark-info-blue hover:bg-blue-700 dark:hover:bg-dark-info-blue-hover text-white text-sm rounded-lg font-medium transition disabled:opacity-50 flex items-center gap-1.5">
                                {supplySaving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                                {editingSupplyId ? t('supplies.saveChanges') : t('supplies.addItem')}
                            </button>
                        </div>
                    </div>
                )}

                <div className="flex gap-1.5 flex-wrap">
                    {['All', ...CATEGORIES].map(cat => (
                        <button key={cat} onClick={() => setSupplyCategoryFilter(cat)}
                            className={`px-3 py-1 text-xs rounded-full font-medium transition ${supplyCategoryFilter === cat ? 'bg-blue-600 dark:bg-dark-info-blue text-white' : 'bg-gray-100 dark:bg-dark-surface text-gray-600 dark:text-dark-text-secondary hover:bg-gray-200 dark:hover:bg-dark-surface-hover'}`}
                        >{t(`supplies.cat_${cat}`, { defaultValue: cat })}</button>
                    ))}
                </div>

                {suppliesLoading ? (
                    <div className="flex items-center justify-center py-12 text-gray-400 dark:text-dark-text-muted gap-2"><Loader2 size={20} className="animate-spin" /> {t('supplies.loading')}</div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-12 text-gray-400 dark:text-dark-text-muted text-sm">
                        {supplies.length === 0 ? t('supplies.emptyAll') : t('supplies.emptyCategory', { category: t(`supplies.cat_${supplyCategoryFilter}`, { defaultValue: supplyCategoryFilter }) })}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {filtered.map(item => (
                            <div key={item._id} className={`border rounded-xl p-3 bg-white dark:bg-dark-card-bg flex flex-col gap-1.5 shadow-sm ${isLow(item) ? 'border-amber-300 dark:border-amber-700/60' : 'border-gray-200 dark:border-dark-text'}`}>
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                                        <span className="font-semibold text-sm text-gray-800 dark:text-dark-text truncate">{item.name}</span>
                                        {isLow(item) && <span className="text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-1.5 py-0.5 rounded-full font-medium shrink-0">{t('supplies.badgeLow')}</span>}
                                        {isOverdue(item) && <span className="text-xs bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 px-1.5 py-0.5 rounded-full font-medium shrink-0">{t('supplies.badgeDue')}</span>}
                                        {!isOverdue(item) && isDueSoon(item) && <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded-full font-medium shrink-0">{t('supplies.badgeSoon')}</span>}
                                    </div>
                                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${CATEGORY_COLORS[item.category] || CATEGORY_COLORS.Other}`}>{t(`supplies.cat_${item.category}`, { defaultValue: item.category })}</span>
                                </div>
                                <div className="flex items-baseline gap-2">
                                    <span className={`text-lg font-bold ${isLow(item) ? 'text-amber-600 dark:text-amber-400' : 'text-gray-800 dark:text-dark-text'}`}>{item.currentStock}</span>
                                    {item.unit && <span className="text-gray-500 dark:text-dark-text-muted text-xs">{item.unit}</span>}
                                    {item.reorderThreshold != null && <span className="text-gray-400 dark:text-dark-text-muted text-xs ml-auto">{t('supplies.reorderAtValue', { value: item.reorderThreshold })}</span>}
                                </div>
                                {item.notes && <p className="text-xs text-gray-400 dark:text-dark-text-muted truncate">{item.notes}</p>}
                                {(item.isFeederAnimal || item.costPerUnit != null) && (
                                    <div className="flex flex-wrap gap-1.5 mt-0.5">
                                        {item.isFeederAnimal && item.feederType && <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-0.5 rounded-full">{item.feederType}</span>}
                                        {item.isFeederAnimal && item.feederSize && <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-0.5 rounded-full">{item.feederSize}</span>}
                                        {item.costPerUnit != null && <span className="text-xs text-gray-400 dark:text-dark-text-muted">{getCurrencySymbol()}{Number(item.costPerUnit).toFixed(2)} / {item.unit || t('supplies.unitFallback')}</span>}
                                    </div>
                                )}
                                {item.nextOrderDate && (
                                    <div className={`flex items-center gap-1.5 text-xs rounded-lg px-2 py-1.5 mt-0.5 ${isOverdue(item) ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300' : isDueSoon(item) ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300' : 'bg-gray-50 dark:bg-dark-surface text-gray-500 dark:text-dark-text-muted'}`}>
                                        <Calendar size={11} className="shrink-0" />
                                        <span>{t('supplies.nextOrder', { date: new Date(item.nextOrderDate).toLocaleDateString(getDateLocale(), { month: 'short', day: 'numeric', year: 'numeric' }) })}</span>
                                        {item.orderFrequency && <span className="opacity-60"> <RefreshCw size={12} className="inline-block align-middle mr-0.5" /> {t('supplies.repeatsEvery', { count: Number(item.orderFrequency), unit: t(`supplies.${item.orderFrequencyUnit}`, { defaultValue: item.orderFrequencyUnit }).toLowerCase() })}</span>}
                                    </div>
                                )}

                                {restockingSupplyId === item._id && (
                                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700/60 rounded-lg p-2.5 mt-1 space-y-2">
                                        <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">{t('supplies.restockHeading')}{item.isFeederAnimal ? ` · ${[item.feederType, item.feederSize].filter(Boolean).join(' ')}` : ''}</p>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div>
                                                <label className="text-[10px] font-medium text-gray-500 dark:text-dark-text-muted block mb-0.5">{t('supplies.qtyReceived')}</label>
                                                <input type="number" min="0.01" step="any" value={restockForm.qty} onChange={e => {
                                                    const q = e.target.value;
                                                    const autoCost = item.costPerUnit && q ? (parseFloat(q) * item.costPerUnit).toFixed(2) : restockForm.cost;
                                                    setRestockForm(f => ({ ...f, qty: q, cost: autoCost }));
                                                }} placeholder={t('supplies.placeholderExample')} className="w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-medium text-gray-500 dark:text-dark-text-muted block mb-0.5">{t('supplies.costPaid', { symbol: getCurrencySymbol() })}</label>
                                                <input type="number" min="0" step="0.01" value={restockForm.cost} onChange={e => setRestockForm(f => ({ ...f, cost: e.target.value }))} placeholder={t('supplies.zeroPlaceholder')} className="w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-medium text-gray-500 dark:text-dark-text-muted block mb-0.5">{t('supplies.date')}</label>
                                                <input type="date" value={restockForm.date} onChange={e => setRestockForm(f => ({ ...f, date: e.target.value }))} className="w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-medium text-gray-500 dark:text-dark-text-muted block mb-0.5">{t('supplies.notes')}</label>
                                                <input type="text" value={restockForm.notes} onChange={e => setRestockForm(f => ({ ...f, notes: e.target.value }))} placeholder={t('supplies.notes')} className="w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                                            </div>
                                        </div>
                                        {litters.length > 0 && (
                                            <div>
                                                <label className="text-[10px] font-medium text-gray-500 dark:text-dark-text-muted block mb-0.5">{t('supplies.forLitter')}</label>
                                                <select
                                                    value={restockForm.litterId}
                                                    onChange={e => setRestockForm(f => ({ ...f, litterId: e.target.value }))}
                                                    className="w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                                                    data-testid="restock-litter-select"
                                                >
                                                    <option value="">{t('supplies.noLitter')}</option>
                                                    {litters.filter(l => l.litter_id_public).map(l => (
                                                        <option key={l.litter_id_public} value={l.litter_id_public}>
                                                            {l.breedingPairCodeName ? `${l.breedingPairCodeName} (${l.litter_id_public})` : l.litter_id_public}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}
                                        <div className="flex gap-2 justify-end">
                                            <button onClick={() => setRestockingSupplyId(null)} className="px-2.5 py-1 text-xs text-gray-600 dark:text-dark-text-muted hover:bg-gray-100 dark:hover:bg-dark-surface-hover rounded-lg transition">{t('supplies.cancel')}</button>
                                            <button
                                                onClick={() => handleRestockSubmit(item)}
                                                disabled={restockSaving || !restockForm.qty || !restockForm.cost}
                                                className="px-2.5 py-1 bg-blue-600 dark:bg-dark-info-blue hover:bg-blue-700 dark:hover:bg-dark-info-blue-hover text-white text-xs rounded-lg font-medium transition disabled:opacity-50 flex items-center gap-1"
                                            >
                                                {restockSaving ? <Loader2 size={11} className="animate-spin" /> : <ShoppingBag size={11} />}
                                                {t('supplies.logRestock')}
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className="flex gap-2 justify-end mt-0.5">
                                    <button onClick={() => openRestock(item)} className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 px-2 py-1 rounded-lg transition font-medium"><ShoppingBag size={11} /> {t('supplies.restock')}</button>
                                    <button onClick={() => handleSupplyEdit(item)} className="flex items-center gap-1 text-xs text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover px-2 py-1 rounded-lg transition"><Edit size={11} /> {t('supplies.edit')}</button>
                                    <button onClick={() => handleSupplyDelete(item._id)} className="flex items-center gap-1 text-xs text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 px-2 py-1 rounded-lg transition"><Trash2 size={11} /> {t('supplies.delete')}</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SuppliesPage;