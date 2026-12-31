import React, { useMemo } from 'react';
import ReactDatePicker, { registerLocale } from 'react-datepicker';
import { useTranslation } from 'react-i18next';
import { nl, fr, de, it, es, pl } from 'date-fns/locale';
import { getDateLocale } from '../utils/dateLocale';
import 'react-datepicker/dist/react-datepicker.css';
import './DatePicker.css';

// English is built in.
registerLocale('nl', nl);
registerLocale('fr', fr);
registerLocale('de', de);
registerLocale('it', it);
registerLocale('es', es);
registerLocale('pl', pl);

/**
 * Custom DatePicker component that follows the app language
 * Wraps react-datepicker with consistent styling and locale-aware formatting
 */
const DatePicker = ({ 
    value, 
    onChange, 
    name,
    placeholder,
    className = "",
    disabled = false,
    minDate = null,
    maxDate = null,
    required = false,
    ...props 
}) => {
    const { i18n } = useTranslation();
    const language = (i18n?.language || 'en').slice(0, 2);

    // Same day/month order as the dates shown elsewhere
    const { dateFormat, placeholderText } = useMemo(() => {
        const locale = getDateLocale();
        const testDate = new Date(2024, 0, 31); // Jan 31, 2024
        const formatted = new Intl.DateTimeFormat(locale, {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).format(testDate);
        
        // Determine format from the formatted string
        let format = 'MM/dd/yyyy'; // Default US
        let placeholder = 'MM/DD/YYYY';
        
        if (formatted.startsWith('31')) {
            // Day first (e.g., UK, AU, most of Europe)
            format = 'dd/MM/yyyy';
            placeholder = 'DD/MM/YYYY';
        } else if (formatted.startsWith('2024')) {
            // Year first (e.g., China, Japan, Korea)
            format = 'yyyy/MM/dd';
            placeholder = 'YYYY/MM/DD';
        }
        
        return { dateFormat: format, placeholderText: placeholder };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [language]);

    // Parse date string safely without timezone issues
    // If value is YYYY-MM-DD, parse it as local date
    const dateValue = useMemo(() => {
        if (!value || value === '') return null;
        
        try {
            // If it's in YYYY-MM-DD format, parse as local date
            if (typeof value === 'string' && value.match(/^\d{4}-\d{2}-\d{2}/)) {
                const [year, month, day] = value.split('T')[0].split('-').map(Number);
                return new Date(year, month - 1, day);
            }
            
            // Otherwise try to parse normally
            const parsed = new Date(value);
            return isNaN(parsed.getTime()) ? null : parsed;
        } catch (e) {
            console.warn('[DatePicker] Failed to parse date:', value, e);
            return null;
        }
    }, [value]);

    const handleChange = (date) => {
        if (!date) {
            const event = { target: { value: '' } };
            if (name) event.target.name = name;
            onChange(event);
            return;
        }
        
        // Convert to YYYY-MM-DD format for backend compatibility
        // Use local date components to avoid timezone issues
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const isoDate = `${year}-${month}-${day}`;
        
        // Mimic input onChange event structure - include name if provided
        const event = { target: { value: isoDate } };
        if (name) event.target.name = name;
        onChange(event);
    };

    return (
        <ReactDatePicker
            selected={dateValue}
            onChange={handleChange}
            dateFormat={dateFormat}
            locale={language === 'en' ? undefined : language}
            placeholderText={placeholder || placeholderText}
            className={`date-picker-input ${className}`}
            disabled={disabled}
            minDate={minDate}
            maxDate={maxDate}
            showYearDropdown
            showMonthDropdown
            dropdownMode="select"
            autoComplete="off"
            required={required}
            {...props}
        />
    );
};

export default DatePicker;
