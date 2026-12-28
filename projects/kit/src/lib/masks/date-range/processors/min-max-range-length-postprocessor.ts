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

              if (minLength && minDistantToDate > max) {
                  const shiftedFromDate = appendDate(max, negate(minLength));

                  // No range can fit between `min` and `max`: keep the value as it is
                  return shiftedFromDate < min
                      ? {value, selection}
                      : {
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

function negate({
    day = 0,
    month = 0,
    year = 0,
}: Partial<MaskitoDateSegments<number>>): Partial<MaskitoDateSegments<number>> {
    return {day: -day, month: -month, year: -year};
}
