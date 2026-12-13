import React from 'react';
import { useTranslation } from 'react-i18next';
import { getLegalDoc } from '../../i18n/legal';

const CONTACT_EMAIL = 'crittertrackowner@gmail.com';

// Replaces the '{email}' token with a mailto link.
const withEmail = (text) => {
    const parts = String(text).split('{email}');
    if (parts.length === 1) return text;
    return parts.flatMap((part, i) => (i === 0 ? [part] : [
        <a key={i} href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">{CONTACT_EMAIL}</a>,
        part,
    ]));
};

const renderItem = (item) => (Array.isArray(item)
    ? <><strong>{item[0]}</strong> {withEmail(item[1])}</>
    : withEmail(item));

/**
 * Renders a legal document ('privacy' | 'terms') from src/i18n/legal in the active language.
 * Used by the login-flow modals and the standalone /privacypolicy page.
 */
const LegalDocument = ({ kind }) => {
    const { i18n } = useTranslation();
    const doc = getLegalDoc(kind, i18n.resolvedLanguage || i18n.language);

    return (
        <>
            <p className="text-sm text-gray-500 dark:text-dark-text-muted">{doc.updated}</p>
            {doc.sections.map((section, si) => (
                <section key={si} className={section.title ? '' : 'space-y-3'}>
                    {section.title && (
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-dark-text mb-3">{section.title}</h2>
                    )}
                    {section.blocks.map((block, bi) => (Array.isArray(block) ? (
                        <ul key={bi} className="list-disc ml-6 space-y-2 mt-3">
                            {block.map((item, ii) => <li key={ii}>{renderItem(item)}</li>)}
                        </ul>
                    ) : (
                        <p key={bi} className={section.title ? (bi === 0 ? '' : 'mt-3') : 'text-base leading-relaxed'}>{withEmail(block)}</p>
                    )))}
                </section>
            ))}
        </>
    );
};

export default LegalDocument;
