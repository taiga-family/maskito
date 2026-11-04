import {describe, expect, it} from '@jest/globals';
import {maskitoTransform} from '@maskito/core';

import {DEFAULT_MAX_DATE, DEFAULT_MIN_DATE} from '../../constants/default-min-max-dates';
import {maskitoDate, maskitoParseDate} from '../../masks/date';
import {maskitoDateRange} from '../../masks/date-range';
import {maskitoDateTime} from '../../masks/date-time';
import {createMinMaxDatePostprocessor} from '../min-max-date-postprocessor';

describe('createMinMaxDatePostprocessor', () => {
    const createPostprocessor = (
        rangeSeparator = '',
    ): ReturnType<typeof createMinMaxDatePostprocessor> =>
        createMinMaxDatePostprocessor({
            dateModeTemplate: 'yyyy/mm/dd',
            min: DEFAULT_MIN_DATE,
            max: DEFAULT_MAX_DATE,
            dateSeparator: '/',
            rangeSeparator,
        });

    const check = (
        initial: string,
        next: string,
        expected: string,
        rangeSeparator = '',
    ): void => {
        const {value} = createPostprocessor(rangeSeparator)(
            {value: next, selection: [next.length, next.length]},
            {value: initial, selection: [initial.length, initial.length]},
        );

        expect(value).toBe(expected);
    };

    describe('clamps day to the last day of the new month when it is changed by typing', () => {
        it('2026/01/31 => type "2" => 2026/02/28', () => {
            check('2026/01/31', '2026/02/31', '2026/02/28');
        });

        it('2024/01/31 => type "4" => 2024/04/30', () => {
            check('2024/01/31', '2024/04/31', '2024/04/30');
        });

        it('2024/02/29 => type "4" => 2024/04/29 (nothing to clamp)', () => {
            check('2024/02/29', '2024/04/29', '2024/04/29');
        });

        it('2026/01/31 – 2026/01/20 => type "2" in the first date => 2026/02/28 – 2026/01/20', () => {
            check(
                '2026/01/31 – 2026/01/20',
                '2026/02/31 – 2026/01/20',
                '2026/02/28 – 2026/01/20',
                ' – ',
            );
        });
    });

    describe('clamps an invalid day when month is not changed', () => {
        it('2026/02/28 => type "1" => 2026/02/28', () => {
            check('2026/02/28', '2026/02/31', '2026/02/28');
        });

        it('2024/02/29 => year change => 2025/02/28', () => {
            check('2024/02/29', '2025/02/29', '2025/02/28');
        });
    });

    describe('full-value paste', () => {
        it('does not depend on the previous month', () => {
            const postprocessor = createPostprocessor();
            const paste = (initial: string): string =>
                postprocessor(
                    {value: '2026/02/31', selection: [10, 10]},
                    {value: initial, selection: [0, initial.length]},
                ).value;

            expect(paste('')).toBe('2026/02/28');
            expect(paste('2026/01/31')).toBe('2026/02/28');
            expect(paste('2026/02/01')).toBe('2026/02/28');
        });
    });

    describe('keeps the day as is when the new month contains it', () => {
        it('2026/01/15 => type "4" => 2026/04/15', () => {
            check('2026/01/15', '2026/04/15', '2026/04/15');
        });
    });

    describe('typing a month from scratch uses the same clamping rule as editing', () => {
        it('dd/mm: 31.0 => type "4" => 30.04', () => {
            checkDDmm('31.0', '31.04', '30.04');
        });

        it('dd/mm: 31.01 => type "4" => 30.04', () => {
            checkDDmm('31.01', '31.04', '30.04');
        });

        it('yyyy/mm/dd: 2026/01/31 => type "0" => 2026/01/31 (new month 00 is raised to min)', () => {
            check('2026/01/31', '2026/00/31', '2026/01/31');
        });
    });

    describe('clamps day when the month was changed while the year is incomplete', () => {
        it('dd/mm/yyyy: 31.01.202 => replace month with 02 => 28.02.202', () => {
            checkDdMmYyyy('31.01.202', '31.02.202', '28.02.202');
        });

        it('dd/mm/yyyy: 28.02.202 => complete year => 28.02.2026', () => {
            checkDdMmYyyy('28.02.202', '28.02.2026', '28.02.2026');
        });

        it('dd/mm/yyyy: 29.01.202 => replace month with 02 => 29.02.202 (possible leap day is preserved)', () => {
            checkDdMmYyyy('29.01.202', '29.02.202', '29.02.202');
        });

        it('dd/mm/yyyy: 29.02.202 => complete year 2024 => 29.02.2024', () => {
            checkDdMmYyyy('29.02.202', '29.02.2024', '29.02.2024');
        });

        it('dd/mm/yyyy: 29.02.202 => complete year 2026 => 28.02.2026', () => {
            checkDdMmYyyy('29.02.202', '29.02.2026', '28.02.2026');
        });

        it('dd/mm/yyyy: 31.01.20 => replace month with 02 => 28.02.20 (partial yyyy year is not a yy year)', () => {
            checkDdMmYyyy('31.01.20', '31.02.20', '28.02.20');
        });

        it('dd/mm/yy: 30.01.20 => replace month with 02 => 29.02.20 (complete yy year 2020 is leap)', () => {
            checkDdMmYy('30.01.20', '30.02.20', '29.02.20');
        });
    });

    describe('dd/mm: yearless dates use the leap-year basis, same as the conversion path', () => {
        it('dd/mm: 29.01 => type "2" => 29.02 (leap February keeps the day)', () => {
            checkDDmm('29.01', '29.02', '29.02');
        });

        it('dd/mm: 30.01 => type "2" => 29.02 (clamped to the leap February)', () => {
            checkDDmm('30.01', '30.02', '29.02');
        });
    });

    describe('maskitoTransform is stateless', () => {
        it('date: repeated calls with the same options give the same result', () => {
            const options = maskitoDate({mode: 'yyyy/mm/dd', separator: '/'});

            expect(maskitoTransform('2026/02/31', options)).toBe('2026/02/28');
            expect(maskitoTransform('2026/02/31', options)).toBe('2026/02/28');
        });

        it('dateTime: repeated calls with the same options give the same result', () => {
            const options = maskitoDateTime({dateMode: 'yyyy/mm/dd', dateSeparator: '/'});

            expect(maskitoTransform('2026/02/31, 12:00', options)).toBe(
                '2026/02/28, 12:00',
            );
            expect(maskitoTransform('2026/02/31, 12:00', options)).toBe(
                '2026/02/28, 12:00',
            );
        });

        it('dateRange: repeated calls with the same options give the same result', () => {
            const options = maskitoDateRange({mode: 'yyyy/mm/dd', dateSeparator: '/'});

            expect(maskitoTransform('2026/02/31 – 2026/02/31', options)).toBe(
                '2026/02/28\u00A0–\u00A02026/02/28',
            );
            expect(maskitoTransform('2026/02/31 – 2026/02/31', options)).toBe(
                '2026/02/28\u00A0–\u00A02026/02/28',
            );
        });
    });

    it('maskitoParseDate keeps native Date normalization', () => {
        expect(maskitoParseDate('2026-02-31', {mode: 'yyyy/mm/dd'})?.toDateString()).toBe(
            new Date(2026, 2, 3).toDateString(),
        );
    });

    describe('IME composition: initialElementState already contains the post-edit value', () => {
        it('dd/mm/yyyy: 31.01.2026 composed to 31.02.2026 => 28.02.2026', () => {
            const postprocessor = createMinMaxDatePostprocessor({
                dateModeTemplate: 'dd.mm.yyyy',
                min: DEFAULT_MIN_DATE,
                max: DEFAULT_MAX_DATE,
                dateSeparator: '.',
            });

            postprocessor(
                {value: '31.01.2026', selection: [10, 10]},
                {value: '31.01.202', selection: [9, 9]},
            );

            const {value} = postprocessor(
                {value: '31.02.2026', selection: [10, 10]},
                {value: '31.02.2026', selection: [10, 10]},
            );

            expect(value).toBe('28.02.2026');
        });
    });

    function checkDDmm(initial: string, next: string, expected: string): void {
        const {value} = createMinMaxDatePostprocessor({
            dateModeTemplate: 'dd.mm',
            min: DEFAULT_MIN_DATE,
            max: DEFAULT_MAX_DATE,
            dateSeparator: '.',
        })(
            {value: next, selection: [next.length, next.length]},
            {
                value: initial,
                selection: [initial.length, initial.length],
            },
        );

        expect(value).toBe(expected);
    }

    function checkDdMmYyyy(initial: string, next: string, expected: string): void {
        const {value} = createMinMaxDatePostprocessor({
            dateModeTemplate: 'dd.mm.yyyy',
            min: DEFAULT_MIN_DATE,
            max: DEFAULT_MAX_DATE,
            dateSeparator: '.',
        })(
            {value: next, selection: [next.length, next.length]},
            {
                value: initial,
                selection: [initial.length, initial.length],
            },
        );

        expect(value).toBe(expected);
    }

    function checkDdMmYy(initial: string, next: string, expected: string): void {
        const {value} = createMinMaxDatePostprocessor({
            dateModeTemplate: 'dd.mm.yy',
            min: DEFAULT_MIN_DATE,
            max: DEFAULT_MAX_DATE,
            dateSeparator: '.',
        })(
            {value: next, selection: [next.length, next.length]},
            {
                value: initial,
                selection: [initial.length, initial.length],
            },
        );

        expect(value).toBe(expected);
    }
});
