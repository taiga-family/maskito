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

    return ({value, selection}) => {
        const endsWithRangeSeparator = rangeSeparator && value.endsWith(rangeSeparator);
        const dateStrings = parseDateRangeString(value, dateModeTemplate, rangeSeparator);
        let validatedValue = '';

        for (const dateString of dateStrings) {
            validatedValue += validatedValue ? rangeSeparator : '';

            const dateWithClampedDay = clampDayToLastDayOfMonth(
                parseDateString(dateString, dateModeTemplate),
                modeYearWidth,
            );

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

        return {
            selection,
            value: `${validatedValue}${endsWithRangeSeparator ? rangeSeparator : ''}`,
        };
    };
}
