import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiClient from '../../utils/apiClient';
import { useTranslation } from 'react-i18next';
import { Users, Plus, Search, UserCheck, Loader2, Cat, Heart, MapPin } from 'lucide-react';
import InfoButton from '../shared/InfoButton';
import { ALL_CATEGORIES, contactHasCategory, getContactCategoryKeys, getCategoryLabel, categoryBadgeClass } from './contactCategories';

const ContactsListPage = ({ API_BASE_URL, authToken, showModalMessage }) => {
    const { t } = useTranslation();
    const [contacts, setContacts] = useState([]);
    const [filteredContacts, setFilteredContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [categoryFilter, setCategoryFilter] = useState(''); // '' = all, otherwise any category key ('owner', 'breeder', 'vet', ...)
    const [breederStatusFilter, setBreederStatusFilter] = useState('all'); // 'all', 'active', 'retired'
    const [searchTerm, setSearchTerm] = useState('');
    const [countryFilter, setCountryFilter] = useState('');
    const navigate = useNavigate();

    const countries = [...new Set(contacts.map(c => c.address?.country).filter(Boolean))].sort();

    useEffect(() => {
        fetchContacts();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [contacts, categoryFilter, breederStatusFilter, searchTerm, countryFilter]);

    const fetchContacts = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get(`/contacts`);
            setContacts(response.data);
        } catch (error) {
            console.error('Error fetching contacts:', error);
            showModalMessage(t('contacts.modalError'), t('contacts.loadFailed'));
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...contacts];
        if (categoryFilter) {
            filtered = filtered.filter(c => contactHasCategory(c, categoryFilter));
        }

        if (breederStatusFilter !== 'all') {
            filtered = filtered.filter(c => c.isBreeder && (c.breederStatus || 'active') === breederStatusFilter);
        }

        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(c =>
                (c.personalName && c.personalName.toLowerCase().includes(term)) ||
                (c.breederName && c.breederName.toLowerCase().includes(term))
            );
        }

        if (countryFilter) {
            filtered = filtered.filter(c => c.address?.country === countryFilter);
        }

        // Keep active contacts above retired breeders regardless of updatedAt order
        filtered.sort((a, b) => {
            const aRetired = a.isBreeder && (a.breederStatus || 'active') === 'retired' ? 1 : 0;
            const bRetired = b.isBreeder && (b.breederStatus || 'active') === 'retired' ? 1 : 0;
            return aRetired - bRetired;
        });

        setFilteredContacts(filtered);
    };

    const getDisplayName = (contact) => {
        const personalName = contact.personalName;

        const breederInfoParts = [];
        if (contact.prefix) breederInfoParts.push(contact.prefix);
        if (contact.breederName) breederInfoParts.push(contact.breederName);
        if (contact.suffix) breederInfoParts.push(contact.suffix);
        const breederInfoString = breederInfoParts.join(' • ');

        if (personalName) {
            if (contact.breederName) { // Only use parens if there is a breeder name
                return `${personalName} (${breederInfoString})`;
            }
            // No breeder name, so format is "Prefix Personal Suffix"
            const nameParts = [];
            if (contact.prefix) nameParts.push(contact.prefix);
            nameParts.push(personalName);
            if (contact.suffix) nameParts.push(contact.suffix);
            return nameParts.join(' ');
        }

        if (breederInfoString) {
            return breederInfoString;
        }

        return t('contacts.unnamedContact');
    };

    return (
        <div className="p-4 md:p-6">
            <div className="bg-white dark:bg-dark-card-bg rounded-lg shadow overflow-hidden">
                <header className="p-4 flex flex-wrap gap-3 justify-between items-center border-b border-gray-200 dark:border-dark-text-muted">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 dark:text-dark-text flex items-center gap-2">
                            <Users size={28} className="text-primary" />
                            {t('contacts.listTitle')}
                            <InfoButton title={t('contacts.listTitle')} lessonId="contacts-overview">
                                <p>{t('contacts.listInfoLine1')}</p>
                                <p>{t('contacts.listInfoLine2')}</p>
                            </InfoButton>
                        </h1>
                        <p className="text-sm text-gray-600 dark:text-dark-text-secondary mt-1">{t('contacts.listSubtitle')}</p>
                    </div>
                    <button
                        onClick={() => navigate('/contacts/new')}
                        className="bg-primary dark:bg-dark-primary hover:bg-primary-dark text-black font-semibold py-2 px-4 rounded-lg transition flex items-center gap-2"
                    >
                        <Plus size={18} /> {t('contacts.addContact')}
                    </button>
                </header>

                <div className="p-4 border-b border-gray-200 dark:border-dark-text-muted">
                    <div className="flex flex-col md:flex-row md:flex-wrap md:items-center gap-3">
                        <div className="relative md:w-56 md:flex-none">
                            <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-dark-text-muted" />
                            <input
                                type="text"
                                placeholder={t('contacts.searchByName')}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-dark-text-muted rounded-lg focus:ring-2 focus:ring-primary bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text dark:placeholder-dark-text-muted"
                            />
                        </div>
                        <div className="md:w-52 md:flex-none">
                            <select
                                aria-label={t('contacts.categoryAria')}
                                value={categoryFilter}
                                onChange={(e) => {
                                    setCategoryFilter(e.target.value);
                                    // Breeder status only applies to Breeders; clear it so a hidden filter can't linger.
                                    if (e.target.value !== 'breeder') setBreederStatusFilter('all');
                                }}
                                className="w-full px-4 py-2 border border-gray-300 dark:border-dark-text-muted rounded-lg focus:ring-2 focus:ring-primary bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                            >
                                <option value="">{t('contacts.allCategories')}</option>
                                {ALL_CATEGORIES.map(cat => (
                                    <option key={cat.key} value={cat.key}>{getCategoryLabel(cat.key)}</option>
                                ))}
                            </select>
                        </div>
                        <div className="md:w-52 md:flex-none">
                            <select
                                aria-label={t('contacts.countryAria')}
                                value={countryFilter}
                                onChange={(e) => setCountryFilter(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 dark:border-dark-text-muted rounded-lg focus:ring-2 focus:ring-primary bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                            >
                                <option value="">{t('contacts.allCountries')}</option>
                                {countries.map(country => (
                                    <option key={country} value={country}>
                                        {country}
                                    </option>
                                ))}
                            </select>
                        </div>
                        {categoryFilter === 'breeder' && (
                            <div className="md:w-56 md:flex-none">
                                <select
                                    aria-label={t('contacts.breederStatusAria')}
                                    value={breederStatusFilter}
                                    onChange={(e) => setBreederStatusFilter(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-dark-text-muted rounded-lg focus:ring-2 focus:ring-primary bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                >
                                    <option value="all">{t('contacts.allBreederStatus')}</option>
                                    <option value="active">{t('contacts.activeBreeders')}</option>
                                    <option value="retired">{t('contacts.retiredBreeders')}</option>
                                </select>
                            </div>
                        )}
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" size={32} /></div>
                ) : (
                    <div>
                        {filteredContacts.length > 0 ? (
                            <ul>
                                {filteredContacts.map(contact => (
                                    <li key={contact._id} className="border-b dark:border-dark-text-muted last:border-b-0">
                                        <Link to={`/contacts/${contact._id}/overview`} className="block p-4 hover:bg-gray-50 dark:hover:bg-dark-surface-hover transition-colors">
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <h3 className="font-semibold text-gray-800 dark:text-dark-text">{getDisplayName(contact)}</h3>
                                                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-500 dark:text-dark-text-muted">
                                                        {contact.linkedCTUID && (
                                                            <span className="flex items-center gap-1 font-mono">
                                                                <UserCheck size={14} /> {contact.linkedCTUID}
                                                            </span>
                                                        )}
                                                        {contact.address?.country && (
                                                            <span className="flex items-center gap-1">
                                                                <MapPin size={14} /> {contact.address.country}
                                                            </span>
                                                        )}
                                                        {contact.ownedAnimalsCount > 0 && (
                                                            <span className="flex items-center gap-1" title={t('contacts.ownedAnimalsTitle')}>
                                                                <Heart size={14} /> {contact.ownedAnimalsCount}
                                                            </span>
                                                        )}
                                                        {contact.bredAnimalsCount > 0 && (
                                                            <span className="flex items-center gap-1" title={t('contacts.bredAnimalsTitle')}>
                                                                <Cat size={14} /> {contact.bredAnimalsCount}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex gap-2 flex-shrink-0">
                                                    {getContactCategoryKeys(contact).map(key => (
                                                        <span key={key} className={`text-xs px-2 py-0.5 rounded-full ${categoryBadgeClass(key)}`}>
                                                            {getCategoryLabel(key)}{key === 'breeder' && (contact.breederStatus || 'active') === 'retired' ? ` (${t('contacts.retiredBadge')})` : ''}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="text-center py-12 text-gray-500 dark:text-dark-text-muted">{t('contacts.noContacts')}</div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ContactsListPage;