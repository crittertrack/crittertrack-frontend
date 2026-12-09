import { Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const LoadingSpinner = () => {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-center p-8">
      <Loader2 className="animate-spin text-primary-dark mr-2" size={24} />
      <span className="text-gray-600">{t('common.loading')}</span>
    </div>
  );
};

export default LoadingSpinner;
