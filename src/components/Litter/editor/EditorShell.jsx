import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { shownId } from '../../shared/NotSentBadge';
import { ArrowLeft, Check, Loader2, UserRound, CalendarDays, Heart, ChartNoAxesColumn, PawPrint, Target, Images } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import apiClient from '../../../utils/apiClient';
import { reconcileLitterFormCounts, setCullCount } from './litterFormModel';
import {
    EMPTY_LITTER_FORM, formFromLitter, initialExtras, validateLitterForm, isFormDirty, countLinkedBySex,
} from './litterFormModel';
import {
    createLitter, updateLitter, uploadLitterImage, updateLitterImageMetadata, deleteLitterImage, imageErrorMessage,
} from './litterSave';
import IdentityParentsSection from './sections/IdentityParentsSection';
import DatesReproductionSection from './sections/DatesReproductionSection';
import MatingBirthSection from './sections/MatingBirthSection';
import StatsSection from './sections/StatsSection';
import OffspringSection from './sections/OffspringSection';
import PhotosNotesSection from './sections/PhotosNotesSection';
import ObjectivesSection from './sections/ObjectivesSection';

const SECTIONS = [
    { id: 'identity', labelKey: 'secIdentity', icon: UserRound },
    { id: 'dates', labelKey: 'secDates', icon: CalendarDays },
    { id: 'mating', labelKey: 'secMating', icon: Heart },
    { id: 'stats', labelKey: 'secStats', icon: ChartNoAxesColumn },
    { id: 'offspring', labelKey: 'secOffspring', icon: PawPrint },
    { id: 'objectives', labelKey: 'secObjectives', icon: Target },
    { id: 'photos', labelKey: 'secPhotos', icon: Images },
];

const EMPTY_CREATE_COUNTS = { males: 0, females: 0, unknown: 0 };

// The form model returns these validation messages in English (and filters on them). Translate only when displayed.
const ERROR_KEYS = {
    'Select a sire.': 'selectSire',
    'Select a dam.': 'selectDam',
    'Sire and dam must be different animals.': 'sameAnimal',
    'Sire and dam must be the same species.': 'sameSpecies',
    'Birth date is after the dam\u2019s deceased date.': 'damDeceased',
    'Birth date is before the mating date.': 'birthBeforeMating',
};

/**
 * Full-page create/edit form. `litter` is the stored litter when editing, or null when creating.
 * `initialForm` holds values that are already filled in for a new litter (parents, species and note of a trial pair).
 * `onDone(litter)` is called after a successful save; `onCancel()` when the user backs out.
 */
