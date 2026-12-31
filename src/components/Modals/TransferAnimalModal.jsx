import React, { useState } from 'react';
import { DonationBadge } from '../../utils/donationUtils';
import { MemberIcon } from '../shared/MemberBadge';
import { useTranslation } from 'react-i18next';
import { X, Search, Loader2, Info, ArrowLeftRight, AlertTriangle } from 'lucide-react';
import ContractTerms, { isFilled, newTerms, useContractOptions } from '../contracts/ContractTerms';
import { getLocalizedSpeciesName } from '../../utils/speciesUtils';
import { useContracts } from '../contracts/ContractList';


const TransferAnimalModal = ({
    animal,
    animals,
    onClose,
    userQuery,
    setUserQuery,
    userResults,
    onSearchUsers,
    searching,
    searchPerformed,
    selectedUser,
    onSelectUser,
    price,
    setPrice,
    notes,
    setNotes,
    onSubmit,
    showModalMessage,
    // API_BASE_URL, // Not directly used in this component, can be removed if not needed elsewhere
    // authToken // Not directly used in this component, can be removed if not needed elsewhere
    bulkMode = false
}) => {
    const { t, i18n } = useTranslation();
    const [withContract, setWithContract] = useState(false);
    const [terms, setTerms] = useState(() => newTerms(i18n.language));
    const { options, error: optionsError } = useContractOptions();
    const { contracts } = useContracts();

    // Someone else made the profile, so the animal leaves the sender's account completely.
    const received = (animals?.length && bulkMode ? animals : [animal]).filter((a) => a?.originalCreatorId);
    const own = (bulkMode ? animals?.length || 0 : 1) - received.length;

    // I once agreed not to pass these on without consulting the person I got them from.
    const ids = received.map((a) => a.id_public);
    const promised = (Array.isArray(contracts) ? contracts : []).filter((c) => c.status === 'agreed' && c.to.isMe && ids.includes(c.animalId_public) && c.clauses.some(({ key }) => key === 'noPassingOn'));
    const contract = withContract ? terms : undefined;

    const handleUserSelect = (user) => {
        onSelectUser(user);
        setUserQuery(user.breederName || user.personalName || user.id_public); // Display selected user's name
    };

    const getDisplayName = (user) => {
        const parts = [];
        if (user.breederName) parts.push(user.breederName); // Always show breederName if present, regardless of showBreederName flag for internal selection
        if (user.personalName && user.showPersonalName) parts.push(user.personalName);
        return parts.join(' / ') || String(user.id_public || '') || t('modals.unknownUser');
    };

    if (!animal && (!animals || animals.length === 0)) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[150] p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto dark:bg-dark-card-bg">
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2 dark:text-dark-text">
                        <ArrowLeftRight size={20} /> {t('modals.transferOwnership')}
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <X size={24} />
                    </button>
                </div>

{/* Animal Info */}
                <div className="p-4 bg-gray-50 border-b dark:bg-dark-surface">
                    {bulkMode && animals && animals.length > 0 ? (
                        <div className="space-y-2">
                            <p className="text-sm font-medium text-gray-700 dark:text-dark-text">{t('modals.transferringAnimals', { count: animals.length })}</p>
                            <div className="max-h-40 overflow-y-auto space-y-2">
                                {animals.map((a) => (
                                    <div key={a.id_public} className="flex items-center gap-3">
                                        {(a.imageUrl || a.photoUrl) ? (
                                            <img src={a.imageUrl || a.photoUrl} alt={a.name} className="w-10 h-10 rounded object-cover" />
                                        ) : (
                                            <div className="w-10 h-10 rounded bg-gray-200 flex items-center justify-center dark:bg-dark-surface">
                                                <ArrowLeftRight className="text-gray-400" size={16} />
                                            </div>
                                        )}
                                        <div>
                                            <p className="text-sm font-medium text-gray-800 dark:text-dark-text">{String(a.name || '')}</p>
                                            <p className="text-xs text-gray-600 dark:text-dark-text-secondary">{getLocalizedSpeciesName(a.species) || ''} • {String(a.id_public || '')}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : animal ? (
                        <div className="flex items-center gap-3">
                            {(animal.imageUrl || animal.photoUrl) ? (
                                <img
                                    src={animal.imageUrl || animal.photoUrl}
                                    alt={animal.name}
                                    className="w-16 h-16 rounded-lg object-cover"
                                />
                            ) : (
                                <div className="w-16 h-16 rounded-lg bg-gray-200 flex items-center justify-center dark:bg-dark-surface">
                                    <ArrowLeftRight className="text-gray-400" size={24} />
                                </div>
                            )}
                            <div>
                                <h3 className="font-semibold text-gray-800 dark:text-dark-text">{String(animal.name || '')}</h3>
                                <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{getLocalizedSpeciesName(animal.species) || ''} • {String(animal.id_public || '')}</p>
                            </div>
                        </div>
                    ) : null}
                </div>

                {/* Form Content */}
                <div className="p-4 space-y-4">
                    {/* User Search */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2 dark:text-dark-text">
                            {t('modals.recipientLabel')}
                        </label>
                        <div className="relative">
                            {selectedUser ? (
                                <div className="flex items-center justify-between w-full p-2 border border-gray-300 rounded-lg bg-gray-50 dark:border-dark-text-muted dark:bg-dark-surface">
                                    <span className="text-gray-700 dark:text-dark-text"><MemberIcon user={selectedUser} />{getDisplayName(selectedUser)} <DonationBadge user={selectedUser} size="xs" /></span>
                                    <button
                                        type="button"
                                        onClick={() => onSelectUser(null)}
                                        className="text-gray-500 hover:text-red-500"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={userQuery}
                                            onChange={(e) => setUserQuery(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    onSearchUsers();
                                                }
                                            }}
                                            placeholder={t('modals.searchByNameOrId')}
                                            className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary dark:border-dark-text-muted bg-white dark:bg-dark-surface text-gray-900 dark:text-dark-text"
                                        />
                                        <button
                                            type="button"
                                            onClick={onSearchUsers}
                                            disabled={searching || String(userQuery || '').trim().length < 2}
                                            className="px-4 py-2 bg-primary dark:bg-dark-primary text-black rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                        >
                                            <Search className="w-4 h-4" />
                                            {searching ? t('modals.searching') : t('modals.search')}
                                        </button>
                                    </div>
                                    {userQuery.length >= 2 && userResults.length > 0 && (
                                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto dark:bg-dark-card-bg dark:border-dark-text-muted">
                                            {userResults.map(user => (
                                                <button
                                                    key={user.id_public}
                                                    type="button"
                                                    onClick={() => handleUserSelect(user)}
                                                    className="w-full text-left px-4 py-2 hover:bg-gray-100 border-b border-gray-100 last:border-b-0 dark:border-dark-border dark:hover:bg-dark-surface-hover"
                                                >
                                                    <div className="font-medium">{user.id_public}</div>
                                                    <div className="text-sm text-gray-600 dark:text-dark-text-secondary"><MemberIcon user={user} />{String(getDisplayName(user))} <DonationBadge user={user} size="xs" /></div>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                    {userQuery.length >= 2 && userResults.length === 0 && searchPerformed && !searching && (
                                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg p-4 text-center text-gray-500 dark:bg-dark-card-bg dark:border-dark-text-muted">
                                            {t('modals.noUsersFound')}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>

                    {/* Price */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2 dark:text-dark-text">
                            {t('modals.salePriceOptional')}
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            placeholder={t('modals.priceExample')}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary dark:border-dark-text-muted bg-white dark:bg-dark-surface text-gray-900 dark:text-dark-text"
                        />
                    </div>

                    {/* Notes */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2 dark:text-dark-text">
                            {t('modals.notesOptional')}
                        </label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder={t('modals.addAnyNotesForThe')}
                            rows={3}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary dark:border-dark-text-muted bg-white dark:bg-dark-surface text-gray-900 dark:text-dark-text"
                        />
                    </div>

                    {/* Contract */}
                    <div className="rounded-lg border border-gray-300 p-3 dark:border-dark-text-muted">
                        <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-gray-700 dark:text-dark-text">
                            <input type="checkbox" checked={withContract} onChange={(e) => setWithContract(e.target.checked)} className="h-4 w-4 rounded" />
                            {t('contracts.add')}
                        </label>
                        {withContract && (
                            <div className="mt-2 space-y-3">
                                <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t(bulkMode ? 'contracts.addInfoBulk' : 'contracts.addInfo')}</p>
                                <ContractTerms options={options} error={optionsError} value={terms} onChange={setTerms} showCurrency={parseFloat(price || '0') > 0} />
                            </div>
                        )}
                    </div>

                    {promised.map((c) => (
                        <p key={c._id} role="alert" className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-200">
                            <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" /> <span>{t('contracts.promised', { animal: c.animal.name, person: c.from.name })}</span>
                        </p>
                    ))}

                    {/* Info message */}
                    <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg dark:bg-green-900/20 dark:border-green-800">
                        <div className="flex items-start gap-2">
                            <Info className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <div className="text-xs text-green-800 dark:text-green-200">
                                <p className="font-semibold mb-1">🔄 {t('modals.transferOwnership')}</p>
                                <p>{t('modals.theRecipientWillReceiveA')}</p>
                                {own > 0 && <p className="mt-1">{t('ownership.modalOwn')}</p>}
                                {received.length > 0 && <p className="mt-1 font-semibold">{t('ownership.modalReceived', { names: received.map((a) => a.name || a.id_public).join(', ') })}</p>}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="p-4 border-t flex gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2 px-4 rounded-lg transition dark:bg-dark-surface dark:text-dark-text dark:hover:bg-dark-surface-hover"
                    >
                        {t('modals.cancel')}
                    </button>
<button
                        type="button"
                        onClick={() => {
                            if (bulkMode) {
                                onSubmit(contract);
                            } else if (animal && selectedUser) {
                                const computedTransferType = parseFloat(price || '0') > 0 ? 'sale' : 'gift';
                                onSubmit({
                                    animal: animal,
                                    recipient: selectedUser,
                                    price: price,
                                    notes: notes,
                                    recipientId: selectedUser.id_public,
                                    date: new Date().toISOString(),
                                    transferType: computedTransferType,
                                    contract,
                                });
                            }
                        }}
                        disabled={!selectedUser || (withContract && !isFilled(terms)) || (bulkMode ? !(animals && animals.length > 0) : !animal)}
                        className="flex-1 bg-primary dark:bg-dark-primary hover:bg-primary/90 text-black font-semibold py-2 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {t('modals.sendTransferRequest')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TransferAnimalModal;