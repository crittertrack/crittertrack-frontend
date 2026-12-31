import React from 'react';
import i18n from '../i18n';

const FLAG_EMOJI_TO_CODE = {
    '🇩🇪': 'de',
    '🇬🇧': 'gb',
    '🇺🇸': 'us',
    '🇫🇷': 'fr',
    '🇮🇹': 'it',
    '🇪🇸': 'es',
    '🇳🇴': 'no',
    '🇸🇪': 'se',
    '🇨🇦': 'ca',
    '🇦🇺': 'au',
    '🇳🇿': 'nz',
    '🇨🇭': 'ch',
    '🇧🇪': 'be',
    '🇦🇹': 'at',
    '🇵🇹': 'pt',
    '🇳🇱': 'nl',
    '🇩🇰': 'dk',
    '🇮🇪': 'ie',
    '🇵🇱': 'pl',
    '🇨🇿': 'cz',
    '🇭🇺': 'hu',
    '🇷🇺': 'ru',
    '🇯🇵': 'jp',
    '🇰🇷': 'kr',
    '🇨🇳': 'cn',
    '🇮🇳': 'in',
    '🇧🇷': 'br',
    '🇲🇽': 'mx',
    '🇿🇦': 'za',
    '🇸🇬': 'sg',
    '🇭🇰': 'hk',
    '🇲🇾': 'my',
    '🇹🇭': 'th',
    '🇫🇮': 'fi',
};

const FLAG_REGEX = /(\p{Regional_Indicator}{2})/u;

export const stripManualFlagEmoji = (value = '') => {
    if (typeof value !== 'string') return '';
    const trimmed = value.trim();
    if (!trimmed) return '';
    const match = trimmed.match(FLAG_REGEX);
    if (!match) return trimmed;
    const withoutFlag = trimmed.replace(match[1], '').replace(/\s{2,}/g, ' ').trim();
    return withoutFlag;
};

export const getAnimalDisplayParts = (animal = {}) => {
    const rawSegments = [animal.prefix, animal.name, animal.suffix]
        .map((segment) => (typeof segment === 'string' ? segment.trim() : ''))
        .filter(Boolean);

    let flagCode = null;
    const segments = rawSegments.map((segment) => {
        const match = segment.match(FLAG_REGEX);
        if (!match) return segment;
        if (!flagCode) flagCode = FLAG_EMOJI_TO_CODE[match[1]] || null;
        return stripManualFlagEmoji(segment);
    }).filter(Boolean);

    const displayText = segments.join(' ');

    return {
        flagCode,
        displayText: displayText || rawSegments.join(' ') || i18n.t('common.unnamedAnimal'),
        segments,
    };
};

export const formatAnimalDisplayName = (animal = {}) => {
    if (!animal || typeof animal !== 'object') return i18n.t('common.unnamedAnimal');
    const { displayText } = getAnimalDisplayParts(animal);
    return displayText || i18n.t('common.unnamedAnimal');
};

export const AnimalNameWithFlag = ({
    animal,
    className = '',
    textClassName = '',
    flagClassName = 'inline-block h-4 w-6 align-middle rounded-sm border border-slate-200 dark:border-slate-700 overflow-hidden',
    wrapperClassName = 'flex w-full items-start justify-center gap-1.5 text-center',
    wrapperStyle = {},
    textStyle = {}
}) => {
    const { flagCode, displayText } = getAnimalDisplayParts(animal);
    const text =
        displayText ||
        [animal?.prefix, animal?.name, animal?.suffix]
            .filter(Boolean)
            .join(' ') ||
        i18n.t('common.unnamedAnimal');

    // Centred, unless the caller asks for text on the left
    const left = /\btext-left\b/.test(`${textClassName} ${wrapperClassName}`);

    const defaultStyle = {
    direction: 'ltr',
    display: 'inline-flex',
    alignItems: 'flex-start',
    justifyContent: left ? 'flex-start' : 'center',
    gap: '0.25rem',
    maxWidth: '100%',
    minWidth: 0,
    verticalAlign: 'baseline',
    textAlign: left ? 'left' : 'center',
};

    return (
        <span
            className={`${wrapperClassName} ${className}`.trim()}
            style={{ ...defaultStyle, ...wrapperStyle }}
        >
            {flagCode && (
                <span
                    className={`fi fi-${flagCode} ${flagClassName}`.trim()}
                    aria-label={i18n.t('audit.countryFlag', { code: flagCode.toUpperCase() })}
                    style={{
                        display: 'inline-block',
                        flex: '0 0 auto',
                        alignSelf: 'flex-start',
                        marginTop: '0.05rem',
                        lineHeight: 1
                    }}
                />
            )}

            <span
                className={textClassName}
                style={{
                    minWidth: 0,
                    maxWidth: '100%',
                    overflowWrap: 'anywhere',
                    wordBreak: 'break-word',
                    whiteSpace: 'normal',
                    display: 'block',
                    flex: '0 1 auto',
                    textAlign: left ? 'left' : 'center',
                    ...textStyle,
                }}
            >
                {text}
            </span>
        </span>
    );
};
