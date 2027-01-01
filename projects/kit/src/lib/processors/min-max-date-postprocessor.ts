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
import {raiseSegmentValueToMin} from '../utils/date/raise-segment-value-to-min';

const LEAP_YEAR = '1972';

export function createMinMaxDatePostprocessor({
    dateModeTemplate,
    min,
    max,
    dateSeparator,
    rangeSeparator = '',
    allowInvalidDate = false,
}: {
    dateModeTemplate: string;
    min: Date;
    max: Date;
    rangeSeparator?: string;
    dateSeparator: string;
    allowInvalidDate?: boolean;
}): MaskitoPostprocessor {
    return ({value, selection}) => {
        const endsWithRangeSeparator = rangeSeparator && value.endsWith(rangeSeparator);
        const dateStrings = parseDateRangeString(value, dateModeTemplate, rangeSeparator);
        let validatedValue = '';

        for (const dateString of dateStrings) {
            validatedValue += validatedValue ? rangeSeparator : '';

            const parsedDate = parseDateString(dateString, dateModeTemplate);

            if (!isDateStringComplete(dateString, dateModeTemplate)) {
                const fixedDate = raiseSegmentValueToMin(parsedDate, dateModeTemplate);
                const fixedValue = toDateString(fixedDate, {dateMode: dateModeTemplate});
                const tail = dateString.endsWith(dateSeparator) ? dateSeparator : '';

                validatedValue += `${fixedValue}${tail}`;
                continue;
            }

            const date = segmentsToDate({year: LEAP_YEAR, ...parsedDate});

            if (
                allowInvalidDate &&
                parsedDate.day &&
                date.getDate() !== Number(parsedDate.day)
            ) {
                validatedValue += toDateString(parsedDate, {dateMode: dateModeTemplate});
                continue;
            }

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
