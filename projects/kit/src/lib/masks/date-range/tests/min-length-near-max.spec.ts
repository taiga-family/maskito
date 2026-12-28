import {describe, expect, it} from '@jest/globals';
import {maskitoTransform} from '@maskito/core';
import {maskitoDateRange} from '@maskito/kit';

import {CHAR_EN_DASH, CHAR_NO_BREAK_SPACE} from '../../../constants';

const RANGE_SEP = `${CHAR_NO_BREAK_SPACE}${CHAR_EN_DASH}${CHAR_NO_BREAK_SPACE}`;

describe('maskitoDateRange | minLength near max', () => {
    const options = maskitoDateRange({
        mode: 'dd/mm/yyyy',
        dateSeparator: '.',
        max: new Date(2017, 11, 11),
        minLength: {day: 3},
    });

    it('moves the start date back when the range cannot reach minLength before max', () => {
        expect(maskitoTransform(`10.12.2017${RANGE_SEP}11.12.2017`, options)).toBe(
            `09.12.2017${RANGE_SEP}11.12.2017`,
        );
    });

    it('keeps the end date at max when it is typed past max', () => {
        expect(maskitoTransform(`10.12.2017${RANGE_SEP}15.12.2017`, options)).toBe(
            `09.12.2017${RANGE_SEP}11.12.2017`,
        );
    });

    it('keeps a valid range that ends at max', () => {
        expect(maskitoTransform(`09.12.2017${RANGE_SEP}11.12.2017`, options)).toBe(
            `09.12.2017${RANGE_SEP}11.12.2017`,
        );
    });

    it('still extends the end date when minLength fits before max', () => {
        expect(maskitoTransform(`01.12.2017${RANGE_SEP}01.12.2017`, options)).toBe(
            `01.12.2017${RANGE_SEP}03.12.2017`,
        );
    });

    it('moves the start date back by months', () => {
        const monthOptions = maskitoDateRange({
            mode: 'dd/mm/yyyy',
            dateSeparator: '.',
            max: new Date(2017, 11, 11),
            minLength: {month: 1},
        });

        expect(maskitoTransform(`01.12.2017${RANGE_SEP}11.12.2017`, monthOptions)).toBe(
            `12.11.2017${RANGE_SEP}11.12.2017`,
        );
    });

    it('does not move the start date before min', () => {
        const narrowOptions = maskitoDateRange({
            mode: 'dd/mm/yyyy',
            dateSeparator: '.',
            min: new Date(2017, 11, 10),
            max: new Date(2017, 11, 11),
            minLength: {day: 3},
        });

        expect(maskitoTransform(`10.12.2017${RANGE_SEP}11.12.2017`, narrowOptions)).toBe(
            `10.12.2017${RANGE_SEP}11.12.2017`,
        );
    });

    it('ignores the time of min', () => {
        const options = maskitoDateRange({
            mode: 'dd/mm/yyyy',
            dateSeparator: '.',
            min: new Date(2017, 11, 10, 15),
            max: new Date(2017, 11, 12),
            minLength: {day: 3},
        });

        expect(maskitoTransform(`11.12.2017${RANGE_SEP}12.12.2017`, options)).toBe(
            `10.12.2017${RANGE_SEP}12.12.2017`,
        );
    });

    it('meets a yearly minLength that ends on 29 February', () => {
        const options = maskitoDateRange({
            mode: 'dd/mm/yyyy',
            dateSeparator: '.',
            max: new Date(2024, 1, 29),
            minLength: {year: 1},
        });

        expect(maskitoTransform(`28.02.2024${RANGE_SEP}29.02.2024`, options)).toBe(
            `01.03.2023${RANGE_SEP}29.02.2024`,
        );
    });

    it('does not move the start date when the range would exceed maxLength', () => {
        const options = maskitoDateRange({
            mode: 'dd/mm/yyyy',
            dateSeparator: '.',
            max: new Date(2023, 2, 29),
            minLength: {day: 31},
            maxLength: {month: 1},
        });

        expect(maskitoTransform(`28.03.2023${RANGE_SEP}29.03.2023`, options)).toBe(
            `28.03.2023${RANGE_SEP}29.03.2023`,
        );
    });

    it('moves the start date back for years below 100', () => {
        const max = new Date(2017, 11, 11);

        max.setFullYear(50);

        const options = maskitoDateRange({
            mode: 'dd/mm/yyyy',
            dateSeparator: '.',
            max,
            minLength: {day: 3},
        });

        expect(maskitoTransform(`10.12.0050${RANGE_SEP}11.12.0050`, options)).toBe(
            `09.12.0050${RANGE_SEP}11.12.0050`,
        );
    });

    it('ignores the time of max when checking maxLength', () => {
        const options = maskitoDateRange({
            mode: 'dd/mm/yyyy',
            dateSeparator: '.',
            max: new Date(2017, 11, 11, 15),
            minLength: {day: 3},
            maxLength: {day: 3},
        });

        expect(maskitoTransform(`10.12.2017${RANGE_SEP}11.12.2017`, options)).toBe(
            `09.12.2017${RANGE_SEP}11.12.2017`,
        );
    });

    it('finds the latest start date near a month end', () => {
        const options = maskitoDateRange({
            mode: 'dd/mm/yyyy',
            dateSeparator: '.',
            max: new Date(2023, 1, 24),
            minLength: {month: 1},
        });

        expect(maskitoTransform(`20.02.2023${RANGE_SEP}24.02.2023`, options)).toBe(
            `28.01.2023${RANGE_SEP}24.02.2023`,
        );
    });

    it('finds a start date near a month end that still meets min', () => {
        const options = maskitoDateRange({
            mode: 'dd/mm/yyyy',
            dateSeparator: '.',
            min: new Date(2023, 0, 28),
            max: new Date(2023, 1, 24),
            minLength: {month: 1},
        });

        expect(maskitoTransform(`20.02.2023${RANGE_SEP}24.02.2023`, options)).toBe(
            `28.01.2023${RANGE_SEP}24.02.2023`,
        );
    });

    describe('mode without days (mm/yyyy)', () => {
        const monthMode = {mode: 'mm/yyyy', dateSeparator: '.'} as const;

        it('moves the start month back', () => {
            const options = maskitoDateRange({
                ...monthMode,
                max: new Date(2017, 11, 1),
                minLength: {month: 2},
            });

            expect(maskitoTransform(`12.2017${RANGE_SEP}12.2017`, options)).toBe(
                `10.2017${RANGE_SEP}12.2017`,
            );
        });

        it('moves the start month back when max is in the middle of a month', () => {
            const options = maskitoDateRange({
                ...monthMode,
                max: new Date(2017, 11, 15),
                minLength: {day: 34},
            });

            expect(maskitoTransform(`12.2017${RANGE_SEP}12.2017`, options)).toBe(
                `10.2017${RANGE_SEP}12.2017`,
            );
            expect(maskitoTransform(`10.2017${RANGE_SEP}12.2017`, options)).toBe(
                `10.2017${RANGE_SEP}12.2017`,
            );
        });

        it('does not move the start month when the shown range would exceed maxLength', () => {
            const options = maskitoDateRange({
                ...monthMode,
                max: new Date(2017, 11, 1),
                minLength: {month: 1},
                maxLength: {month: 1},
            });

            expect(maskitoTransform(`12.2017${RANGE_SEP}12.2017`, options)).toBe(
                `12.2017${RANGE_SEP}12.2017`,
            );
        });

        it('does not move the start month when the shown date would be before min', () => {
            const options = maskitoDateRange({
                ...monthMode,
                min: new Date(2017, 10, 2),
                max: new Date(2017, 11, 1),
                minLength: {month: 1},
            });

            expect(maskitoTransform(`12.2017${RANGE_SEP}12.2017`, options)).toBe(
                `12.2017${RANGE_SEP}12.2017`,
            );
        });
    });
});
