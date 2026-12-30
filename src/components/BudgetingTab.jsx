import { getDateLocale } from '../utils/dateLocale';
import React, { useState, useEffect } from 'react';
import { DollarSign, Plus, Edit, Trash2, Search, X, Calendar, Filter, Download, TrendingUp, TrendingDown, Info, Paperclip } from 'lucide-react';
import TransactionAttachments from './TransactionAttachments';
import apiClient from '../utils/apiClient';
import DatePicker from './DatePicker';
import InfoButton from './shared/InfoButton';
import { useTranslation } from 'react-i18next';
import { getLocalizedSpeciesName } from '../utils/speciesUtils';
import BudgetUsageView from './BudgetUsageView';
import BudgetYearEndView from './BudgetYearEndView';
import { downloadBlob } from '../utils/nativeDownload';

const BudgetingTab = ({ authToken, API_BASE_URL, showModalMessage, preSelectedAnimal = null, preSelectedType = null, onAddModalOpen = null }) => {
    const { t } = useTranslation();
    const [transactions, setTransactions] = useState([]);
    const [animals, setAnimals] = useState([]);
    const [litters, setLitters] = useState([]);
    const [view, setView] = useState('spending'); // 'spending' (paid) | 'usage' (supplies used) | 'yearend'
    const [animalsLoading, setAnimalsLoading] = useState(true);
    const [animalSearchQuery, setAnimalSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userProfile, setUserProfile] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showTypeSelection, setShowTypeSelection] = useState(true);
    const [editingTransaction, setEditingTransaction] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all'); // all, animal-sale, animal-purchase, expense, income
    const [filterYear, setFilterYear] = useState('all');
    const [userSearchQuery, setUserSearchQuery] = useState('');
    const [currency, setCurrency] = useState(() => {
        return localStorage.getItem('budgetCurrency') || 'USD';
    });

    // Currency options with symbols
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

    const getCurrencySymbol = () => {
        return currencyOptions.find(c => c.code === currency)?.symbol || '$';
    };

    const handleCurrencyChange = (newCurrency) => {
        setCurrency(newCurrency);
        localStorage.setItem('budgetCurrency', newCurrency);
    };
    
    // Form state
    const [formData, setFormData] = useState({
        type: 'animal-sale', // animal-sale, animal-purchase, expense, income
        animalId: '',
        animalName: '',
        price: '',
        date: new Date().toISOString().split('T')[0],
        buyer: '',
        seller: '',
        category: 'food', // for expense/income: food, housing, medical, equipment, other
        litterId: '', // optional: tag an expense to a litter (litter_id_public)
        description: '', // for expense/income
        notes: ''
    });
    const [selectedSpecies, setSelectedSpecies] = useState('');

    useEffect(() => {
        fetchTransactions();
        fetchAnimals();
        fetchLitters();
        fetchUserProfile();
    }, []);

    // Handle pre-selected animal and type (from Transfer button)
    useEffect(() => {
        if (preSelectedAnimal && preSelectedType) {
            setFormData(prev => ({
                ...prev,
                type: preSelectedType,
                animalId: preSelectedAnimal.id_public,
                animalName: preSelectedAnimal.name
            }));
            setSelectedSpecies(preSelectedAnimal.species);
            setShowAddModal(true);
        }
    }, [preSelectedAnimal, preSelectedType, userProfile]);

    const fetchUserProfile = async () => {
        try {
            const response = await apiClient.get(`/users/profile`);
            setUserProfile(response.data);
        } catch (error) {
            console.error('Error fetching user profile:', error);
        }
    };

    const fetchTransactions = async () => {
        try {
            const response = await apiClient.get(`/budget/transactions`);
            setTransactions(response.data || []);
        } catch (error) {
            console.error('Error fetching transactions:', error);
            // If 404 or empty, just use empty array - don't show error
            if (error.response?.status === 404 || error.response?.status === 204) {
                setTransactions([]);
            } else if (error.response?.status) {
                // Only show error for actual server errors (500, 403, etc)
                showModalMessage(t('common.error'), t('budgetPage.loadFailed'));
            } else {
                // Network error or no response
                setTransactions([]);
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchAnimals = async () => {
        setAnimalsLoading(true);
        try {
            const response = await apiClient.get(`/animals`);
            setAnimals(response.data || []);
        } catch (error) {
            console.error('Error fetching animals:', error);
        } finally {
            setAnimalsLoading(false);
        }
    };

    // Litters the user can tag an expense to (optional picker on the expense/income form).
    const fetchLitters = async () => {
        try {
            const response = await apiClient.get(`/litters`);
            setLitters(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Error fetching litters:', error);
        }
    };

    const resetForm = () => {
        setFormData({
            type: 'animal-sale',
            animalId: '',
            animalName: '',
            price: '',
            date: new Date().toISOString().split('T')[0],
            buyer: '',
            seller: '',
            category: 'food',
            litterId: '',
            description: '',
            notes: ''
        });
        setSelectedSpecies('');
        setAnimalSearchQuery('');
        setUserSearchQuery('');
        setShowTypeSelection(true);
        setEditingTransaction(null);
    };

    const handleAddTransaction = () => {
        resetForm();
        setShowAddModal(true);
        if (onAddModalOpen) onAddModalOpen();
    };

    // After a file is attached/removed or a receipt number is issued, keep the open form and the
    // list in step with the saved transaction.
    const handleAttachmentsChanged = (updated) => {
        setEditingTransaction(updated);
        setTransactions(prev => prev.map(tx => (tx._id === updated._id ? updated : tx)));
    };

    const handleEditTransaction = (transaction) => {
        setFormData({
            type: transaction.type || transaction.transactionType || 'animal-sale',
            animalId: transaction.animalId || '',
            animalName: transaction.animalName || '',
            price: transaction.price.toString(),
            date: transaction.date.split('T')[0],
            buyer: transaction.buyer || '',
            seller: transaction.seller || '',
            category: transaction.category || 'food',
            litterId: transaction.litterId || '',
            description: transaction.description || '',
            notes: transaction.notes || ''
        });
        setEditingTransaction(transaction);
        setShowAddModal(true);
    };

    const handleSaveTransaction = async (e) => {
        e.preventDefault();
        
        // Price validation
        const priceValue = parseFloat(formData.price);
        if (!isNaN(priceValue) && priceValue < 0) {
            showModalMessage(t('common.error'), t('budgetPage.priceNegative'));
            return;
        }

        try {
            const transactionData = {
                ...formData,
                price: (formData.price === '' || formData.price === null || formData.price === undefined) ? 0 : parseFloat(formData.price)
            };

            // Transform transaction type for API (remove 'animal-' prefix)
            if (formData.type === 'animal-sale') {
                transactionData.type = 'sale';
            } else if (formData.type === 'animal-purchase') {
                transactionData.type = 'purchase';
            } else {
                transactionData.type = formData.type;
            }

            // Only expenses/income can be tagged to a litter; clear the tag for anything else.
            if (transactionData.type !== 'expense' && transactionData.type !== 'income') {
                transactionData.litterId = '';
            }

            if (editingTransaction) {
                await apiClient.put(
                    `/budget/transactions/${editingTransaction._id}`,
                    transactionData
                );
                showModalMessage(t('common.success'), t('budgetPage.updated'));
            } else {
                await apiClient.post(
                    `/budget/transactions`,
                    transactionData
                );
                showModalMessage(t('common.success'), t('budgetPage.added'));

                // Logging a sale doesn't change the animal's own status/list visibility 
                // offer to do that explicitly, since users often assume it happens automatically.
                if (transactionData.type === 'sale' && formData.animalId) {
                    if (window.confirm(t('budgetPage.saleArchivePrompt', { name: formData.animalName || formData.animalId }))) {
                        try {
                            await apiClient.put(
                                `/animals/${formData.animalId}`,
                                { status: 'Rehomed', archived: true }
                            );
                            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: formData.animalId, status: 'Rehomed', archived: true } }));
                            window.dispatchEvent(new Event('animals-changed'));
                        } catch (err) {
                            showModalMessage(t('common.error'), t('budgetPage.animalStatusFailed'));
                        }
                    }
                }
            }

            setShowAddModal(false);
            resetForm();
            fetchTransactions();
        } catch (error) {
            console.error('Error saving transaction:', error);
            console.error('Error response:', error.response?.data);
            showModalMessage(t('common.error'), error.response?.data?.message || t('budgetPage.saveFailed'));
        }
    };

    const handleDeleteTransaction = async (id) => {
        if (!window.confirm(t('budgetPage.confirmDelete'))) {
            return;
        }

        try {
            await apiClient.delete(`/budget/transactions/${id}`);
            showModalMessage(t('common.success'), t('budgetPage.deleted'));
            fetchTransactions();
        } catch (error) {
            console.error('Error deleting transaction:', error);
            showModalMessage(t('common.error'), t('budgetPage.deleteFailed'));
        }
    };

    const handleAnimalSelect = (animalId) => {
        const animal = animals.find(a => a.id_public === animalId);
        if (animal) {
            setFormData({
                ...formData,
                animalId: animal.id_public,
                animalName: animal.name
            });
        }
    };

    // Filter transactions
    const filteredTransactions = transactions.filter(transaction => {
        const matchesSearch = 
            transaction.animalName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            transaction.animalId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            transaction.buyer?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            transaction.seller?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            transaction.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            transaction.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            transaction.notes?.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesType = filterType === 'all' || transaction.type === filterType;
        
        const matchesYear = filterYear === 'all' || 
            new Date(transaction.date).getFullYear().toString() === filterYear;
        
        return matchesSearch && matchesType && matchesYear;
    });

    // Calculate statistics
    const stats = filteredTransactions.reduce((acc, transaction) => {
        // Handle both 'animal-sale'/'sale' formats
        if (transaction.type === 'animal-sale' || transaction.type === 'sale') {
            acc.totalSales += transaction.price;
            acc.salesCount++;
        } else if (transaction.type === 'animal-purchase' || transaction.type === 'purchase') {
            acc.totalPurchases += transaction.price;
            acc.purchasesCount++;
        } else if (transaction.type === 'income') {
            acc.totalIncome += transaction.price;
            acc.incomeCount++;
        } else if (transaction.type === 'expense') {
            acc.totalExpenses += transaction.price;
            acc.expenseCount++;
        }
        return acc;
    }, { totalSales: 0, totalPurchases: 0, totalIncome: 0, totalExpenses: 0, salesCount: 0, purchasesCount: 0, incomeCount: 0, expenseCount: 0 });

    const netProfit = (stats.totalSales + stats.totalIncome) - (stats.totalPurchases + stats.totalExpenses);

    // Get unique years from transactions
    const availableYears = [...new Set(transactions.map(tx => 
        new Date(tx.date).getFullYear().toString()
    ))].sort().reverse();

    // Export to CSV
    const exportToCSV = () => {
        const headers = [t('budgetPage.csvDate'), t('budgetPage.csvType'), t('budgetPage.csvAnimalId'), t('budgetPage.csvAnimalName'), t('budgetPage.csvPrice'), t('budgetPage.csvBuyer'), t('budgetPage.csvSeller'), t('budgetPage.csvNotes')];
        const rows = filteredTransactions.map(tx => [
            new Date(tx.date).toLocaleDateString(getDateLocale()),
            tx.type === 'sale' ? t('budgetPage.csvSale') : t('budgetPage.csvPurchase'),
            tx.animalId || '',
            tx.animalName || '',
            tx.price.toFixed(2),
            tx.buyer || '',
            tx.seller || '',
            tx.notes || ''
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        downloadBlob(blob, `transactions_${new Date().toISOString().split('T')[0]}.csv`);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="text-gray-600 dark:text-dark-text-secondary">{t('budgetPage.loading')}</div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-7xl mx-auto p-2 sm:p-4">
            {/* Header */}
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-3 sm:p-6 mb-4 sm:mb-6">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-dark-text flex items-center gap-2">
                        <DollarSign className="w-5 h-5 sm:w-7 sm:h-7 text-green-600 dark:text-green-400" />
                        {t('budgetPage.title')}
                        <InfoButton title={t('budgetPage.title')} lessonId="budget-tracker">
                            <p>{t('budgetPage.info1')}</p>
                            <p>{t('budgetPage.info2')}</p>
                        </InfoButton>
                    </h1>
                    <div className="flex flex-wrap items-center gap-2">
                        <label className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-gray-600 dark:text-dark-text-secondary">
                            {t('budgetPage.currency')}
                            <select
                                value={currency}
                                onChange={(e) => handleCurrencyChange(e.target.value)}
                                className="border border-gray-300 dark:border-dark-text-muted bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text rounded-lg px-2 py-1.5 text-xs sm:text-sm focus:ring-primary focus:border-primary"
                                title={t('budgetPage.currencyTitle')}
                            >
                                {currencyOptions.map(curr => (
                                    <option key={curr.code} value={curr.code}>
                                        {curr.symbol} {curr.code}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <button
                            onClick={exportToCSV}
                            className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 bg-gray-600 dark:bg-dark-surface hover:bg-gray-700 dark:hover:bg-dark-surface-hover text-white rounded-lg transition text-xs sm:text-base"
                            disabled={filteredTransactions.length === 0}
                        >
                            <Download className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                            <span className="hidden sm:inline">{t('budgetPage.export')}</span>
                        </button>
                        <button
                            onClick={handleAddTransaction}
                            data-tutorial-target="add-transaction-btn"
                            className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 bg-primary dark:bg-dark-primary hover:bg-primary/90 text-black font-semibold rounded-lg transition text-xs sm:text-base"
                        >
                            <Plus className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                            <span className="hidden sm:inline">{t('budgetPage.addTransaction')}</span>
                            <span className="sm:hidden">{t('budgetPage.addShort')}</span>
                        </button>
                    </div>
                </div>

                {/* Spending = what you paid. Usage = supplies you used (valued at cost per unit). */}
                <div className="flex gap-1 mb-3 sm:mb-4" role="tablist" aria-label={t('budgetPage.viewLabel')} data-testid="budget-view-switch">
                    {[['spending', t('budgetPage.tabSpending')], ['usage', t('budgetPage.tabUsage')], ['yearend', t('budgetPage.tabYearEnd')]].map(([key, label]) => (
                        <button
                            key={key}
                            type="button"
                            role="tab"
                            aria-selected={view === key}
                            onClick={() => setView(key)}
                            className={`px-3 py-1.5 text-sm rounded-lg font-medium transition ${view === key
                                ? 'bg-primary dark:bg-dark-primary text-black'
                                : 'bg-gray-100 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary hover:bg-gray-200 dark:hover:bg-dark-surface-hover'}`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {/* Statistics Cards */}
                {view === 'spending' && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4" data-tutorial-target="budget-overview">
                    <div className="bg-green-50 dark:bg-green-900/20 border-2 border-green-300 dark:border-green-700/60 rounded-lg p-2 sm:p-4">
                        <div className="text-green-600 dark:text-green-400 text-xs sm:text-sm font-medium mb-0.5 sm:mb-1 flex items-center gap-1">
                            <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            <span className="hidden sm:inline">{t('budgetPage.totalSales')}</span>
                            <span className="sm:hidden">{t('budgetPage.salesShort')}</span>
                        </div>
                        <div className="text-lg sm:text-2xl font-bold text-green-700 dark:text-green-300">
                            {getCurrencySymbol()}{stats.totalSales.toFixed(2)}
                        </div>
                        <div className="text-[10px] sm:text-xs text-green-600 dark:text-green-400 mt-0.5 sm:mt-1">
                            {stats.salesCount} <span className="hidden sm:inline">{t('budgetPage.transactionWord', { count: stats.salesCount })}</span>
                        </div>
                    </div>

                    <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-300 dark:border-red-700/60 rounded-lg p-2 sm:p-4">
                        <div className="text-red-600 dark:text-red-400 text-xs sm:text-sm font-medium mb-0.5 sm:mb-1 flex items-center gap-1">
                            <TrendingDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            <span className="hidden sm:inline">{t('budgetPage.totalPurchases')}</span>
                            <span className="sm:hidden">{t('budgetPage.purchasesShort')}</span>
                        </div>
                        <div className="text-lg sm:text-2xl font-bold text-red-700 dark:text-red-300">
                            {getCurrencySymbol()}{stats.totalPurchases.toFixed(2)}
                        </div>
                        <div className="text-[10px] sm:text-xs text-red-600 dark:text-red-400 mt-0.5 sm:mt-1">
                            {stats.purchasesCount} <span className="hidden sm:inline">{t('budgetPage.transactionWord', { count: stats.purchasesCount })}</span>
                        </div>
                    </div>

                    <div className={`${netProfit >= 0 ? 'bg-blue-50 dark:bg-dark-info-blue/20 border-blue-300 dark:border-dark-info-blue/60' : 'bg-orange-50 dark:bg-orange-900/20 border-orange-300 dark:border-orange-700/60'} border-2 rounded-lg p-2 sm:p-4`}>
                        <div className={`${netProfit >= 0 ? 'text-blue-600 dark:text-dark-info-blue' : 'text-orange-600 dark:text-orange-400'} text-xs sm:text-sm font-medium mb-0.5 sm:mb-1`}>
                            <span className="hidden sm:inline">{t('budgetPage.netProfitLoss')}</span>
                            <span className="sm:hidden">{t('budgetPage.netShort')}</span>
                        </div>
                        <div className={`text-lg sm:text-2xl font-bold ${netProfit >= 0 ? 'text-blue-700 dark:text-dark-info-blue' : 'text-orange-700 dark:text-orange-300'}`}>
                            {netProfit >= 0 ? '+' : ''}{getCurrencySymbol()}{Math.abs(netProfit).toFixed(2)}
                        </div>
                        <div className={`text-[10px] sm:text-xs ${netProfit >= 0 ? 'text-blue-600 dark:text-dark-info-blue' : 'text-orange-600 dark:text-orange-400'} mt-0.5 sm:mt-1`}>
                            {t('budgetPage.totalCount', { count: filteredTransactions.length })}
                        </div>
                    </div>

                    <div className="bg-purple-50 dark:bg-dark-accent-purple-bg border-2 border-purple-300 dark:border-dark-accent-purple/60 rounded-lg p-2 sm:p-4">
                        <div className="text-purple-600 dark:text-dark-accent-purple text-xs sm:text-sm font-medium mb-0.5 sm:mb-1 flex items-center gap-1">
                            <span className="hidden sm:inline">{t('budgetPage.averageSale')}</span>
                            <span className="sm:hidden">{t('budgetPage.avgShort')}</span>
                            <div className="relative group">
                                <Info size={14} className="text-purple-400 dark:text-dark-accent-purple cursor-help" />
                                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 dark:bg-dark-surface text-white dark:text-dark-text text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                                    {t('budgetPage.averageTooltip')}
                                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800 dark:border-t-dark-surface"></div>
                                </div>
                            </div>
                        </div>
                        <div className="text-2xl font-bold text-purple-700 dark:text-dark-accent-purple">
                            {getCurrencySymbol()}{stats.salesCount > 0 ? (stats.totalSales / stats.salesCount).toFixed(2) : '0.00'}
                        </div>
                        <div className="text-xs text-purple-600 dark:text-dark-accent-purple mt-1">
                            {t('budgetPage.perAnimalSold')}
                        </div>
                    </div>
                </div>
                )}
            </div>

            {view === 'usage' && <BudgetUsageView showModalMessage={showModalMessage} />}
            {view === 'yearend' && <BudgetYearEndView />}

            {view === 'spending' && (
            <>
            {/* Filters */}
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-2 sm:p-4 mb-4 sm:mb-6">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-4">
                    <div className="relative col-span-2 md:col-span-1">
                        <Search className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-dark-text-muted w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                        <input
                            type="text"
                            placeholder={t('budgetPage.searchPlaceholder')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-8 sm:pl-10 pr-2 sm:pr-3 py-1.5 sm:py-2 text-sm border border-gray-300 dark:border-dark-text-muted bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-primary focus:border-primary"
                        />
                    </div>

                    <div className="relative">
                        <Filter className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-dark-text-muted w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="w-full pl-8 sm:pl-10 pr-2 sm:pr-3 py-1.5 sm:py-2 text-sm border border-gray-300 dark:border-dark-text-muted bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text rounded-lg focus:ring-primary focus:border-primary"
                        >
                            <option value="all">{t('budgetPage.typeAll')}</option>
                            <option value="animal-sale">{t('budgetPage.typeSales')}</option>
                            <option value="animal-purchase">{t('budgetPage.typePurchases')}</option>
                            <option value="expense">{t('budgetPage.typeExpenses')}</option>
                            <option value="income">{t('budgetPage.typeIncome')}</option>
                        </select>
                    </div>

                    <div className="relative">
                        <Calendar className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-dark-text-muted w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                        <select
                            value={filterYear}
                            onChange={(e) => setFilterYear(e.target.value)}
                            className="w-full pl-8 sm:pl-10 pr-2 sm:pr-3 py-1.5 sm:py-2 text-sm border border-gray-300 dark:border-dark-text-muted bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text rounded-lg focus:ring-primary focus:border-primary"
                        >
                            <option value="all">{t('budgetPage.allYears')}</option>
                            {availableYears.map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Transactions List */}
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg overflow-hidden">
                {filteredTransactions.length === 0 ? (
                    <div className="text-center py-8 sm:py-12 text-gray-500 dark:text-dark-text-muted">
                        <DollarSign className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4 text-gray-300 dark:text-dark-border" />
                        <p className="text-base sm:text-lg font-medium">{t('budgetPage.emptyTitle')}</p>
                        <p className="text-xs sm:text-sm mt-1 sm:mt-2">{t('budgetPage.emptyHint')}</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs sm:text-sm">
                            <thead className="bg-gray-50 dark:bg-dark-surface border-b border-gray-200 dark:border-dark-border">
                                <tr>
                                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-[10px] sm:text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase">{t('budgetPage.colDate')}</th>
                                    <th className="hidden sm:table-cell px-2 sm:px-4 py-2 sm:py-3 text-left text-[10px] sm:text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase">{t('budgetPage.colType')}</th>
                                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-[10px] sm:text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase">{t('budgetPage.colAnimal')}</th>
                                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-[10px] sm:text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase">{t('budgetPage.colPrice')}</th>
                                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-[10px] sm:text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase">{t('budgetPage.colContact')}</th>
                                    <th className="hidden sm:table-cell px-2 sm:px-4 py-2 sm:py-3 text-left text-[10px] sm:text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase">{t('budgetPage.colNotes')}</th>
                                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-right text-[10px] sm:text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase">{t('budgetPage.colActions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-dark-border">
                                {filteredTransactions.map((transaction) => (
                                    <tr key={transaction._id} className="hover:bg-gray-50 dark:hover:bg-dark-surface-hover">
                                        <td className="px-2 sm:px-4 py-2 sm:py-3 text-[11px] sm:text-sm text-gray-700 dark:text-dark-text-secondary">
                                            {new Date(transaction.date).toLocaleDateString(getDateLocale())}
                                        </td>
                                        <td className="hidden sm:table-cell px-2 sm:px-4 py-2 sm:py-3 text-[11px] sm:text-sm">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                (transaction.type === 'animal-sale' || transaction.type === 'sale')
                                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' 
                                                    : (transaction.type === 'animal-purchase' || transaction.type === 'purchase')
                                                    ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                                                    : transaction.type === 'expense'
                                                    ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300'
                                                    : 'bg-blue-100 dark:bg-dark-info-blue/20 text-blue-800 dark:text-dark-info-blue'
                                            }`}>
                                                {(transaction.type === 'animal-sale' || transaction.type === 'sale')
                                                    ? t('budgetPage.badgeSale') 
                                                    : (transaction.type === 'animal-purchase' || transaction.type === 'purchase')
                                                    ? t('budgetPage.badgePurchase')
                                                    : transaction.type === 'expense'
                                                    ? t('budgetPage.badgeExpense')
                                                    : t('budgetPage.badgeIncome')}
                                            </span>
                                        </td>
                                        <td className="px-2 sm:px-4 py-2 sm:py-3 text-[11px] sm:text-sm text-gray-700 dark:text-dark-text-secondary w-28 sm:w-auto">
                                            {(transaction.type === 'animal-sale' || transaction.type === 'sale' || transaction.type === 'animal-purchase' || transaction.type === 'purchase') ? (
                                                <>
                                                    <div className="hidden sm:block font-medium truncate">{transaction.animalName || t('budgetPage.na')}</div>
                                                    <div className="break-words">{transaction.animalId}</div>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="font-medium break-words">{transaction.description || t('budgetPage.na')}</div>
                                                    {transaction.category && (
                                                        <div className="text-[9px] text-gray-500 dark:text-dark-text-muted break-words">{transaction.category}</div>
                                                    )}
                                                </>
                                            )}
                                        </td>
                                        <td className="px-2 sm:px-4 py-2 sm:py-3 text-[11px] sm:text-sm font-semibold text-gray-900 dark:text-dark-text whitespace-nowrap">
                                            {getCurrencySymbol()}{transaction.price.toFixed(2)}
                                        </td>
                                        <td className="px-2 sm:px-4 py-2 sm:py-3 text-[11px] sm:text-sm text-gray-700 dark:text-dark-text-secondary">
                                            {(transaction.type === 'animal-sale' || transaction.type === 'sale') ? transaction.buyer : (transaction.type === 'animal-purchase' || transaction.type === 'purchase') ? transaction.seller : '-'}
                                        </td>
                                        <td className="hidden sm:table-cell px-2 sm:px-4 py-2 sm:py-3 text-[11px] sm:text-sm text-gray-500 dark:text-dark-text-muted max-w-xs truncate">
                                            {transaction.notes || '-'}
                                            {(transaction.attachments || []).length > 0 && (
                                                <span className="ml-1 inline-flex items-center gap-0.5 text-gray-500" title={t('budgetPage.hasAttachments')} data-testid="row-attachments">
                                                    <Paperclip size={12} />{transaction.attachments.length}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-2 sm:px-4 py-2 sm:py-3 text-[11px] sm:text-sm text-right">
                                            <button
                                                onClick={() => handleEditTransaction(transaction)}
                                                className="text-blue-600 dark:text-dark-info-blue hover:text-blue-800 dark:hover:text-blue-300 mr-3"
                                                title={t('budgetPage.edit')} aria-label={t('budgetPage.edit')}
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteTransaction(transaction._id)}
                                                className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                                                title={t('budgetPage.delete')} aria-label={t('budgetPage.delete')}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            </>
            )}

            {/* Add/Edit Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[120] p-4">
                    <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">
                                {editingTransaction 
                                    ? t('budgetModal.titleEdit') 
                                    : showTypeSelection 
                                        ? t('budgetModal.titleAdd')
                                        : formData.type === 'animal-sale' 
                                            ? t('budgetModal.titleSale') 
                                            : formData.type === 'animal-purchase'
                                            ? t('budgetModal.titlePurchase')
                                            : formData.type === 'expense'
                                            ? t('budgetModal.titleExpense')
                                            : t('budgetModal.titleIncome')
                                }
                            </h2>
                            <button
                                onClick={() => {
                                    setShowAddModal(false);
                                    resetForm();
                                }}
                                aria-label={t('budgetModal.close')}
                                className="text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {/* Transaction Type Selection Screen */}
                        {!editingTransaction && showTypeSelection ? (
                            <div className="space-y-6">
                                <p className="text-center text-gray-600 dark:text-dark-text-secondary mb-2">{t('budgetModal.chooseType')}</p>
                                <p className="text-center text-xs text-gray-400 dark:text-dark-text-muted mb-8">{t('budgetModal.manualNote')}</p>
                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setFormData({ ...formData, type: 'animal-sale' });
                                            setShowTypeSelection(false);
                                        }}
                                        className="flex flex-col items-center justify-center p-6 border-2 border-gray-300 dark:border-dark-border rounded-xl hover:border-green-500 dark:hover:border-green-700 hover:bg-green-50 dark:hover:bg-green-900/20 transition-all"
                                    >
                                        <TrendingUp className="w-12 h-12 text-green-600 dark:text-green-400 mb-3" />
                                        <h3 className="text-lg font-bold text-gray-800 dark:text-dark-text mb-1">{t('budgetModal.saleTitle')}</h3>
                                        <p className="text-xs text-gray-600 dark:text-dark-text-secondary text-center">{t('budgetModal.saleHint')}</p>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setFormData({ ...formData, type: 'animal-purchase', seller: userProfile?.breederName || userProfile?.personalName || '' });
                                            setShowTypeSelection(false);
                                        }}
                                        className="flex flex-col items-center justify-center p-6 border-2 border-gray-300 dark:border-dark-border rounded-xl hover:border-red-500 dark:hover:border-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                                    >
                                        <TrendingDown className="w-12 h-12 text-red-600 dark:text-red-400 mb-3" />
                                        <h3 className="text-lg font-bold text-gray-800 dark:text-dark-text mb-1">{t('budgetModal.purchaseTitle')}</h3>
                                        <p className="text-xs text-gray-600 dark:text-dark-text-secondary text-center">{t('budgetModal.purchaseHint')}</p>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setFormData({ ...formData, type: 'expense' });
                                            setShowTypeSelection(false);
                                        }}
                                        className="flex flex-col items-center justify-center p-6 border-2 border-gray-300 dark:border-dark-border rounded-xl hover:border-orange-500 dark:hover:border-orange-700 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all"
                                    >
                                        <TrendingDown className="w-12 h-12 text-orange-600 dark:text-orange-400 mb-3" />
                                        <h3 className="text-lg font-bold text-gray-800 dark:text-dark-text mb-1">{t('budgetModal.expenseTitle')}</h3>
                                        <p className="text-xs text-gray-600 dark:text-dark-text-secondary text-center">{t('budgetModal.expenseHint')}</p>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setFormData({ ...formData, type: 'income' });
                                            setShowTypeSelection(false);
                                        }}
                                        className="flex flex-col items-center justify-center p-6 border-2 border-gray-300 dark:border-dark-border rounded-xl hover:border-blue-500 dark:hover:border-dark-info-blue hover:bg-blue-50 dark:hover:bg-dark-info-blue/20 transition-all"
                                    >
                                        <TrendingUp className="w-12 h-12 text-blue-600 dark:text-blue-400 mb-3" />
                                        <h3 className="text-lg font-bold text-gray-800 dark:text-dark-text mb-1">{t('budgetModal.incomeTitle')}</h3>
                                        <p className="text-xs text-gray-600 dark:text-dark-text-secondary text-center">{t('budgetModal.incomeHint')}</p>
                                    </button>
                                </div>
                            </div>
                        ) : (
                        <>
                        <form onSubmit={handleSaveTransaction} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">
                                    {t('budgetModal.date')}
                                </label>
                                <DatePicker
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    maxDate={new Date()}
                                    required
                                />
                            </div>

                            {/* Animal selection - MANUAL MODE: optional, TRANSFER MODE: required */}
                            {(formData.type === 'animal-sale' || formData.type === 'animal-purchase') && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">
                                        {t('budgetModal.selectAnimal')}
                                    </label>
                                    <div className="space-y-2">
                                        {/* Species filter */}
                                        <select
                                            value={selectedSpecies}
                                            onChange={(e) => {
                                                setSelectedSpecies(e.target.value);
                                                setFormData({ ...formData, animalId: '', animalName: '' });
                                                setAnimalSearchQuery('');
                                            }}
                                            className="w-full p-2 border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text rounded-lg focus:ring-primary focus:border-primary"
                                            disabled={animalsLoading}
                                        >
                                            <option value="">{animalsLoading ? t('budgetModal.loading') : t('budgetModal.allSpecies')}</option>
                                            {[...new Set(animals.map(a => a.species))].sort().map(species => (
                                                <option key={species} value={species}>
                                                    {getLocalizedSpeciesName(species)}
                                                </option>
                                            ))}
                                        </select>

                                        {/* Animal search + selection */}
                                        {formData.animalId ? (
                                            <div className="flex items-center justify-between w-full p-2 border border-gray-300 dark:border-dark-text rounded-lg bg-gray-50 dark:bg-dark-surface">
                                                <span className="text-gray-700 dark:text-dark-text-secondary text-sm">{formData.animalId} • {formData.animalName}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setFormData({ ...formData, animalId: '', animalName: '' });
                                                    }}
                                                    className="text-gray-400 dark:text-dark-text-muted hover:text-red-500 dark:hover:text-red-400 ml-2"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    value={animalSearchQuery}
                                                    onChange={(e) => setAnimalSearchQuery(e.target.value)}
                                                    placeholder={animalsLoading ? t('budgetModal.loadingAnimals') : t('budgetModal.searchAnimal')}
                                                    disabled={animalsLoading}
                                                    className="w-full p-2 border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-primary focus:border-primary"
                                                />
                                                {animalSearchQuery && !animalsLoading && (() => { // Show dropdown if query exists
                                                    const q = animalSearchQuery.toLowerCase();
                                                    const filtered = animals
                                                        .filter(a => !selectedSpecies || a.species === selectedSpecies)
                                                        .filter(a => a.soldStatus !== 'sold')
                                                        .filter(a => !q || a.name?.toLowerCase().includes(q) || a.id_public?.toLowerCase().includes(q))
                                                        .slice(0, 50);
                                                    return filtered.length > 0 ? (
                                                        <div className="absolute z-20 w-full mt-1 bg-white dark:bg-dark-card-bg border border-gray-300 dark:border-dark-text rounded-lg shadow-lg max-h-56 overflow-y-auto">
                                                            {filtered.map(animal => (
                                                                <button
                                                                    key={animal.id_public}
                                                                    type="button"
                                                                    onMouseDown={() => {
                                                                        handleAnimalSelect(animal.id_public);
                                                                    }}
                                                                    className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-dark-surface-hover border-b border-gray-50 dark:border-dark-border last:border-b-0"
                                                                >
                                                                    <span className="font-medium text-sm dark:text-dark-text">{animal.id_public}</span>
                                                                    <span className="text-gray-600 dark:text-dark-text-secondary text-sm"> • {animal.name}</span>
                                                                    {animal.species && <span className="text-xs text-gray-400 dark:text-dark-text-muted ml-1">({animal.species})</span>}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    ) : animalSearchQuery ? (
                                                        <div className="absolute z-20 w-full mt-1 bg-white dark:bg-dark-card-bg border border-gray-300 dark:border-dark-text rounded-lg shadow-lg p-3 text-center text-sm text-gray-500 dark:text-dark-text-muted">
                                                            {t('budgetModal.noAnimals')}
                                                        </div>
                                                    ) : null;
                                                })()}
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">
                                        {!animalsLoading && (
                                            selectedSpecies
                                                ? t('budgetModal.availableForSpecies', { count: animals.filter(a => a.species === selectedSpecies && a.soldStatus !== 'sold').length, species: getLocalizedSpeciesName(selectedSpecies) })
                                                : t('budgetModal.animalsHint', { count: animals.filter(a => a.soldStatus !== 'sold').length })
                                        )}
                                    </p>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">
                                    {t('budgetModal.price', { symbol: getCurrencySymbol() })}
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={formData.price}
                                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                    placeholder="0.00"
                                    className="w-full p-2 border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-primary focus:border-primary"
                                />
                            </div>

                            {/* Category field for expense/income */}
                            {(formData.type === 'expense' || formData.type === 'income') && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">
                                        {t('budgetModal.category')}
                                    </label>
                                    <select
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        className="w-full p-2 border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text rounded-lg focus:ring-primary focus:border-primary"
                                        required
                                    >
                                        <option value="food">{t('budgetCategory.food')}</option>
                                        <option value="housing">{t('budgetCategory.housing')}</option>
                                        <option value="medical">{t('budgetCategory.medical')}</option>
                                        <option value="equipment">{t('budgetCategory.equipment')}</option>
                                        <option value="other">{t('budgetCategory.other')}</option>
                                    </select>
                                </div>
                            )}

                            {/* Description field for expense/income */}
                            {(formData.type === 'expense' || formData.type === 'income') && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">
                                        {t('budgetModal.description')}
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder={t('budgetModal.descriptionPlaceholder')}
                                        className="w-full p-2 border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-primary focus:border-primary"
                                        required
                                    />
                                </div>
                            )}

                            {/* Optional litter tag for expense/income (shows up in that litter's Finances card) */}
                            {(formData.type === 'expense' || formData.type === 'income') && litters.length > 0 && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">
                                        {t('budgetModal.forLitter')}
                                    </label>
                                    <select
                                        value={formData.litterId}
                                        onChange={(e) => setFormData({ ...formData, litterId: e.target.value })}
                                        className="w-full p-2 border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text rounded-lg focus:ring-primary focus:border-primary"
                                        data-testid="budget-litter-select"
                                    >
                                        <option value="">{t('budgetModal.noLitter')}</option>
                                        {litters.filter(l => l.litter_id_public).map(l => (
                                            <option key={l.litter_id_public} value={l.litter_id_public}>
                                                {l.breedingPairCodeName ? `${l.breedingPairCodeName} (${l.litter_id_public})` : l.litter_id_public}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Buyer/Seller section for animal sales and purchases */}
                            {(formData.type === 'animal-sale' || formData.type === 'animal-purchase') && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">
                                        {formData.type === 'animal-sale' ? t('budgetModal.buyerName') : t('budgetModal.sellerName')}
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.type === 'animal-sale' ? formData.buyer : formData.seller}
                                        onChange={(e) => setFormData({ 
                                            ...formData, 
                                            [formData.type === 'animal-sale' ? 'buyer' : 'seller']: e.target.value 
                                        })}
                                        placeholder={formData.type === 'animal-sale' ? t('budgetModal.buyerPlaceholder') : t('budgetModal.sellerPlaceholder')}
                                        className="w-full p-2 border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-primary focus:border-primary"
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">
                                    {t('budgetModal.notes')}
                                </label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    placeholder={t('budgetModal.notesPlaceholder')}
                                    rows={3}
                                    className="w-full p-2 border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-primary focus:border-primary"
                                />
                            </div>

                            {/* Receipts & attachments need a saved transaction to attach to */}
                            {editingTransaction ? (
                                <TransactionAttachments
                                    transaction={editingTransaction}
                                    issuerName={userProfile?.breederName || userProfile?.personalName || ''}
                                    currencySymbol={getCurrencySymbol()}
                                    onChange={handleAttachmentsChanged}
                                />
                            ) : (
                                <p className="text-xs text-gray-500 dark:text-dark-text-muted">
                                    {t('budgetModal.saveFirst')}
                                </p>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="submit"
                                    className="flex-1 bg-primary dark:bg-dark-primary hover:bg-primary/90 text-black font-semibold py-2 px-4 rounded-lg transition"
                                >
                                    {editingTransaction ? t('budgetModal.update') : t('budgetModal.add')}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowAddModal(false);
                                        resetForm();
                                    }}
                                    className="flex-1 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text font-semibold py-2 px-4 rounded-lg transition"
                                >
                                    {t('budgetModal.cancel')}
                                </button>
                            </div>
                        </form>
                        </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default BudgetingTab;
