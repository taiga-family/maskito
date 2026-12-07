import type {MaskitoPostprocessor} from '@maskito/core';

import {
    CHAR_NO_BREAK_SPACE,
    DEFAULT_MAX_DATE,
    DEFAULT_MIN_DATE,
} from '../../../constants';
import {
    clamp,
    dateToSegments,
    isDateStringComplete,
    parseDateString,
    segmentsToDate,
    toDateString,
} from '../../../utils';
import {raiseSegmentValueToMin} from '../../../utils/date/raise-segment-value-to-min';
import {
    createDayPeriodMatchers,
    hasDayPeriod,
    parseTimeString,
} from '../../../utils/time';
import {type MaskitoTimeParams} from '../../time';
import {type MaskitoDateTimeParams} from '../date-time-params';
import {isDateTimeStringComplete, splitDateTimeString} from '../utils';

export function createMinMaxDateTimePostprocessor({
    dateModeTemplate,
    mode: timeMode,
    separators: timeSeparators,
    dayPeriod,
    min = DEFAULT_MIN_DATE,
    max = DEFAULT_MAX_DATE,
    dateTimeSeparator,
}: Pick<Required<MaskitoDateTimeParams>, 'dateTimeSeparator' | 'max' | 'min'> &
    Pick<Required<MaskitoTimeParams>, 'dayPeriod' | 'mode' | 'separators'> & {
        dateModeTemplate: string;
    }): MaskitoPostprocessor {
    const format = {
        dateMode: dateModeTemplate,
        dateTimeSeparator,
        timeMode,
        timeSeparators,
    };

    const fullDayPeriodRE = hasDayPeriod(dayPeriod)
        ? createDayPeriodMatchers(dayPeriod).fullDayPeriodRE
        : null;

    const pmSuffix = `${CHAR_NO_BREAK_SPACE}${dayPeriod[1].toLowerCase()}`;

    return ({value, selection}) => {
        const [dateString, timeString] = splitDateTimeString(value, dateModeTemplate);
        const [meridiem = ''] =
            (fullDayPeriodRE && timeString.match(fullDayPeriodRE)) ?? [];

        const parsedDate = parseDateString(dateString, dateModeTemplate);
        const parsedTime = parseTimeString(
            timeString.slice(0, timeString.length - meridiem.length),
            timeMode,
        );

        if ((fullDayPeriodRE && !meridiem) || !isDateTimeStringComplete(value, format)) {
            const fixedDate = raiseSegmentValueToMin(parsedDate, dateModeTemplate);

            const {year, month, day} = isDateStringComplete(dateString, dateModeTemplate)
                ? dateToSegments(clamp(segmentsToDate(fixedDate), min, max))
                : fixedDate;

            const fixedValue = toDateString(
                {
                    year,
                    month,
                    day,
                    ...parsedTime,
                },
                format,
            );

            const tail = value.slice(fixedValue.length);

            return {
                selection,
                value: `${fixedValue}${tail}`,
            };
        }

        if (meridiem) {
            const hours = Number(parsedTime.hours ?? 0) % 12;

            parsedTime.hours = String(
                meridiem.toLowerCase() === pmSuffix ? hours + 12 : hours,
            );
        }

        const clampedDate = clamp(segmentsToDate(parsedDate, parsedTime), min, max);
        const segments = dateToSegments(clampedDate);
        let suffix = /\D+$/.exec(value)?.[0] ?? '';

        if (meridiem) {
            const hours = clampedDate.getHours();
            const period = `${CHAR_NO_BREAK_SPACE}${dayPeriod[hours >= 12 ? 1 : 0]}`;

            segments.hours = String(hours % 12 || 12).padStart(2, '0');
            suffix = period.toLowerCase() === meridiem.toLowerCase() ? meridiem : period;
        }

        return {
            selection,
            value: `${toDateString(segments, format)}${suffix}`,
        };
    };
}
