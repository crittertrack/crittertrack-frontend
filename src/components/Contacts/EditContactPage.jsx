import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import apiClient from '../../utils/apiClient';
import { Save, X, User, Loader2, Search } from 'lucide-react';
import { UserSearchModal } from '../Modals/SearchModals';
import InfoButton from '../shared/InfoButton';
import CategoryPicker from './CategoryPicker';

const EditContactPage = ({ API_BASE_URL, authToken, showModalMessage, userProfile }) => {
    const { contactId } = useParams();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [formData, setFormData] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [showUserSearch, setShowUserSearch] = useState(false);
    const [linkedUserName, setLinkedUserName] = useState('');

    useEffect(() => {
        const fetchContact = async () => {
            try {
                setLoading(true);
                const response = await apiClient.get(`/contacts/${contactId}`);
                setFormData({
                    ...response.data,
                    breederStatus: response.data.breederStatus === 'retired' ? 'retired' : 'active',
                    categories: response.data.categories || [],
                    address: response.data.address || { street: '', city: '', state: '', postalCode: '', country: '' }
                });
            } catch (error) {
                console.error('Error fetching contact:', error);
                showModalMessage(t('contacts.modalError'), t('contacts.loadContactFailed'));
                navigate('/contacts');
            } finally {
                setLoading(false);
            }
        };
        fetchContact();
    }, [contactId, API_BASE_URL, authToken, navigate, showModalMessage, t]);

    useEffect(() => {
        if (formData?.linkedCTUID) {
            apiClient.get(`/public/profiles/search?query=${formData.linkedCTUID}&limit=1`)
                .then(res => {
                    const user = res.data?.[0];
                    if (user) {
                        const showPersonalName = user.showPersonalName ?? false;
                        const showBreederName = user.showBreederName ?? false;
                        let displayName;
                        if (showBreederName && showPersonalName && user.personalName && user.breederName) {
                            displayName = `${user.personalName} (${user.breederName})`;
                        } else if (showBreederName && user.breederName) {
                            displayName = user.breederName;
                        } else if (showPersonalName && user.personalName) {
                            displayName = user.personalName;
                        } else {
                            displayName = user.id_public || t('contacts.selectedUser');
                        }
                        setLinkedUserName(displayName);
                    } else {
                        setLinkedUserName(t('contacts.unknownUser'));
                    }
                })
                .catch(() => setLinkedUserName(t('contacts.unknownUser')));
        } else {
            setLinkedUserName('');
        }
    }, [formData?.linkedCTUID, API_BASE_URL]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleAddressChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            address: {
                ...prev.address,
                [name]: value
            }
        }));
    };

    const handleSelectUser = (user) => {
        if (user) {
            setFormData(prev => ({ ...prev, linkedCTUID: user.id_public }));
        }
        setShowUserSearch(false);
    };

    const handleClearLinkedUser = () => {
        setFormData(prev => ({ ...prev, linkedCTUID: '' }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.personalName && !formData.breederName) {
            showModalMessage(t('contacts.modalValidationError'), t('contacts.needName'));
            return;
        }
        if (!formData.isKeeper && !formData.isBreeder && formData.categories.length === 0) {
            showModalMessage(t('contacts.modalValidationError'), t('contacts.needCategory'));
            return;
        }

        setIsSaving(true);
        try {
            await apiClient.put(`/contacts/${contactId}`, formData);
            showModalMessage(t('contacts.modalSuccess'), t('contacts.contactUpdated'));
            navigate(`/contacts/${contactId}/overview`);
        } catch (error) {
            console.error('Error updating contact:', error);
            const errorMessage = error.response?.data?.message || t('contacts.unexpectedError');
            showModalMessage(t('contacts.modalError'), t('contacts.updateFailed', { message: errorMessage }));
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) {
        return <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" size={32} /></div>;
    }

    if (!formData) {
        return <div className="text-center py-12">{t('contacts.notFound')}</div>;
    }

    return (
        <div className="p-4 md:p-6 max-w-4xl mx-auto">
            <header className="bg-white rounded-lg shadow p-4 mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <User size={28} className="text-primary" />
                    {t('contacts.editTitle')}
                    <InfoButton title={t('contacts.editTitle')} lessonId="contacts-edit">
                        <p>{t('contacts.editInfo')}</p>
                    </InfoButton>
                </h1>
                <p className="text-sm text-gray-600 mt-1">{t('contacts.editSubtitle', { name: formData.personalName || formData.breederName })}</p>
            </header>

            <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Personal Name */}
                    <div>
                        <label htmlFor="personalName" className="block text-sm font-medium text-gray-700 mb-1">{t('contacts.personalName')}</label>
                        <input type="text" id="personalName" name="personalName" value={formData.personalName} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    {/* Breeder Name */}
                    <div>
                        <label htmlFor="breederName" className="block text-sm font-medium text-gray-700 mb-1">{t('contacts.kennelBreederName')}</label>
                        <input type="text" id="breederName" name="breederName" value={formData.breederName} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    {/* Prefix */}
                    <div>
                        <label htmlFor="prefix" className="block text-sm font-medium text-gray-700 mb-1">{t('contacts.prefix')}</label>
                        <p className="text-xs text-gray-500 mb-1">{t('contacts.prefixHint')}</p>
                        <input type="text" id="prefix" name="prefix" value={formData.prefix} onChange={handleInputChange} placeholder={t('contacts.prefixPlaceholder')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    {/* Suffix */}
                    <div>
                        <label htmlFor="suffix" className="block text-sm font-medium text-gray-700 mb-1">{t('contacts.suffix')}</label>
                        <p className="text-xs text-gray-500 mb-1">{t('contacts.suffixHint')}</p>
                        <input type="text" id="suffix" name="suffix" value={formData.suffix} onChange={handleInputChange} placeholder={t('contacts.suffixPlaceholder')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                </div>

                {/* Address */}
                <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-medium text-gray-800 mb-4">{t('contacts.addressHeading')}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label htmlFor="street" className="block text-sm font-medium text-gray-700 mb-1">{t('contacts.street')}</label>
                            <input type="text" id="street" name="street" value={formData.address.street} onChange={handleAddressChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" />
                        </div>
                        <div>
                            <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">{t('contacts.city')}</label>
                            <input type="text" id="city" name="city" value={formData.address.city} onChange={handleAddressChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" />
                        </div>
                        <div>
                            <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">{t('contacts.state')}</label>
                            <input type="text" id="state" name="state" value={formData.address.state} onChange={handleAddressChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" />
                        </div>
                        <div>
                            <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700 mb-1">{t('contacts.postalCode')}</label>
                            <input type="text" id="postalCode" name="postalCode" value={formData.address.postalCode} onChange={handleAddressChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" />
                        </div>
                        <div>
                            <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">{t('contacts.country')}</label>
                            <input type="text" id="country" name="country" value={formData.address.country} onChange={handleAddressChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" />
                        </div>
                    </div>
                </div>

                {/* Linked CTUID */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('contacts.linkedUser')}</label>
                    <div className="mt-1 p-3 w-full bg-gray-50 border border-gray-300 rounded-md min-h-[60px] flex items-center justify-between">
                        {formData.linkedCTUID && linkedUserName ? (
                            <div className="flex items-center gap-3">
                                <User size={20} className="text-gray-500" />
                                <div>
                                    <p className="font-semibold text-gray-800">{linkedUserName}</p>
                                    <p className="text-sm text-gray-500 font-mono">{formData.linkedCTUID}</p>
                                </div>
                            </div>
                        ) : (
                            <p className="text-gray-500">{t('contacts.noUserLinked')}</p>
                        )}
                        <div className="flex gap-2">
                            <button type="button" onClick={() => setShowUserSearch(true)} className="px-3 py-1 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">{formData.linkedCTUID ? t('contacts.change') : t('contacts.search')}</button>
                            {formData.linkedCTUID && (
                                <button type="button" onClick={handleClearLinkedUser} className="p-1.5 border border-gray-300 text-sm font-medium rounded-md text-red-600 bg-white hover:bg-red-50" title={t('contacts.clearLinkedUser')} aria-label={t('contacts.clearLinkedUser')}><X size={16} /></button>
                            )}
                        </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{t('contacts.linkedUserHint')}</p>
                </div>

                {/* Contact Type */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t('contacts.categoriesLabel')}</label>
                    <CategoryPicker value={formData} onChange={setFormData} />
                    {formData.isBreeder && (
                        <div className="flex gap-6 mt-3">
                            <div className="flex items-center">
                                <input id="breederStatusActive" name="breederStatus" type="radio" value="active" checked={formData.breederStatus === 'active'} onChange={handleInputChange} className="h-4 w-4 text-primary focus:ring-primary border-gray-300" />
                                <label htmlFor="breederStatusActive" className="ml-2 block text-sm text-gray-900">{t('contacts.statusActive')}</label>
                            </div>
                            <div className="flex items-center">
                                <input id="breederStatusRetired" name="breederStatus" type="radio" value="retired" checked={formData.breederStatus === 'retired'} onChange={handleInputChange} className="h-4 w-4 text-primary focus:ring-primary border-gray-300" />
                                <label htmlFor="breederStatusRetired" className="ml-2 block text-sm text-gray-900">{t('contacts.statusRetired')}</label>
                            </div>
                        </div>
                    )}
                </div>

                {/* Notes */}
                <div>
                    <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">{t('contacts.notesLabel')}</label>
                    <textarea id="notes" name="notes" rows="4" value={formData.notes} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" placeholder={t('contacts.notesPlaceholder')}></textarea>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                    <button type="button" onClick={() => navigate(`/contacts/${contactId}/overview`)} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition flex items-center gap-2"><X size={18} />{t('contacts.cancel')}</button>
                    <button type="submit" disabled={isSaving} className="px-4 py-2 bg-primary dark:bg-dark-primary text-black rounded-md hover:bg-primary-dark disabled:bg-gray-300 disabled:cursor-not-allowed transition flex items-center gap-2">
                        {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                        {isSaving ? t('contacts.saving') : t('contacts.saveChanges')}
                    </button>
                </div>
            </form>

            {showUserSearch && (
                <UserSearchModal
                    onClose={() => setShowUserSearch(false)}
                    onSelectUser={handleSelectUser}
                    showModalMessage={showModalMessage}
                    API_BASE_URL={API_BASE_URL}
                    userProfile={userProfile}
                />
            )}
        </div>
    );
};

export default EditContactPage;