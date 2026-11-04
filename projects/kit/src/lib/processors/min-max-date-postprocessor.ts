import type {MaskitoPostprocessor} from '@maskito/core';

import {
    clamp,
    dateToSegments,
    isDateStringComplete,
    parseDateRangeString,
    parseDateString,
    segmentsToDate,
    toDateString,
} from '../utils';
import {clampDayToLastDayOfMonth} from '../utils/date/clamp-day-to-last-day-of-month';
import {raiseSegmentValueToMin} from '../utils/date/raise-segment-value-to-min';

const LEAP_YEAR = '1972';

export function createMinMaxDatePostprocessor({
    dateModeTemplate,
    min,
    max,
    dateSeparator,
    rangeSeparator = '',
}: {
    dateModeTemplate: string;
    min: Date;
    max: Date;
    rangeSeparator?: string;
    dateSeparator: string;
}): MaskitoPostprocessor {
    const modeYearWidth = dateModeTemplate.replaceAll(/[^y]/g, '').length;
    let lastValidatedValue = '';

    return ({value, selection}, initialElementState) => {
        const endsWithRangeSeparator = rangeSeparator && value.endsWith(rangeSeparator);
        const dateStrings = parseDateRangeString(value, dateModeTemplate, rangeSeparator);
        const previousValue =
            initialElementState.value === value && lastValidatedValue
                ? lastValidatedValue
                : initialElementState.value;

        const isFullValuePaste =
            initialElementState.value.length > 0 &&
            initialElementState.selection[0] === 0 &&
            initialElementState.selection[1] === initialElementState.value.length;

        const previousDateStrings = parseDateRangeString(
            previousValue,
            dateModeTemplate,
            rangeSeparator,
        );

        let validatedValue = '';

        for (const [index, dateString] of dateStrings.entries()) {
            validatedValue += validatedValue ? rangeSeparator : '';

            const parsedDate = parseDateString(dateString, dateModeTemplate);

            const previousParsedDate = previousDateStrings[index]
                ? parseDateString(previousDateStrings[index], dateModeTemplate)
                : null;

            const dateWithClampedDay = isFullValuePaste
                ? parsedDate
                : clampDayToLastDayOfMonth(parsedDate, previousParsedDate, modeYearWidth);

            if (!isDateStringComplete(dateString, dateModeTemplate)) {
                const fixedDate = raiseSegmentValueToMin(
                    dateWithClampedDay,
                    dateModeTemplate,
                );

                const fixedValue = toDateString(fixedDate, {dateMode: dateModeTemplate});
                const tail = dateString.endsWith(dateSeparator) ? dateSeparator : '';

                validatedValue += `${fixedValue}${tail}`;
                continue;
            }

            const date = segmentsToDate({year: LEAP_YEAR, ...dateWithClampedDay});
            const clampedDate = clamp(date, min, max);

            validatedValue += toDateString(dateToSegments(clampedDate), {
                dateMode: dateModeTemplate,
            });
        }

        const result = `${validatedValue}${endsWithRangeSeparator ? rangeSeparator : ''}`;

        lastValidatedValue = result;

        return {
            selection,
            value: result,
        };
    };
}
