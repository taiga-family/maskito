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
                      ? getLatestFromDate(max, minLength)
                      : null;

              if (
                  shiftedFromDate &&
                  shiftedFromDate >= toCalendarDay(min) &&
                  (isEmpty(maxLength) || appendDate(shiftedFromDate, maxLength) >= max)
              ) {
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
 * (e.g. around 29 February), so a few steps are enough to correct the estimate.
 */
const MAX_CORRECTION_DAYS = 4;

/**
 * The latest start date whose range still meets `minLength` and ends by `max`,
 * or `null` if it cannot be found.
 */
function getLatestFromDate(
    max: Date,
    minLength: Partial<MaskitoDateSegments<number>>,
): Date | null {
    const meetsMinLength = (from: Date): boolean => appendDate(from, minLength) <= max;
    let fromDate = appendDate(max, negate(minLength));

    // `appendDate` reads years below 100 as 19xx: do not trust such an estimate
    if (fromDate > max) {
        return null;
    }

    for (let i = 0; i < MAX_CORRECTION_DAYS && !meetsMinLength(fromDate); i++) {
        fromDate = addDays(fromDate, -1);
    }

    for (
        let i = 0;
        i < MAX_CORRECTION_DAYS && meetsMinLength(addDays(fromDate, 1));
        i++
    ) {
        fromDate = addDays(fromDate, 1);
    }

    return meetsMinLength(fromDate) ? fromDate : null;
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
