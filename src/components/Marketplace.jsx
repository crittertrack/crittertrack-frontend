import React, { useState, useEffect, useCallback } from 'react';
import i18n from '../i18n';
import { useTranslation } from 'react-i18next';
import { Search, X, Filter, ChevronLeft, ChevronRight, DollarSign, Heart, Mail, MapPin, Loader2, ShoppingBag, Tag, MessageSquare, Send } from 'lucide-react';
import apiClient from '../utils/apiClient';
import 'flag-icons/css/flag-icons.min.css';
import ViewAnimalModalV2 from './AnimalDetail/ViewAnimalModalV2';
import { getCountryFlag, getCountryName, US_STATES, getStateName } from '../utils/locationUtils';
import { getLocalizedSpeciesName } from '../utils/speciesUtils';
import InfoButton from './shared/InfoButton';
import { API_BASE_URL } from '../utils/apiConfig';
import { formatAnimalDisplayName } from '../utils/animalDisplayName';
import { getSalePlacementTypeLabel } from '../utils/placementUtils';

// Currency symbols
const currencySymbols = {
    'USD': '$',
    'EUR': '€',
    'GBP': '£',
    'CAD': 'CA$',
    'AUD': 'A$',
    'NZD': 'NZ$'
};

const formatPrice = (amount, currency) => {
    if (!amount) return i18n.t('marketplace.contactForPrice');
    const symbol = currencySymbols[currency] || currency + ' ';
    return `${symbol}${amount.toLocaleString()}`;
};

// Calculate age in years, months, and days
const calculateAge = (birthDate) => {
    if (!birthDate) return null;
    const birth = new Date(birthDate);
    const now = new Date();

    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    let days = now.getDate() - birth.getDate();

    if (days < 0) {
        months--;
        days += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); // Days in previous month
    }
    if (months < 0) {
        years--;
        months += 12;
    }

    let ageStr = '';
    if (years > 0) ageStr += `${years}y `;
    if (months > 0 || years > 0) ageStr += `${months}m `;
    if (days > 0 || ageStr === '') ageStr += `${days}d`;
    return ageStr.trim();
};

