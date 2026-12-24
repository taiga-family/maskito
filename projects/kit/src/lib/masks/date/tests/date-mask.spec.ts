/**
 * If any of these tests fail,
 * it can mean that browser autofill or composition are not working properly
 * for Date mask
 */
import {beforeEach, describe, expect, it} from '@jest/globals';
import {
    MASKITO_DEFAULT_OPTIONS,
    type MaskitoOptions,
    maskitoTransform,
} from '@maskito/core';
import {maskitoDate, type MaskitoDateMode} from '@maskito/kit';

describe('Date (maskitoTransform)', () => {
    describe('allowInvalidDate', () => {
        it.each([
            ['mm/dd/yyyy', '02291985', '02/29/1985'],
            ['mm/dd/yyyy', '02301985', '02/30/1985'],
            ['mm/dd/yyyy', '04311990', '04/31/1990'],
            ['dd/mm/yyyy', '29021985', '29/02/1985'],
            ['yyyy/mm/dd', '19850229', '1985/02/29'],
            ['dd/mm', '3104', '31/04'],
            ['dd/mm', '2902', '29/02'],
        ] satisfies Array<[MaskitoDateMode, string, string]>)(
            'preserves the typed day in %s (%s => %s)',
            (mode, digits, expected) => {
                const options = maskitoDate({
                    mode,
                    separator: '/',
                    allowInvalidDate: true,
                });

                const typed = [...digits].reduce(
                    (value, digit) => maskitoTransform(`${value}${digit}`, options),
                    '',
                );

                expect(typed).toBe(expected);
                expect(maskitoTransform(expected, options)).toBe(expected);
            },
        );

        it('normalizes impossible dates by default', () => {
            const options = maskitoDate({mode: 'mm/dd/yyyy', separator: '/'});

            expect(maskitoTransform('02/29/1985', options)).toBe('03/01/1985');
        });

        it('still clamps valid dates and preserves impossible dates outside the bounds', () => {
            const options = maskitoDate({
                mode: 'mm/dd/yyyy',
                separator: '/',
                min: new Date(2000, 0, 1),
                max: new Date(2024, 11, 31),
                allowInvalidDate: true,
            });

            expect(maskitoTransform('12/31/1999', options)).toBe('01/01/2000');
            expect(maskitoTransform('01/01/2025', options)).toBe('12/31/2024');
            expect(maskitoTransform('02/29/2000', options)).toBe('02/29/2000');
            expect(maskitoTransform('02/29/1900', options)).toBe('02/29/1900');
        });

        it('still pads short segments and adjusts zero segments', () => {
            const options = maskitoDate({
                mode: 'mm/dd/yyyy',
                separator: '/',
                allowInvalidDate: true,
            });

            expect(maskitoTransform('2', options)).toBe('02');
            expect(maskitoTransform('02/4', options)).toBe('02/04');
            expect(maskitoTransform('00/15/1985', options)).toBe('01/15/1985');
            expect(maskitoTransform('02/00/1985', options)).toBe('02/01/1985');
        });
    });

    describe('[mode]="yyyy/mm/dd"', () => {
        let options: MaskitoOptions = MASKITO_DEFAULT_OPTIONS;

        beforeEach(() => {
            options = maskitoDate({
                mode: 'yyyy/mm/dd',
                separator: '/',
            });
        });

        describe('pads digits with zero if date segment exceeds its max possible value', () => {
            describe('pads digit > 1 with zero for months', () => {
                [0, 1].forEach((digit) => {
                    it(`1234/${digit} => 1234/${digit}`, () => {
                        expect(maskitoTransform(`1234${digit}`, options)).toBe(
                            `1234/${digit}`,
                        );
                        expect(maskitoTransform(`1234/${digit}`, options)).toBe(
                            `1234/${digit}`,
                        );
                    });
                });

                [2, 3, 4, 5, 6, 7, 8, 9].forEach((digit) => {
                    it(`1234/${digit} => 1234/0${digit}`, () => {
                        expect(maskitoTransform(`1234${digit}`, options)).toBe(
                            `1234/0${digit}`,
                        );
                        expect(maskitoTransform(`1234/${digit}`, options)).toBe(
                            `1234/0${digit}`,
                        );
                    });
                });
            });

            describe('pads digit > 3 with zero for days', () => {
                [0, 1, 2, 3].forEach((digit) => {
                    it(`1234/12/${digit} => 1234/12/${digit}`, () => {
                        expect(maskitoTransform(`123412${digit}`, options)).toBe(
                            `1234/12/${digit}`,
                        );
                        expect(maskitoTransform(`1234/12/${digit}`, options)).toBe(
                            `1234/12/${digit}`,
                        );
                    });
                });

                [4, 5, 6, 7, 8, 9].forEach((digit) => {
                    it(`1234/12/${digit} => 1234/12/0${digit}`, () => {
                        expect(maskitoTransform(`123412${digit}`, options)).toBe(
                            `1234/12/0${digit}`,
                        );
                        expect(maskitoTransform(`1234/12/${digit}`, options)).toBe(
                            `1234/12/0${digit}`,
                        );
                    });
                });
            });
        });

        it('accepts full width characters', () => {
            expect(maskitoTransform('１２３４５', options)).toBe('1234/05');
            expect(maskitoTransform('１２３４１２２６', options)).toBe('1234/12/26');
        });
    });
});
