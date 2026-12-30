import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BookmarkPlus, Check, Loader2 } from 'lucide-react';
import apiClient from '../../utils/apiClient';

/** Saves a sire and dam as a trial pair. Give it a key per pair, so its state never belongs to another pair. */
const SavePairButton = ({ sireId, damId }) => {
    const { t } = useTranslation();
    const [state, setState] = useState('idle'); // 'idle' | 'saving' | 'saved'
    const [error, setError] = useState('');

    const save = async (e) => {
        e.stopPropagation(); // the button can sit on a card that opens when it is clicked
        setState('saving');
        setError('');
        try {
            await apiClient.post('/pairing-ideas', { sireId, damId });
            setState('saved');
        } catch (err) {
            if (err.response?.status === 409) { setState('saved'); return; } // it was saved earlier
            setState('idle');
            setError(err.response?.data?.message || t('pairingIdeas.saveFailed'));
        }
    };

    return (
        <span className="inline-flex flex-col gap-1">
            <button type="button" onClick={save} disabled={state !== 'idle'} className="px-3 py-2 text-sm bg-white dark:bg-dark-card-bg border border-gray-300 dark:border-dark-text rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-dark-surface-hover disabled:opacity-70 transition flex items-center justify-center gap-2 font-semibold text-gray-700 dark:text-dark-text">
                {state === 'saving' && <Loader2 size={16} className="animate-spin" />}
                {state === 'saved' && <Check size={16} />}
                {state === 'idle' && <BookmarkPlus size={16} />}
                {t(state === 'saved' ? 'pairingIdeas.saved' : 'pairingIdeas.saveAs')}
            </button>
            {error && <span role="alert" className="text-xs text-red-700 dark:text-red-300">{error}</span>}
        </span>
    );
};

export default SavePairButton;