const Marketplace = ({ onViewAnimal, onViewProfile, authToken, userProfile, onStartConversation, showModalMessage }) => {
    const { t } = useTranslation();
    const [animals, setAnimals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Overlay modal state for animal details
    const [selectedAnimalForModal, setSelectedAnimalForModal] = useState(null);
    
    // Inquiry modal state
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquiryAnimal, setInquiryAnimal] = useState(null);
    const [inquiryMessage, setInquiryMessage] = useState('');
    const [sendingInquiry, setSendingInquiry] = useState(false);
    
    // Filters
    const [listingType, setListingType] = useState('all'); // 'all', 'sale', 'stud'
    const [placementFilter, setPlacementFilter] = useState('all'); // 'all', 'pet', 'breeder'
    const [searchQuery, setSearchQuery] = useState('');
    // Keep the text being typed separate from the search currently applied to the API.
    const [appliedSearchQuery, setAppliedSearchQuery] = useState('');
    const [selectedSpecies, setSelectedSpecies] = useState('');
    const [selectedGender, setSelectedGender] = useState('');
    const [selectedCountry, setSelectedCountry] = useState('');
    const [selectedState, setSelectedState] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    
    // Available filter options
    const [speciesOptions, setSpeciesOptions] = useState([]);
    const [countryOptions, setCountryOptions] = useState([]);
    
    // Pagination
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 21, // multiple of 3 so the lg:grid-cols-3 grid never ends on a partial row
        total: 0,
        totalPages: 0
    });

    // Fetch available species and countries for filters
    useEffect(() => {
        const fetchFilterOptions = async () => {
            try {
                const [speciesResponse, countriesResponse] = await Promise.all([
                    apiClient.get(`/public/marketplace/species`),
                    apiClient.get(`/public/marketplace/countries`)
                ]);
                setSpeciesOptions(speciesResponse.data || []);
                setCountryOptions(countriesResponse.data || []);
            } catch (err) {
                console.error('Failed to fetch filter options:', err);
            }
        };
        fetchFilterOptions();
    }, []);

    // Fetch marketplace animals
    const fetchAnimals = useCallback(async (page = 1) => {
        setLoading(true);
        setError(null);
        
        try {
            const params = new URLSearchParams();
            params.append('page', page);
            params.append('limit', pagination.limit);
            params.append('type', listingType);
            
            // Pet/Breeder placement applies to sale listings.
            if (placementFilter !== 'all' && listingType !== 'stud') {
                params.append('salePlacementType', placementFilter);
            }
            
            if (appliedSearchQuery) {
                params.append('search', appliedSearchQuery);
            }
            if (selectedSpecies) {
                params.append('species', selectedSpecies);
            }
            if (selectedGender) {
                params.append('gender', selectedGender);
            }
            if (selectedCountry) {
                params.append('country', selectedCountry);
            }
            if (selectedCountry === 'US' && selectedState) {
                params.append('state', selectedState);
            }

            const response = await apiClient.get(`/public/marketplace?${params.toString()}`, {
                headers: {
                    'Cache-Control': 'no-cache',
                    'Pragma': 'no-cache'
                }
            });
            setAnimals(response.data.animals || []);
            setPagination(response.data.pagination || { page: 1, total: 0, totalPages: 0 });
        } catch (err) {
            console.error('Failed to fetch marketplace:', err);
            setError(i18n.t('marketplace.failedToLoadMarketplacePlease'));
            setAnimals([]);
        } finally {
            setLoading(false);
        }
    }, [listingType, placementFilter, appliedSearchQuery, selectedSpecies, selectedGender, selectedCountry, selectedState, pagination.limit]);

    // Fetch on mount and whenever an applied filter changes.
    // Typing in the search box alone does not send a request; submitting does.
    useEffect(() => {
        fetchAnimals(1);
    }, [listingType, placementFilter, appliedSearchQuery, selectedSpecies, selectedGender, selectedCountry, selectedState]);

    // Keep visible marketplace entries in sync when another view updates an animal.
    useEffect(() => {
        const handleAnimalUpdated = (e) => {
            const updated = e.detail;
            if (!updated?.id_public) return;

            let matchedInCurrentPage = false;
            setAnimals(prev => {
                let changed = false;
                const next = prev.map(animal => {
                    if (animal.id_public !== updated.id_public) return animal;
                    matchedInCurrentPage = true;
                    changed = true;
                    return { ...animal, ...updated };
                });
                return changed ? next : prev;
            });

            if (selectedAnimalForModal?.id_public === updated.id_public) {
                setSelectedAnimalForModal(prev => prev ? { ...prev, ...updated } : prev);
            }

            // Listing-state changes can affect filter inclusion; refetch current page for correctness.
            if (matchedInCurrentPage && (
                updated.isForSale !== undefined ||
                updated.availableForBreeding !== undefined ||
                updated.salePriceAmount !== undefined ||
                updated.studFeeAmount !== undefined ||
                updated.status !== undefined
            )) {
                fetchAnimals(pagination.page || 1);
            }
        };

        window.addEventListener('animal-updated', handleAnimalUpdated);
        return () => window.removeEventListener('animal-updated', handleAnimalUpdated);
    }, [fetchAnimals, pagination.page, selectedAnimalForModal?.id_public]);

    // Handle search submit. Applying the query through state ensures the request
    // always uses the exact text submitted, rather than a stale input-state closure.
    const handleSearch = (e) => {
        e.preventDefault();
        const nextSearch = searchQuery.trim();

        if (nextSearch === appliedSearchQuery) {
            // Also allow the same search to be re-submitted from a later page.
            fetchAnimals(1);
        } else {
            setAppliedSearchQuery(nextSearch);
        }
    };

    // Handle page change
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            fetchAnimals(newPage);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    // Reset filters
    const resetFilters = () => {
        setSearchQuery('');
        setAppliedSearchQuery('');
        setSelectedSpecies('');
        setSelectedGender('');
        setSelectedCountry('');
        setSelectedState('');
        setPlacementFilter('all');
        setListingType('all');
    };

    const hasActiveFilters = searchQuery || selectedSpecies || selectedGender || selectedCountry || selectedState || placementFilter !== 'all' || listingType !== 'all';

    // Handle opening inquiry modal
    const handleOpenInquiry = (animal) => {
        if (!authToken) {
            showModalMessage?.(t('marketplace.loginRequired'), t('marketplace.pleaseLogInToContact'));
            return;
        }
        if (!userProfile) {
            showModalMessage?.(t('marketplace.profileRequired'), t('marketplace.pleaseCompleteYourProfileBefore'));
            return;
        }
        // Check if trying to message own animal
        if (animal.ownerInfo?.id_public === userProfile?.id_public) {
            showModalMessage?.(t('marketplace.info'), t('marketplace.thisIsYourOwnListing'));
            return;
        }
        
        // Pre-fill message with animal info
        const listingType = animal.isForSale ? 'for sale' : 'for stud';
        const animalDisplayName = formatAnimalDisplayName(animal);
        const defaultMessage = `Hi! I'm interested in your ${animal.species || 'animal'} "${animalDisplayName}" (${animal.id_public}) that you have listed ${listingType}. Could you please provide more information?`;
        
        setInquiryAnimal(animal);
        setInquiryMessage(defaultMessage);
        setShowInquiryModal(true);
    };

    // Handle sending inquiry
    const handleSendInquiry = async () => {
        if (!inquiryAnimal || !inquiryMessage.trim()) return;
        
        setSendingInquiry(true);
        try {
            // Get the owner's backend user ID
            const ownerResponse = await apiClient.get(`/public/profile/${inquiryAnimal.ownerInfo.id_public}`);
            const ownerBackendId = ownerResponse.data.userId_backend;
            
            if (!ownerBackendId) {
                throw new Error(t('marketplace.sellerNotFound'));
            }

            // Check if owner allows messages
            if (ownerResponse.data.allowMessages === false) {
                showModalMessage?.(t('marketplace.cannotSend'), t('marketplace.thisSellerHasDisabledMessages'));
                setShowInquiryModal(false);
                return;
            }

            // Send the message
            await apiClient.post(`/messages/send`, {
                receiverId: ownerBackendId,
                message: inquiryMessage.trim()
            });

            showModalMessage?.(t('marketplace.success'), t('marketplace.yourInquiryHasBeenSent'));
            setShowInquiryModal(false);
            setInquiryAnimal(null);
            setInquiryMessage('');
            
            // Optionally open the messages panel
            if (onStartConversation) {
                onStartConversation({
                    otherUserId: ownerBackendId,
                    otherUser: {
                        id_public: ownerResponse.data.id_public,
                        personalName: ownerResponse.data.personalName,
                        breederName: ownerResponse.data.breederName,
                        showPersonalName: ownerResponse.data.showPersonalName,
                        showBreederName: ownerResponse.data.showBreederName,
                        profileImage: ownerResponse.data.profileImage
                    }
                });
            }
        } catch (err) {
            console.error('Failed to send inquiry:', err);
            const errorMsg = err.response?.data?.error || err.message || t('marketplace.failedToSendInquiry');
            showModalMessage?.(t('marketplace.error'), errorMsg);
        } finally {
            setSendingInquiry(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-6 dark:bg-dark-card-bg">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-dark-text flex items-center gap-2">
                    <ShoppingBag className="text-accent" />
                    {t('marketplace.marketplace')}
                    <InfoButton title={t('marketplace.marketplace')} lessonId="marketplace-overview">
                        <p>{t('marketplace.browseAnimalsOtherBreedersHave')}</p>
                        <p>{t('marketplace.clickAnAnimalToSee')}</p>
                    </InfoButton>
                </h1>
                <p className="text-gray-600 dark:text-dark-text mt-1">{t('marketplace.browseAnimalsAvailableForSale')}</p>
            </div>

            {/* Listing Type Tabs */}
            <div className="flex gap-2 mb-4">
                <button
                    onClick={() => setListingType('all')}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition ${
                        listingType === 'all' 
                            ? 'bg-accent text-white' 
                            : 'bg-gray-100 dark:bg-dark-surface text-gray-700 dark:text-dark-text hover:bg-gray-200 dark:hover:bg-dark-surface-hover'
                    }`}
                >
                    {t('marketplace.allListings')}
                </button>
                <button
                    onClick={() => setListingType('sale')}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition flex items-center justify-center gap-2 ${
                        listingType === 'sale' 
                            ? 'bg-yellow-500 text-white' 
                            : 'bg-gray-100 dark:bg-dark-surface text-gray-700 dark:text-dark-text hover:bg-gray-200 dark:hover:bg-dark-surface-hover'
                    }`}
                >
                    <Tag size={18} />
                    {t('marketplace.forSale')}
                </button>
                <button
                    onClick={() => setListingType('stud')}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition flex items-center justify-center gap-2 ${
                        listingType === 'stud' 
                            ? 'bg-purple-600 text-white' 
                            : 'bg-gray-100 dark:bg-dark-surface text-gray-700 dark:text-dark-text hover:bg-gray-200 dark:hover:bg-dark-surface-hover'
                    }`}
                >
                    <Heart size={18} />
                    {t('marketplace.forStud')}
                </button>
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="mb-4">
                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-dark-text" size={20} />
                        <input
                            type="text"
                            placeholder={t('marketplace.searchByNameOrId')}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border dark:border-dark-text rounded-lg focus:ring-2 focus:ring-accent focus:border-accent bg-white dark:bg-dark-surface text-gray-900 dark:text-dark-text dark:placeholder-dark-text"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition"
                    >
                        {t('marketplace.search')}
                    </button>
                    <button
                        type="button"
                        onClick={() => setShowFilters(!showFilters)}
                        className={`px-4 py-2 rounded-lg transition flex items-center gap-2 ${
                            showFilters || hasActiveFilters
                                ? 'bg-accent text-white'
                                : 'bg-gray-100 dark:bg-dark-surface text-gray-700 dark:text-dark-text hover:bg-gray-200 dark:hover:bg-dark-surface-hover'
                        }`}
                    >
                        <Filter size={18} />
                        {t('marketplace.filters')}
                        {hasActiveFilters && !showFilters && (
                            <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                        )}
                    </button>
                </div>
            </form>

            {/* Filters Panel */}
            {showFilters && (
                <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg p-4 mb-4 border dark:border-dark-text">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1">{t('marketplace.species')}</label>
                            <select
                                value={selectedSpecies}
                                onChange={(e) => setSelectedSpecies(e.target.value)}
                                className="w-full px-3 py-2 border dark:border-dark-text rounded-lg focus:ring-2 focus:ring-accent focus:border-accent bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                            >
                                <option value="">{t('marketplace.allSpecies')}</option>
                                {speciesOptions.map((species) => (
                                    <option key={species} value={species}>{species}</option>
                                ))}
                            </select>
                        </div>
                        {listingType !== 'stud' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1">
                                    {t('marketplace.placementType', { defaultValue: 'Placement' })}
                                </label>
                                <select
                                    value={placementFilter}
                                    onChange={(e) => setPlacementFilter(e.target.value)}
                                    className="w-full px-3 py-2 border dark:border-dark-text rounded-lg focus:ring-2 focus:ring-accent focus:border-accent bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                >
                                    <option value="all">
                                        {t('marketplace.allPlacementTypes', { defaultValue: 'All placements' })}
                                    </option>
                                    <option value="pet">
                                        {t('marketplace.pet', { defaultValue: 'Pet only' })}
                                    </option>
                                    <option value="breeder">
                                        {t('marketplace.breeder', { defaultValue: 'Breeder only' })}
                                    </option>
                                    <option value="petBreeder">
                                        {t('marketplace.petBreeder', { defaultValue: 'Pet & Breeder' })}
                                    </option>
                                </select>
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1">{t('marketplace.gender')}</label>
                            <select
                                value={selectedGender}
                                onChange={(e) => setSelectedGender(e.target.value)}
                                className="w-full px-3 py-2 border dark:border-dark-text rounded-lg focus:ring-2 focus:ring-accent focus:border-accent bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                            >
                                <option value="">{t('marketplace.anyGender')}</option>
                                <option value="Male">{t('marketplace.male')}</option>
                                <option value="Female">{t('marketplace.female')}</option>
                                <option value="Intersex">{t('marketplace.intersex')}</option>
                                <option value="Mixed">{t('marketplace.mixed')}</option>
                                <option value="Unknown">{t('marketplace.unknown')}</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1">{t('marketplace.country')}</label>
                            <select
                                value={selectedCountry}
                                onChange={(e) => { setSelectedCountry(e.target.value); if (e.target.value !== 'US') setSelectedState(''); }}
                                className="w-full px-3 py-2 border dark:border-dark-text rounded-lg focus:ring-2 focus:ring-accent focus:border-accent bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                            >
                                <option value="">{t('marketplace.allCountries')}</option>
                                {countryOptions.map((country) => (
                                    <option key={country.code} value={country.code}>
                                        {country.flag} {country.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        {selectedCountry === 'US' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1">{t('marketplace.state')}</label>
                                <select
                                    value={selectedState}
                                    onChange={(e) => setSelectedState(e.target.value)}
                                    className="w-full px-3 py-2 border dark:border-dark-text rounded-lg focus:ring-2 focus:ring-accent focus:border-accent bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                >
                                    <option value="">{t('marketplace.allStates')}</option>
                                    {US_STATES.map((s) => (
                                        <option key={s.code} value={s.code}>{s.name}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                        <div className="flex items-end">
                            {hasActiveFilters && (
                                <button
                                    onClick={resetFilters}
                                    className="w-full px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition flex items-center justify-center gap-2"
                                >
                                    <X size={18} />
                                    {t('marketplace.clearFilters')}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Results Count */}
            <div className="flex justify-between items-center mb-4 text-sm text-gray-600 dark:text-dark-text">
                <span>
                    {loading ? t('common.loading') : t('marketplace.listingsFound', { count: pagination.total })}
                </span>
                {pagination.totalPages > 1 && (
                    <span>{t('marketplace.pageOf', { page: pagination.page, total: pagination.totalPages })}</span>
                )}
            </div>

            {/* Loading State */}
            {loading && (
                <div className="flex justify-center items-center py-12">
                    <Loader2 className="animate-spin text-accent" size={40} />
                </div>
            )}

            {/* Error State */}
            {error && !loading && (
                <div className="text-center py-12">
                    <p className="text-red-600 mb-4">{error}</p>
                    <button
                        onClick={() => fetchAnimals(1)}
                        className="px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition"
                    >
                        {t('marketplace.tryAgain')}
                    </button>
                </div>
            )}

            {/* Empty State */}
            {!loading && !error && animals.length === 0 && (
                <div className="text-center py-12 bg-gray-50 dark:bg-dark-surface rounded-lg">
                    <ShoppingBag className="mx-auto text-gray-400 dark:text-dark-text mb-4" size={48} />
                    <h3 className="text-lg font-medium text-gray-700 dark:text-dark-text mb-2">{t('marketplace.noListingsFound')}</h3>
                    <p className="text-gray-500 dark:text-dark-text mb-4">
                        {hasActiveFilters 
                            ? t('marketplace.tryAdjusting') 
                            : t('marketplace.checkBackLater')}
                    </p>
                    {hasActiveFilters && (
                        <button
                            onClick={resetFilters}
                            className="px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition"
                        >
                            {t('marketplace.clearFilters')}
                        </button>
                    )}
                </div>
            )}

            {/* Animal Cards */}
            {!loading && !error && animals.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    {animals.map((animal) => (
                        <AnimalCard 
                            key={animal._id || animal.id_public} 
                            animal={animal}
                            onViewAnimal={(id) => setSelectedAnimalForModal(animals.find(a => a.id_public === id))}
                            onViewProfile={onViewProfile}
                            onContactOwner={() => handleOpenInquiry(animal)}
                            isOwnListing={animal.ownerInfo?.id_public === userProfile?.id_public}
                            isLoggedIn={!!authToken}
                        />
                    ))}
                </div>
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-6">
                    <button
                        onClick={() => handlePageChange(pagination.page - 1)}
                        disabled={pagination.page <= 1}
                        className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    
                    {/* Page numbers */}
                    {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                        let pageNum;
                        if (pagination.totalPages <= 5) {
                            pageNum = i + 1;
                        } else if (pagination.page <= 3) {
                            pageNum = i + 1;
                        } else if (pagination.page >= pagination.totalPages - 2) {
                            pageNum = pagination.totalPages - 4 + i;
                        } else {
                            pageNum = pagination.page - 2 + i;
                        }
                        
                        return (
                            <button
                                key={pageNum}
                                onClick={() => handlePageChange(pageNum)}
                                className={`w-10 h-10 rounded-lg transition ${
                                    pageNum === pagination.page
                                        ? 'bg-accent text-white'
                                        : 'hover:bg-gray-100'
                                }`}
                            >
                                {pageNum}
                            </button>
                        );
                    })}
                    
                    <button
                        onClick={() => handlePageChange(pagination.page + 1)}
                        disabled={pagination.page >= pagination.totalPages}
                        className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            )}

            {/* Inquiry Modal */}
            {showInquiryModal && inquiryAnimal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
                        {/* Modal Header */}
                        <div className="p-4 border-b flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                <MessageSquare className="text-accent" size={20} />
                                {t('marketplace.contactSeller')}
                            </h3>
                            <button 
                                onClick={() => {
                                    setShowInquiryModal(false);
                                    setInquiryAnimal(null);
                                    setInquiryMessage('');
                                }}
                                className="text-gray-500 hover:text-gray-700 transition"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {/* Animal Info */}
                        <div className="p-4 bg-gray-50 border-b">
                            <div className="flex gap-3">
                                {(inquiryAnimal.imageUrl || inquiryAnimal.photoUrl) ? (
                                    <img 
                                        src={inquiryAnimal.imageUrl || inquiryAnimal.photoUrl} 
                                        alt={inquiryAnimal.name}
                                        className="w-16 h-16 rounded-lg object-cover"
                                    />
                                ) : (
                                    <div className="w-16 h-16 rounded-lg bg-gray-200 flex items-center justify-center">
                                        <ShoppingBag className="text-gray-400" size={24} />
                                    </div>
                                )}
                                <div className="flex-1">
                                    <h4 className="font-semibold text-gray-800">{inquiryAnimal.prefix && `${inquiryAnimal.prefix} `}{inquiryAnimal.name}{inquiryAnimal.suffix && ` ${inquiryAnimal.suffix}`}</h4>
                                    <p className="text-sm text-gray-600">{getLocalizedSpeciesName(inquiryAnimal.species)} • {inquiryAnimal.id_public}</p>
                                    <div className="flex gap-2 mt-1">
                                        {inquiryAnimal.isForSale && (
                                            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                                                {inquiryAnimal.salePlacementType ? getSalePlacementTypeLabel(inquiryAnimal.salePlacementType) : t('marketplace.forSale')}
                                            </span>
                                        )}
                                        {inquiryAnimal.availableForBreeding && (
                                            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                                                {t('marketplace.forStud')}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            {inquiryAnimal.ownerInfo && (
                                <div className="mt-3 pt-3 border-t border-gray-200 text-sm text-gray-600">
                                    <span className="font-medium">{t('marketplace.seller')}</span> {inquiryAnimal.ownerInfo.displayName}
                                    {inquiryAnimal.ownerInfo.country && (
                                        <span className="ml-2 text-gray-500">
                                            <MapPin size={12} className="inline mr-1" />
                                            {getCountryName(inquiryAnimal.ownerInfo.country)}{inquiryAnimal.ownerInfo.country === 'US' && inquiryAnimal.ownerInfo.state ? `, ${getStateName(inquiryAnimal.ownerInfo.state)}` : ''}
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Message Input */}
                        <div className="p-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                {t('marketplace.yourMessage')}
                            </label>
                            <textarea
                                value={inquiryMessage}
                                onChange={(e) => setInquiryMessage(e.target.value)}
                                placeholder={t('marketplace.writeYourMessageToThe')}
                                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent resize-none"
                                rows={5}
                                maxLength={1000}
                            />
                            <div className="text-right text-xs text-gray-500 mt-1">
                                {inquiryMessage.length}/1000
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="p-4 border-t flex gap-3">
                            <button
                                onClick={() => {
                                    setShowInquiryModal(false);
                                    setInquiryAnimal(null);
                                    setInquiryMessage('');
                                }}
                                className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                            >
                                {t('marketplace.cancel')}
                            </button>
                            <button
                                onClick={handleSendInquiry}
                                disabled={sendingInquiry || !inquiryMessage.trim()}
                                className="flex-1 py-2 px-4 bg-accent text-white rounded-lg hover:bg-accent/90 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {sendingInquiry ? (
                                    <>
                                        <Loader2 className="animate-spin" size={18} />
                                        {t('marketplace.sending')}
                                    </>
                                ) : (
                                    <>
                                        <Send size={18} />
                                        {t('marketplace.sendInquiry')}
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Animal Detail Modal Overlay */}
            {selectedAnimalForModal && (
                <ViewAnimalModalV2 
                    animal={selectedAnimalForModal}
                    userProfile={userProfile}
                    mode="public"
                    onClose={() => setSelectedAnimalForModal(null)}
                    API_BASE_URL={API_BASE_URL}
                    onViewProfile={onViewProfile}
                    onViewAnimal={onViewAnimal}
                    authToken={authToken}
                />
            )}
        </div>
    );
};

// Animal Card Component
const AnimalCard = ({ animal, onViewAnimal, onViewProfile, onContactOwner, isOwnListing, isLoggedIn }) => {
    const { t } = useTranslation();
    const isForSale = animal.isForSale;
    const isForStud = animal.availableForBreeding;

    const age = calculateAge(animal.birthDate);
    
    return (
        <div className="bg-white dark:bg-dark-surface rounded-xl shadow-md overflow-hidden hover:shadow-lg transition border border-gray-100 dark:border-dark-text">
            {/* Image */}
            <div className="relative h-48 bg-gray-100">
                {animal.imageUrl || animal.photoUrl ? (
                    <img
                        src={animal.imageUrl || animal.photoUrl}
                        alt={animal.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = '/placeholder-animal.png';
                        }}
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <ShoppingBag size={48} />
                    </div>
                )}
                
                {/* Listing Type Badges */}
                <div className="absolute top-2 left-2 flex gap-1">
                    {isForSale && (
                        <span className="bg-yellow-500 text-white text-xs font-medium px-2 py-1 rounded-full flex items-center gap-1">
                            <Tag size={12} />
                            {t('marketplace.forSale')}
                        </span>
                    )}
                    {isForStud && (
                        <span className="bg-purple-600 text-white text-xs font-medium px-2 py-1 rounded-full flex items-center gap-1">
                            <Heart size={12} />
                            {t('marketplace.forStud')}
                        </span>
                    )}
                </div>
                
                {/* Gender Badge */}
                {animal.gender && (
                    <span className={`absolute top-2 right-2 text-xs font-medium px-2 py-1 rounded-full ${
                        animal.gender === 'Male' 
                            ? 'bg-blue-100 text-blue-800' 
                            : animal.gender === 'Female'
                            ? 'bg-pink-100 text-pink-800'
                            : 'bg-gray-100 text-gray-800'
                    }`}>
                        {t(`marketplace.${String(animal.gender).toLowerCase()}`, { defaultValue: animal.gender })}
                    </span>
                )}
            </div>
            
            {/* Content */}
            <div className="p-4">
                {/* Name and ID */}
                <div className="flex justify-between items-start mb-2">
                    <h3 
                        className="font-semibold text-gray-800 dark:text-dark-text text-lg cursor-pointer hover:text-accent transition"
                        onClick={() => onViewAnimal && onViewAnimal(animal.id_public)}
                    >
                        {formatAnimalDisplayName(animal)}
                    </h3>
                    <span className="text-xs text-gray-500 dark:text-dark-text font-mono">
                        {animal.id_public}
                    </span>
                </div>
                
                {/* Species and Age */}
                <div className="text-sm text-gray-600 dark:text-dark-text mb-3">
                    <span>{getLocalizedSpeciesName(animal.species)}</span>
                    {age && <span className="mx-1">•</span>}
                    {age && <span>{age} {t('audit.marketplace.old')}</span>}
                    {(() => {
                        const variety = [animal.color, animal.markings, animal.coat, animal.earset].filter(Boolean).join(' ');
                        return variety && (
                        <div className="text-xs text-gray-500 dark:text-dark-text mt-1">
                            {variety}
                        </div>
                    );})()}
                </div>
                
                {/* Price */}
                <div className="flex flex-col gap-1 mb-3">
                    {isForSale && (
                        <div className="flex items-center text-yellow-600">
                            <span className="font-medium">
                                {animal.salePlacementType && (
                                    <span className="mr-2">
                                        {getSalePlacementTypeLabel(animal.salePlacementType)}
                                    </span>
                                )}
                                {formatPrice(animal.salePriceAmount, animal.salePriceCurrency)}
                            </span>
                        </div>
                    )}
                    {isForStud && (
                        <div className="flex items-center gap-2 text-purple-700">
                            <Heart size={16} />
                            <span className="font-medium">
                                {t('audit.marketplace.studFee')}: {formatPrice(animal.studFeeAmount, animal.studFeeCurrency)}
                            </span>
                        </div>
                    )}
                </div>
                
                {/* Owner Info */}
                {animal.ownerInfo && (
                    <div className="border-t dark:border-dark-text pt-3 mt-3">
                        <div 
                            className="flex items-center gap-2 text-sm text-gray-600 dark:text-dark-text cursor-pointer hover:text-accent transition"
                            onClick={() => onViewProfile && onViewProfile(animal.ownerInfo.id_public)}
                        >
                            {animal.ownerInfo.profileImage ? (
                                <img 
                                    src={animal.ownerInfo.profileImage} 
                                    alt=""
                                    className="w-6 h-6 rounded-full object-cover"
                                />
                            ) : (
                                <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                                    <span className="text-xs text-gray-500">
                                        {animal.ownerInfo.displayName?.charAt(0)?.toUpperCase() || '?'}
                                    </span>
                                </div>
                            )}
                            <span className="font-medium truncate">
                                {animal.ownerInfo.displayName}
                            </span>
                            {isOwnListing && (
                                <span className="ml-auto text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                                    {t('marketplace.yourListing')}
                                </span>
                            )}
                        </div>
                        {animal.ownerInfo.country && (
                            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-dark-text mt-1 ml-8">
                                <span className={`${getCountryFlag(animal.ownerInfo.country)} inline-block h-3 w-4`}></span>
                                <span>{getCountryName(animal.ownerInfo.country)}{animal.ownerInfo.country === 'US' && animal.ownerInfo.state ? `, ${getStateName(animal.ownerInfo.state)}` : ''}</span>
                            </div>
                        )}
                    </div>
                )}
                
                {/* Action Buttons */}
                <div className="flex gap-2 mt-3">
                    <button
                        onClick={() => onViewAnimal && onViewAnimal(animal.id_public)}
                        className="flex-1 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition font-medium text-sm"
                    >
                        {t('marketplace.viewDetails')}
                    </button>
                    {!isOwnListing && (
                        <button
                            onClick={onContactOwner}
                            className="py-2 px-3 bg-primary dark:bg-dark-primary text-white rounded-lg hover:bg-primary-dark transition flex items-center gap-1"
                            title={isLoggedIn ? t('marketplace.contactSellerTip') : t('marketplace.loginToContact')}
                        >
                            <MessageSquare size={16} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Marketplace;
