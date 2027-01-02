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
import {clampDayToLastDayOfMonth} from '../../../utils/date/clamp-day-to-last-day-of-month';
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
    const modeYearWidth = dateModeTemplate.replaceAll(/[^y]/g, '').length;

    return ({value, selection}) => {
        const [dateString, timeString] = splitDateTimeString(value, dateModeTemplate);
        const [meridiem = ''] =
            (fullDayPeriodRE && timeString.match(fullDayPeriodRE)) ?? [];

        const dateWithClampedDay = clampDayToLastDayOfMonth(
            parseDateString(dateString, dateModeTemplate),
            modeYearWidth,
        );

        const parsedTime = parseTimeString(
            timeString.slice(0, timeString.length - meridiem.length),
            timeMode,
        );

        if ((fullDayPeriodRE && !meridiem) || !isDateTimeStringComplete(value, format)) {
            const fixedDate = raiseSegmentValueToMin(
                dateWithClampedDay,
                dateModeTemplate,
            );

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

        const meridiemOffset = meridiem.toLowerCase() === pmSuffix ? 12 : 0;
        const timeForComparison = meridiem
            ? {
                  ...parsedTime,
                  hours: String((Number(parsedTime.hours ?? 0) % 12) + meridiemOffset),
              }
            : parsedTime;

        const date = segmentsToDate(dateWithClampedDay, timeForComparison);
        const clampedDate = clamp(date, min, max);
        const segments = dateToSegments(clampedDate);

        if (!meridiem) {
            const suffix = /\D+$/.exec(value)?.[0] ?? '';

            return {selection, value: `${toDateString(segments, format)}${suffix}`};
        }

        const hours = clampedDate.getHours();
        const period = `${CHAR_NO_BREAK_SPACE}${dayPeriod[hours >= 12 ? 1 : 0]}`;
        const suffix =
            period.toLowerCase() === meridiem.toLowerCase() ? meridiem : period;

        const displaySegments = {
            ...segments,
            hours: String(hours % 12 || 12).padStart(2, '0'),
        };

        return {selection, value: `${toDateString(displaySegments, format)}${suffix}`};
    };
}