export default function EditorShell({
    litter,
    initialForm,
    onDone,
    onCancel,
    userProfile,
    authToken,
    API_BASE_URL,
    showModalMessage,
    speciesOptions = [],
}) {
    const { t } = useTranslation();
    const isEdit = !!litter;
    const translateError = (msg) => (ERROR_KEYS[msg] ? t(`litters.editor.err.${ERROR_KEYS[msg]}`) : msg);

    const baseline = useMemo(() => (litter ? formFromLitter(litter) : { ...EMPTY_LITTER_FORM, ...initialForm }), [litter]); // eslint-disable-line react-hooks/exhaustive-deps
    const [form, setForm] = useState(baseline);
    const [extras, setExtras] = useState(litter ? initialExtras(litter) : { matingExtra: false, birthExtra: false, weaningExtra: false });
    const [section, setSection] = useState('identity');
    const [saving, setSaving] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const savingRef = useRef(false); // blocks double-submit even before the state update lands

    const [myAnimals, setMyAnimals] = useState([]);
    const [animalsLoaded, setAnimalsLoaded] = useState(false);
    const [sireAnimal, setSireAnimal] = useState(litter?.sire || null);
    const [damAnimal, setDamAnimal] = useState(litter?.dam || null);
    const [createCounts, setCreateCounts] = useState(EMPTY_CREATE_COUNTS);
    const [savedImages, setSavedImages] = useState(() => (litter?.images || []).map(image =>
        typeof image === 'string' ? { url: image } : image
    ));
    const [pendingImages, setPendingImages] = useState([]);
    const [unsavedPhotoKeys, setUnsavedPhotoKeys] = useState(() => new Set());
    const [uploading, setUploading] = useState(false);

    const setFields = useCallback((patch) => setForm(fd => ({ ...fd, ...patch })), []);
    const setField = useCallback((key, value) => setForm(fd => ({ ...fd, [key]: value })), []);
    const autoCalcAvailable = !!userProfile?.autoCalcAvailable;
    const autoCalcDueDate = userProfile?.uiPreferences?.autoCalcDueDate !== false;
    const autoCalcWeaningDate = userProfile?.uiPreferences?.autoCalcWeaningDate !== false;

    // Animals already linked to a different litter can't be linked here.
    const [takenIds, setTakenIds] = useState(() => new Set());
    useEffect(() => {
        let cancelled = false;
        apiClient.get('/litters')
            .then(r => {
                if (cancelled || !Array.isArray(r.data)) return;
                const ids = new Set();
                r.data.forEach(l => {
                    if (litter?._id && l._id === litter._id) return;
                    (l.offspringIds_public || []).forEach(id => ids.add(id));
                });
                setTakenIds(ids);
            })
            .catch(() => {});
        return () => { cancelled = true; };
    }, [litter?._id]);

    useEffect(() => {
        let cancelled = false;
        apiClient.get('/animals')
            .then(r => { if (!cancelled) setMyAnimals(Array.isArray(r.data) ? r.data : []); })
            .catch(() => { if (!cancelled) setMyAnimals([]); })
            .finally(() => { if (!cancelled) setAnimalsLoaded(true); });
        return () => { cancelled = true; };
    }, []);

    // Prefer the full animal record (has deceasedDate) over the trimmed copy on the litter.
    // Compute sire/dam - prefer the sireAnimal/damAnimal records (from the litter),
    // but also allow lookup from myAnimals when form has sireId_public set.
    // Guard for form being defined to prevent error when entering cull counts or other count fields.
    const sire = useMemo(() => {
      if (!form) return sireAnimal || null;
      return sireAnimal || (form.sireId_public ? myAnimals.find(a => a.id_public === form.sireId_public) : null);
    }, [myAnimals, sireAnimal, form?.sireId_public]); // eslint-disable-line react-hooks/exhaustive-deps
    const dam = useMemo(() => {
      if (!form) return damAnimal || null;
      return damAnimal || (form.damId_public ? myAnimals.find(a => a.id_public === form.damId_public) : null);
    }, [myAnimals, damAnimal, form?.damId_public]); // eslint-disable-line react-hooks/exhaustive-deps

    const errors = useMemo(() => validateLitterForm(form, { sire, dam }), [form, sire, dam]);
    const hasErrors = Object.keys(errors).length > 0;
    const dirty = isFormDirty(form, baseline) || pendingImages.length > 0 || unsavedPhotoKeys.size > 0
        || (createCounts.males || createCounts.females || createCounts.unknown);

    const linkedCounts = useMemo(() => countLinkedBySex(myAnimals, form?.linkedOffspringIds || []), [myAnimals, form?.linkedOffspringIds]);
    const warnings = useMemo(() => reconcileLitterFormCounts(form, myAnimals.filter(a => (form.linkedOffspringIds || []).includes(a.id_public))).warningItems, [form, myAnimals]);

    // Unsaved-changes guard. BrowserRouter has no useBlocker, so cover tab close/refresh here and
    // the in-app Back/Cancel buttons below.
    useEffect(() => {
        if (!dirty || saving) return undefined;
        const handler = (e) => { e.preventDefault(); e.returnValue = ''; };
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, [dirty, saving]);

    useEffect(() => () => pendingImages.forEach(p => URL.revokeObjectURL(p.previewUrl)), []); // eslint-disable-line react-hooks/exhaustive-deps

    const handleSelectParent = (role, animal) => {
        const key = role === 'sire' ? 'sireId_public' : 'damId_public';
        setForm(fd => ({ ...fd, [key]: animal?.id_public || '', species: fd.species || animal?.species || '' }));
        (role === 'sire' ? setSireAnimal : setDamAnimal)(animal || null);
    };

    // Changing species clears both parents (the pickers filter by species).
    const handleSelectSpecies = (name) => {
        setForm(fd => ({ ...fd, species: name, sireId_public: '', damId_public: '' }));
        setSireAnimal(null);
        setDamAnimal(null);
    };

    const stagePhoto = (file) => {
        if (pendingImages.length >= 5) return showModalMessage(t('common.error'), t('litters.editor.maxImages'));
        return setPendingImages(prev => [...prev, {
            file,
            previewUrl: URL.createObjectURL(file),
            caption: '',
            captureDate: '',
            offspringId_public: '',
            isCover: prev.length === 0,
        }]);
    };
    const removePending = (idx) => setPendingImages(prev => {
        URL.revokeObjectURL(prev[idx]?.previewUrl);
        const remaining = prev.filter((_, i) => i !== idx);
        if (prev[idx]?.isCover && remaining.length && !remaining.some(image => image.isCover)) {
            return remaining.map((image, i) => i === 0 ? { ...image, isCover: true } : image);
        }
        return remaining;
    });
    const updatePendingImage = (idx, patch) => setPendingImages(prev => prev.map((image, i) => ({
        ...image,
        ...(i === idx ? patch : {}),
        ...(patch.isCover && i !== idx ? { isCover: false } : {}),
    })));

    const uploadPhoto = async (file) => {
        if (savedImages.filter(i => i.r2Key !== '__uploading__').length >= 5) {
            return showModalMessage(t('common.error'), t('litters.editor.maxImages'));
        }
        const preview = URL.createObjectURL(file);
        setSavedImages(prev => [...prev, { url: preview, r2Key: '__uploading__' }]);
        setUploading(true);
        try {
            setSavedImages(await uploadLitterImage(litter._id, file));
        } catch (err) {
            setSavedImages(prev => prev.filter(i => i.r2Key !== '__uploading__'));
            showModalMessage(t('common.error'), imageErrorMessage(err, t('litters.editor.save.uploadFailed')));
        } finally {
            URL.revokeObjectURL(preview);
            setUploading(false);
        }
        return undefined;
    };

    const deletePhoto = async (r2Key) => {
        try {
            setSavedImages(await deleteLitterImage(litter._id, r2Key));
            setPhotoMetadataDirty(r2Key, false);
        } catch (err) {
            showModalMessage(t('common.error'), err.response?.data?.message || t('litters.editor.deleteImageFailed'));
        }
    };

    const savePhotoMetadata = async (r2Key, metadata) => {
        const images = await updateLitterImageMetadata(litter._id, r2Key, metadata);
        setSavedImages(images);
    };
    const setPhotoMetadataDirty = useCallback((r2Key, isDirty) => {
        setUnsavedPhotoKeys(current => {
            const next = new Set(current);
            if (isDirty) next.add(r2Key);
            else next.delete(r2Key);
            return next;
        });
    }, []);

    // Jump to the first section with a problem so the message is actually visible.
    const sectionForErrors = (errs) => {
        if (errs.sireId_public || errs.damId_public) return 'identity';
        if (errs.birthDate || errs.matingDate) return 'dates';
        return null;
    };

    const handleSave = async () => {
        if (savingRef.current) return;
        setSubmitted(true);
        if (hasErrors) {
            const target = sectionForErrors(errors);
            if (target) setSection(target);
            showModalMessage(t('common.error'), translateError(Object.values(errors)[0]));
            return;
        }
        savingRef.current = true;
        setSaving(true);
        try {
            const ctx = {
                myAnimals, pendingImages, createCounts, sire, dam, userProfile, authToken, API_BASE_URL,
                litterId: litter?._id, original: litter,
            };
            const result = isEdit ? await updateLitter(form, ctx) : await createLitter(form, ctx);
            if (result.status === 'cancelled') return;
            pendingImages.forEach(p => URL.revokeObjectURL(p.previewUrl));
            if (result.failedOffspring || result.failedImages) {
                const warnings = [];
                if (result.failedOffspring) warnings.push(t('litters.editor.placeholdersFailed', { count: result.failedOffspring }));
                if (result.failedImages) warnings.push(t('litters.editor.photosFailed', { count: result.failedImages }));
                showModalMessage(t('litters.editor.warningTitle'), t('litters.editor.savedWithWarnings', { details: warnings.join(t('litters.editor.and')) }));
            } else {
                showModalMessage(...(result.queued ? [t('offline.savedOfflineTitle'), t('offline.savedOffline')] : [t('common.success'), result.message]));
            }
            onDone(result.litter || litter, result.status);
        } catch (err) {
            console.error('Error saving litter:', err);
            const errorMessage = err.response?.data?.message || err.message || (isEdit ? t('litters.editor.updateFailed') : t('litters.editor.createFailed'));
            // Show specific error if available, otherwise generic message
            showModalMessage(t('common.error'), errorMessage);
            // Additional logging for debugging
            if (!err.response?.data?.message) {
                console.warn('Server did not return error message body. Full error:', err);
            }
        } finally {
            savingRef.current = false;
            setSaving(false);
        }
    };

    const handleCancel = () => {
        if (saving) return;
        if (dirty && !window.confirm(t('litters.editor.discardConfirm'))) return;
        onCancel();
    };

    // "Select a sire." style messages only appear after a save attempt; cross-field conflicts
    // (mixed species, dam deceased, birth before mating) show live.
    const visibleErrors = useMemo(() => {
        if (submitted) return errors;
        return Object.fromEntries(Object.entries(errors).filter(([, msg]) => !msg.startsWith('Select a')));
    }, [errors, submitted]);

    const displayErrors = useMemo(() => Object.fromEntries(Object.entries(visibleErrors).map(([k, msg]) => [k, translateError(msg)])), [visibleErrors, t]); // eslint-disable-line react-hooks/exhaustive-deps

    const sectionHasError = (id) => (
        (id === 'identity' && (visibleErrors.sireId_public || visibleErrors.damId_public))
        || (id === 'dates' && (visibleErrors.birthDate || visibleErrors.matingDate))
    );

    const renderSection = () => {
        switch (section) {
            case 'identity':
                return (
                    <IdentityParentsSection
                        form={form} setField={setField} errors={displayErrors} isEdit={isEdit}
                        sire={sire} dam={dam} onSelectParent={handleSelectParent} onSelectSpecies={handleSelectSpecies}
                        speciesOptions={speciesOptions} authToken={authToken} API_BASE_URL={API_BASE_URL} showModalMessage={showModalMessage}
                    />
                );
            case 'dates':
                return (
                    <DatesReproductionSection
                        form={form} setField={setField} setFields={setFields} errors={displayErrors} original={litter}
                        species={form?.species ?? ''} speciesOptions={speciesOptions}
                        autoCalcAvailable={autoCalcAvailable}
                        autoCalcDueDate={autoCalcDueDate}
                        autoCalcWeaningDate={autoCalcWeaningDate}
                    />
                );
            case 'mating':
                return <MatingBirthSection form={form} setField={setField} setFields={setFields} species={form?.species ?? ''} speciesOptions={speciesOptions} extras={extras} setExtras={setExtras} />;
            case 'stats':
                return <StatsSection form={form} setForm={setForm} setField={setField} linkedCounts={linkedCounts} warnings={warnings} species={form?.species ?? ''} speciesOptions={speciesOptions} />;
            case 'offspring':
                return (
                    <OffspringSection
                        form={form} setForm={setForm} myAnimals={myAnimals} animalsLoaded={animalsLoaded} takenIds={takenIds}
                        linkedCounts={linkedCounts} createCounts={createCounts} setCreateCounts={setCreateCounts}
                        isEdit={isEdit} species={form?.species ?? ''} speciesOptions={speciesOptions}
                    />
                );
            case 'objectives':
                return <ObjectivesSection form={form} setField={setField} />;
            default:
                return (
                    <PhotosNotesSection
                        form={form} setField={setField} isEdit={isEdit} savedImages={savedImages} pendingImages={pendingImages}
                        uploading={uploading} onUpload={uploadPhoto} onStage={stagePhoto}
                        onDeleteSaved={deletePhoto} onRemovePending={removePending}
                        onUpdatePending={updatePendingImage} onSaveImageMetadata={savePhotoMetadata}
                        onPhotoMetadataDirtyChange={setPhotoMetadataDirty}
                        linkedOffspring={myAnimals.filter(animal => (form.linkedOffspringIds || []).includes(animal.id_public))}
                    />
                );
        }
    };

    const index = SECTIONS.findIndex(s => s.id === section);

    const navBtn = 'px-3 py-2 rounded-lg border border-gray-300 dark:border-dark-border text-sm';

    return (
        <div className="w-full mx-auto p-4 pb-28 bg-white dark:bg-dark-card-bg rounded-xl shadow-sm" data-testid="litter-editor">
            <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                    <button type="button" onClick={handleCancel} className="p-2 rounded-lg border border-gray-300 dark:border-dark-border" aria-label={t('litters.editor.back')}>
                        <ArrowLeft size={16} />
                    </button>
                    <div className="min-w-0">
                        <h1 className="text-xl font-bold text-gray-900 dark:text-dark-text">{isEdit ? t('litters.editor.editTitle') : t('litters.editor.newTitle')}</h1>
                        {isEdit && <div className="text-xs text-gray-500 dark:text-dark-text-muted">{shownId(litter.litter_id_public)}</div>}
                    </div>
                </div>
                <div className="flex gap-2">
                    <button type="button" onClick={handleCancel} disabled={saving} className={navBtn}>{t('litters.editor.cancel')}</button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={saving || uploading}
                        className="px-4 py-2 rounded-lg bg-primary dark:bg-dark-primary text-black text-sm font-medium flex items-center gap-1 shadow-md disabled:opacity-60"
                    >
                        {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                        {saving ? t('litters.editor.saving') : isEdit ? t('litters.editor.saveChanges') : t('litters.editor.createLitter')}
                    </button>
                </div>
            </div>

            <div className="md:hidden mb-4">
                <select
                    aria-label={t('litters.editor.section')}
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-card-bg text-sm"
                >
                    {SECTIONS.map(s => <option key={s.id} value={s.id}>{t(`litters.editor.${s.labelKey}`)}{sectionHasError(s.id) ? ' \u26A0' : ''}</option>)}
                </select>
            </div>

            <div className="md:flex md:gap-6">
                <nav className="hidden md:block w-52 shrink-0 space-y-1" aria-label={t('litters.editor.sectionsNav')}>
                    {SECTIONS.map(s => (
                        <button
                            key={s.id}
                            type="button"
                            onClick={() => setSection(s.id)}
                            aria-current={section === s.id ? 'step' : undefined}
                            className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center justify-between ${section === s.id ? 'bg-cyan-100 text-cyan-900 font-medium' : 'text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface'}`}
                        >
                            <span className="flex items-center gap-2">
                                {s.icon && <s.icon size={14} />}
                                {t(`litters.editor.${s.labelKey}`)}
                            </span>
                            {sectionHasError(s.id) && <span className="text-red-600" aria-label={t('litters.editor.hasErrors')}>●</span>}
                        </button>
                    ))}
                </nav>
                <div className="flex-1 min-w-0">
                    {renderSection()}
                    <div className="mt-4 flex justify-end gap-2">
                        <button type="button" disabled={index <= 0} onClick={() => setSection(SECTIONS[index - 1].id)} className={`${navBtn} disabled:opacity-40`}>{t('litters.editor.previous')}</button>
                        <button type="button" disabled={index >= SECTIONS.length - 1} onClick={() => setSection(SECTIONS[index + 1].id)} className={`${navBtn} disabled:opacity-40`}>{t('litters.editor.next')}</button>
                    </div>
                </div>
            </div>

        </div>
    );
}
