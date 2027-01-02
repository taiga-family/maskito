import type {MaskitoDateSegments} from '../../types';

const LEAP_YEAR = '1972';
const NON_LEAP_YEAR = '1900';

/**
 * Clamps a day that does not exist in a complete month to its last day.
 * A possible February 29 is preserved until a 4-digit year is fully typed.
 * Modes without a year use the same leap-year basis as `segmentsToDate`.
 */
export function clampDayToLastDayOfMonth(
    parsedDate: Partial<MaskitoDateSegments>,
    modeYearWidth: number,
): Partial<MaskitoDateSegments> {
    if (
        !parsedDate.day ||
        !isCompleteMonth(parsedDate.month) ||
        shouldDeferFebruaryClamp(parsedDate, modeYearWidth)
    ) {
        return {...parsedDate};
    }

    const lastDay = new Date(
        Number(getYearBasis(parsedDate.year, modeYearWidth)),
        Number(parsedDate.month),
        0,
    ).getDate();

    const day = String(Math.min(Number(parsedDate.day), lastDay)).padStart(
        parsedDate.day.length,
        '0',
    );

    return {...parsedDate, day};
}

function shouldDeferFebruaryClamp(
    parsedDate: Partial<MaskitoDateSegments>,
    modeYearWidth: number,
): boolean {
    return (
        modeYearWidth === 4 &&
        parsedDate.year?.length !== 4 &&
        parsedDate.month === '02' &&
        parsedDate.day === '29'
    );
}

function getYearBasis(year: string | undefined, modeYearWidth: number): string {
    if (modeYearWidth === 2 && year?.length === 2) {
        return `20${year}`;
    }

    if (modeYearWidth === 4 && year?.length === 4) {
        return year;
    }

    return modeYearWidth === 0 ? LEAP_YEAR : NON_LEAP_YEAR;
}

function isCompleteMonth(month?: string): boolean {
    return month?.length === 2 && Number(month) >= 1 && Number(month) <= 12;
}
