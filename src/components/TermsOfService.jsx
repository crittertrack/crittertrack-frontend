import React from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import LegalDocument from './shared/LegalDocument';

const TermsOfService = ({ onClose }) => {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full my-8">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-xl flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">{t('auth.termsOfService')}</h1>
          <button onClick={onClose} aria-label={t('common.close')} className="text-gray-500 hover:text-gray-700 transition">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6 text-gray-700 max-h-[70vh] overflow-y-auto">
          <LegalDocument kind="terms" />
        </div>

        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-4 rounded-b-xl flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-primary dark:bg-dark-primary text-black font-semibold rounded-lg hover:bg-primary/90 transition"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;
