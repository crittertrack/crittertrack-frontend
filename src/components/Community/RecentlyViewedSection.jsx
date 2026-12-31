import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { History, Cat, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import SectionCard, { linkClass } from './SectionCard';
import { DonationBadge } from '../../utils/donationUtils';
import { MemberIcon } from '../shared/MemberBadge';
import { getRecentlyViewed } from '../../utils/recentlyViewed';

const PREVIEW = 4;

const RecentlyViewedSection = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [items] = useState(() => getRecentlyViewed());
    const [showAll, setShowAll] = useState(false);
    const visible = showAll ? items : items.slice(0, PREVIEW);

    return (
        <SectionCard
            title={t('community.recentlyViewed')}
            icon={History}
            iconClass="text-primary-dark"
            action={items.length > PREVIEW && (
                <button type="button" onClick={() => setShowAll(v => !v)} className={linkClass}>
                    {showAll ? t('community.showLess') : t('community.viewAll')}
                </button>
            )}
        >
            {items.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-dark-text-muted">{t('community.recentlyViewedEmpty')}</p>
            ) : (
                <ul className="space-y-1">
                    {visible.map(item => {
                        const isAnimal = item.type === 'animal';
                        return (
                            <li key={`${item.type}-${item.id}`}>
                                <button
                                    type="button"
                                    onClick={() => navigate(isAnimal ? `/animal/${item.id}` : `/user/${item.id}`)}
                                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-surface-hover transition text-left"
                                >
                                    <span className={`w-11 h-11 flex-shrink-0 overflow-hidden bg-gray-100 dark:bg-dark-surface flex items-center justify-center text-gray-400 dark:text-dark-text-muted ${isAnimal ? 'rounded-lg' : 'rounded-full'}`}>
                                        {item.image ? (
                                            <img src={item.image} alt={item.name} loading="lazy" className="w-full h-full object-cover" />
                                        ) : isAnimal ? <Cat size={22} /> : <User size={22} />}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-center gap-1 font-semibold text-gray-800 dark:text-dark-text"><span className="truncate"><MemberIcon user={item.member} />{item.name}</span><DonationBadge user={item.member} size="xs" /></span>
                                        <span className="block text-xs text-gray-500 dark:text-dark-text-muted truncate">
                                            {isAnimal ? t('community.typeAnimal') : t('community.typeBreeder')}{item.subtitle ? ` · ${item.subtitle}` : ''}
                                        </span>
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </SectionCard>
    );
};

export default RecentlyViewedSection;
