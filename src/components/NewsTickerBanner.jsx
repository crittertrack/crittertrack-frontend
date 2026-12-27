import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import apiClient from '../utils/apiClient';
import { useNavigate } from 'react-router-dom';
import { resolveSupporterNames, isCTUID } from '../utils/supporterUtils';
import { Rss, BarChart2, Info, Heart, AlertTriangle, BookOpen, ClipboardList, Users, Gem, Flame } from 'lucide-react';
import './NewsTickerBanner.css';

const NewsTickerBanner = ({ authToken, API_BASE_URL, betaSurveyStatus, onReopenBetaSurvey }) => {
    const { t } = useTranslation();
  const [news, setNews] = useState([]);
  // Hardcoded supporters for display when no Ko-fi account or for testing
  // CTU41 has a breederName that will be displayed instead of the CTU ID
  // Loki is a subscriber with Gentle Supporter tier (🌱 = sprout icon for this tier)
  // Note: gems/flame icons are for usernames, not supporter tiers - this tier uses 🌱
  const hardcodedSupporters = [
    {
      isSubscription: true,
      name: 'Loki',
      tierName: '🌱 Gentle Supporter',
      breederName: 'Loki',
    },
    {
      isSubscription: true,
      name: 'Cornucopia Crittery',
      tierName: '🌱 Gentle Supporter',
      breederName: 'Cornucopia Crittery',
    },
  ];
  const [supporters, setSupporters] = useState([]);
  // Resolved display names keyed by supporter index. CTUIDs without a breederName
  // are looked up against the public profile so the breeder name shows instead.
  const [supporterDisplayNames, setSupporterDisplayNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNews = async () => {
      if (!authToken) {
        setLoading(false);
        return;
      }
      try {
        const response = await apiClient.get(`/notifications`);
        const allNotifications = Array.isArray(response.data) ? response.data : response.data?.notifications || [];
        
        const dismissedBroadcasts = JSON.parse(localStorage.getItem('dismissedBroadcasts') || '[]');

        const publicBroadcasts = allNotifications.filter(n => {
            const isPublicType = ['announcement', 'poll', 'info', 'broadcast'].includes(n.type);
            const isNotUrgent = n.broadcastType !== 'warning' && n.broadcastType !== 'alert';
            const isNotDismissed = !dismissedBroadcasts.includes(n._id);
            return isPublicType && isNotUrgent && isNotDismissed;
        });

        const sortedItems = publicBroadcasts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        setNews(sortedItems.slice(0, 5)); // Show latest 5 items in the ticker
      } catch (err) {
        console.error('Failed to fetch news for ticker:', err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, [authToken, API_BASE_URL]);

  // Public endpoint, works whether or not the visitor is logged in (shown on the login screen too)
  useEffect(() => {
    const fetchSupporters = async () => {
      try {
        const response = await apiClient.get(`/kofi/supporters`);
        const list = Array.isArray(response.data) ? response.data : [];
        // Combine hardcoded supporters with fetched ones, limit to 5 total
        const combined = [...hardcodedSupporters, ...list].slice(0, 5);
        setSupporters(combined);
        // Resolve any CTUIDs to their breeder name via the public profile.
        const names = await resolveSupporterNames(combined);
        const nameMap = {};
        names.forEach((name, index) => { nameMap[index] = name; });
        setSupporterDisplayNames(nameMap);
      } catch (err) {
        console.error('Failed to fetch supporters for ticker:', err);
        // Fall back to hardcoded supporters if API fails
        const fallback = hardcodedSupporters.slice(0, 5);
        setSupporters(fallback);
        const names = await resolveSupporterNames(fallback);
        const nameMap = {};
        names.forEach((name, index) => { nameMap[index] = name; });
        setSupporterDisplayNames(nameMap);
      }
    };
    fetchSupporters();
  }, [API_BASE_URL]);

  if (loading) {
    return null; // Don't render the banner while loading to prevent content/animation jumps
  }

  const getBroadcastIcon = (item) => {
    const isPoll = item.broadcastType === 'poll' || item.type === 'poll';
    const isAnnouncement = item.broadcastType === 'announcement' || item.type === 'announcement';

    if (isPoll) {
        return <BarChart2 size={14} className="inline-block mr-1.5 text-cyan-300 flex-shrink-0" />;
    }
    if (isAnnouncement) {
        return <Rss size={14} className="inline-block mr-1.5 text-purple-300 flex-shrink-0" />;
    }
    // Default to info
    return <Info size={14} className="inline-block mr-1.5 text-blue-300 flex-shrink-0" />;
  };

  const animationDuration = (news.length + supporters.length + 2) * 20; // Increased to make it slightly slower

  return (
    <div className="w-full bg-gradient-to-r from-blue-600 to-purple-700 text-white text-sm py-1 overflow-hidden relative rounded-lg">
      <div 
        className="news-ticker-container whitespace-nowrap"
        style={{ animationDuration: `${animationDuration}s` }}
      >
        <span className="inline-flex items-center px-4 font-semibold">
          <a
            href="https://ko-fi.com/crittertrack"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline flex items-center"
          >
            <Heart size={14} className="inline-block mr-1.5 text-pink-400 fill-current" />
            {t('notifications.bar.supportCrittertrackOnKoFi')}
          </a>
          <span className="mx-4">|</span>
        </span>
        {authToken && (
          <span className="inline-flex items-center px-4 font-semibold">
            <button
              onClick={() => navigate('/report')}
              className="hover:underline bg-transparent border-none text-white p-0 cursor-pointer flex items-center"
            >
              <AlertTriangle size={14} className="inline-block mr-1.5 text-yellow-300 flex-shrink-0" />
              {t('notifications.bar.reportABugOrIssue')}
            </button>
            <span className="mx-4">|</span>
          </span>
        )}
        {authToken && (
          <span className="inline-flex items-center px-4 font-semibold">
            <button
              onClick={() => navigate('/resources')}
              className="hover:underline bg-transparent border-none text-white p-0 cursor-pointer flex items-center"
            >
              <BookOpen size={14} className="inline-block mr-1.5 text-green-300 flex-shrink-0" />
              {t('notifications.bar.helpfulResources')}
            </button>
            <span className="mx-4">|</span>
          </span>
        )}
        {news.map((item, index) => (
          <span key={item._id} className="inline-flex items-center px-4 font-semibold">
            <button
              onClick={() => navigate('/news')}
              className="hover:underline bg-transparent border-none text-white p-0 cursor-pointer flex items-center"
            >
              {getBroadcastIcon(item)}
              {item.pollQuestion || item.title}
            </button>
            {(index < news.length - 1 || supporters.length > 0) && <span className="mx-4">|</span>}
          </span>
        ))}
        {supporters.map((supporter, index) => {
            // Prefer the CTUID->breederName resolution (fetched from the public profile).
            // Fall back to a synchronous computation for supporters resolved before the
            // async lookup finishes, or non-CTUID names carried over from the cache.
            const displayName =
                supporterDisplayNames[index] ??
                (isCTUID(supporter.name) && supporter.breederName
                    ? supporter.breederName
                    : supporter.name || '');

            return (
              <span key={`supporter-${index}`} className="inline-flex items-center px-4 font-semibold">
                <button
                  onClick={() => navigate('/supporters')}
                  className="hover:underline bg-transparent border-none text-white p-0 cursor-pointer flex items-center"
                >
                  {supporter.isSubscription ? (
                    <>
                      <Gem size={14} className="inline-block mr-1.5 text-cyan-300 flex-shrink-0" />
                      {t('notifications.bar.thankYouSubscription', { name: displayName, tier: supporter.tierName || t('notifications.bar.monthlySupporter') })}
                    </>
                  ) : (
                    <>
                      <Flame size={14} className="inline-block mr-1.5 text-orange-300 flex-shrink-0" />
                      {t('notifications.bar.thankYouSupport', { name: displayName })}
                    </>
                  )}
                </button>
                <span className="mx-4">|</span>
              </span>
            );
          })}
        {supporters.length > 0 && (
          <span className="inline-flex items-center px-4 font-semibold">
            <button
              onClick={() => navigate('/supporters')}
              className="hover:underline bg-transparent border-none text-white p-0 cursor-pointer flex items-center"
            >
              <Users size={14} className="inline-block mr-1.5 text-pink-200 flex-shrink-0" />
              {t('notifications.bar.seeAllSupporters')}
            </button>
          </span>
        )}
      </div>
    </div>
  );
};

export default NewsTickerBanner;