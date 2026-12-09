import React from 'react';
import { useTranslation } from 'react-i18next';
import AnimalImage from '../shared/AnimalImage';

const AnimalImageUpload = ({ imageUrl, onFileChange, onDeleteImage, disabled = false, Trash2 }) => {
    const { t } = useTranslation();
    return (
    <div data-tutorial-target="animal-image-upload" className="flex items-center space-x-4">
        <div className="w-28 h-28 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center border">
            <AnimalImage src={imageUrl} alt={t('animalImageUpload.alt')} className="w-full h-full object-cover" iconSize={36} />
        </div>
        <div className="flex-1">
            <div className="flex items-center space-x-2">
                <label className={`inline-flex items-center px-4 py-2 bg-primary dark:bg-dark-primary text-black rounded-md cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary/90'}`}>
                    {t('animalImageUpload.changePhoto')}
                    <input type="file" accept="image/*" onChange={onFileChange} disabled={disabled} className="hidden" />
                </label>
                {imageUrl && onDeleteImage && Trash2 && (
                    <button
                        type="button"
                        onClick={onDeleteImage}
                        disabled={disabled}
                        className={`inline-flex items-center px-4 py-2 bg-red-500 text-white rounded-md ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-red-600'}`}
                        title={t('animalImageUpload.deleteImage')}
                    >
                        <Trash2 size={18} />
                    </button>
                )}
            </div>
            <p className="text-sm text-gray-500 mt-2">{t('animalImageUpload.compressedNote')}</p>
        </div>
    </div>
    );
};

export default AnimalImageUpload;
