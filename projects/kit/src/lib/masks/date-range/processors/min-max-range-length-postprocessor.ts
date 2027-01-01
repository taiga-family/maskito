import type {MaskitoPostprocessor} from '@maskito/core';

import {DEFAULT_MAX_DATE, DEFAULT_MIN_DATE} from '../../../constants';
import type {MaskitoDateSegments} from '../../../types';
import {
    appendDate,
    clamp,
    dateToSegments,
    identity,
    isDateStringComplete,
    isEmpty,
    parseDateRangeString,
    parseDateString,
    segmentsToDate,
    toDateString,
} from '../../../utils';

export function createMinMaxRangeLengthPostprocessor({
    dateModeTemplate,
    rangeSeparator,
    minLength,
    maxLength,
    min = DEFAULT_MIN_DATE,
    max = DEFAULT_MAX_DATE,
}: {
    dateModeTemplate: string;
    rangeSeparator: string;
    min?: Date;
    max?: Date;
    minLength?: Partial<MaskitoDateSegments<number>>;
    maxLength?: Partial<MaskitoDateSegments<number>>;
}): MaskitoPostprocessor {
    return isEmpty(minLength) && isEmpty(maxLength)
        ? identity
        : ({value, selection}) => {
              const dateStrings = parseDateRangeString(
                  value,
                  dateModeTemplate,
                  rangeSeparator,
              );

              if (
                  dateStrings.length !== 2 ||
                  dateStrings.some(
                      (date) => !isDateStringComplete(date, dateModeTemplate),
                  )
              ) {
                  return {value, selection};
              }

              const [fromDate, toDate] = dateStrings.map((dateString) =>
                  segmentsToDate(parseDateString(dateString, dateModeTemplate)),
              );

              if (!fromDate || !toDate) {
                  return {value, selection};
              }

              const minDistantToDate = appendDate(fromDate, minLength);
              const toDisplayString = (date: Date): string =>
                  toDateString(dateToSegments(date), {dateMode: dateModeTemplate});

              const shiftedRange =
                  minLength && minDistantToDate > max
                      ? getLatestRange({
                            max,
                            minLength,
                            // A mode without some segments (e.g. `mm/yyyy`) shows another date
                            toDisplayedDate: (date) =>
                                segmentsToDate(
                                    parseDateString(
                                        toDisplayString(date),
                                        dateModeTemplate,
                                    ),
                                ),
                            isAllowed: (from, to) =>
                                from >= toCalendarDay(min) &&
                                (isEmpty(maxLength) || appendDate(from, maxLength) >= to),
                        })
                      : null;

              if (shiftedRange) {
                  return {
                      selection,
                      value: shiftedRange.map(toDisplayString).join(rangeSeparator),
                  };
              }

              const maxDistantToDate = isEmpty(maxLength)
                  ? max
                  : appendDate(fromDate, maxLength);

              const minLengthClampedToDate = clamp(toDate, minDistantToDate, max);

              const minMaxLengthClampedToDate =
                  minLengthClampedToDate > maxDistantToDate
                      ? maxDistantToDate
                      : minLengthClampedToDate;

              return {
                  selection,
                  value:
                      dateStrings[0] +
                      rangeSeparator +
                      toDateString(dateToSegments(minMaxLengthClampedToDate), {
                          dateMode: dateModeTemplate,
                      }),
              };
          };
}

/**
 * Month lengths make `appendDate` differ by up to 3 days between directions
 * (e.g. around month ends), and it is not monotonic there,
 * so every day this close to the estimate is checked.
 */
const MAX_CORRECTION_DAYS = 4;

/**
 * The range with the latest start date that ends at `max`, meets `minLength`
 * and passes `isAllowed`, or `null` if there is none.
 * Both dates are checked as they will be displayed.
 */
function getLatestRange({
    max,
    minLength,
    toDisplayedDate,
    isAllowed,
}: {
    max: Date;
    minLength: Partial<MaskitoDateSegments<number>>;
    toDisplayedDate: (date: Date) => Date;
    isAllowed: (from: Date, to: Date) => boolean;
}): [Date, Date] | null {
    const toDate = toDisplayedDate(max);
    const estimate = appendDate(toDate, negate(minLength));

    for (let shift = MAX_CORRECTION_DAYS; shift >= -MAX_CORRECTION_DAYS; shift--) {
        const fromDate = toDisplayedDate(addDays(estimate, shift));

        if (
            fromDate <= toDate &&
            appendDate(fromDate, minLength) <= toDate &&
            isAllowed(fromDate, toDate)
        ) {
            return [fromDate, toDate];
        }
    }

    return null;
}

function addDays(date: Date, days: number): Date {
    const result = new Date(date);

    result.setDate(result.getDate() + days);

    return result;
}

function toCalendarDay(date: Date): Date {
    const result = new Date(date);

    result.setHours(0, 0, 0, 0);

    return result;
}

function negate({
    day = 0,
    month = 0,
    year = 0,
}: Partial<MaskitoDateSegments<number>>): Partial<MaskitoDateSegments<number>> {
    return {day: -day, month: -month, year: -year};
}
