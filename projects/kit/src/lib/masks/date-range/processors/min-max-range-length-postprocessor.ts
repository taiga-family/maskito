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

              const shiftedFromDate =
                  minLength && minDistantToDate > max
                      ? getLatestFromDate(
                            max,
                            minLength,
                            (from) =>
                                from >= toCalendarDay(min) &&
                                (isEmpty(maxLength) ||
                                    appendDate(from, maxLength) >= toCalendarDay(max)),
                        )
                      : null;

              if (shiftedFromDate) {
                  return {
                      selection,
                      value: [shiftedFromDate, max]
                          .map((date) =>
                              toDateString(dateToSegments(date), {
                                  dateMode: dateModeTemplate,
                              }),
                          )
                          .join(rangeSeparator),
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
 * The latest start date whose range meets `minLength`, ends by `max`
 * and passes `isAllowed`, or `null` if there is none.
 */
function getLatestFromDate(
    max: Date,
    minLength: Partial<MaskitoDateSegments<number>>,
    isAllowed: (from: Date) => boolean,
): Date | null {
    const estimate = appendDate(max, negate(minLength));

    for (let shift = MAX_CORRECTION_DAYS; shift >= -MAX_CORRECTION_DAYS; shift--) {
        const fromDate = addDays(estimate, shift);

        if (
            fromDate <= max &&
            appendDate(fromDate, minLength) <= max &&
            isAllowed(fromDate)
        ) {
            return fromDate;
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
