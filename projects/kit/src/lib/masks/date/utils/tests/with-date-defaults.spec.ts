import {describe, expect, it} from '@jest/globals';

import {DEFAULT_MAX_DATE, DEFAULT_MIN_DATE} from '../../../../constants';
import {maskitoWithDateDefaults} from '../with-date-defaults';

describe('withDateDefaults', () => {
    describe('defaults (no locale)', () => {
        it('fills mode, separator, min & max when only mode is provided', () => {
            expect(maskitoWithDateDefaults({mode: 'mm/dd/yyyy'})).toEqual({
                locale: '',
                step: 0,
                mode: 'mm/dd/yyyy',
                separator: '.',
                min: DEFAULT_MIN_DATE,
                max: DEFAULT_MAX_DATE,
                allowInvalidDate: false,
            });
        });

        it('defaults separator to dot', () => {
            expect(maskitoWithDateDefaults({mode: 'dd/mm/yyyy'}).separator).toBe('.');
        });
    });

    describe('explicit params take precedence', () => {
        it('keeps the provided separator', () => {
            expect(
                maskitoWithDateDefaults({mode: 'dd/mm/yyyy', separator: '-'}).separator,
            ).toBe('-');
        });

        it('keeps the provided min & max', () => {
            const min = new Date(2000, 0, 1);
            const max = new Date(2030, 11, 31);

            expect(maskitoWithDateDefaults({mode: 'dd/mm/yyyy', min, max})).toMatchObject(
                {
                    min,
                    max,
                },
            );
        });

        it('explicit mode overrides locale mode', () => {
            expect(
                maskitoWithDateDefaults({locale: 'en-US', mode: 'yyyy/mm/dd'}).mode,
            ).toBe('yyyy/mm/dd');
        });

        it('explicit separator overrides locale separator', () => {
            expect(
                maskitoWithDateDefaults({locale: 'en-US', separator: '#'}).separator,
            ).toBe('#');
        });
    });

    describe('locale-derived params', () => {
        it('en-US: mm/dd/yyyy with slash', () => {
            expect(maskitoWithDateDefaults({locale: 'en-US'})).toMatchObject({
                locale: 'en-US',
                mode: 'mm/dd/yyyy',
                separator: '/',
            });
        });

        it('en-GB: dd/mm/yyyy', () => {
            expect(maskitoWithDateDefaults({locale: 'en-GB'}).mode).toBe('dd/mm/yyyy');
        });

        it('ja-JP: yyyy/mm/dd with slash', () => {
            expect(maskitoWithDateDefaults({locale: 'ja-JP'})).toMatchObject({
                mode: 'yyyy/mm/dd',
                separator: '/',
            });
        });

        it('lt-LT: yyyy/mm/dd with hyphen', () => {
            expect(maskitoWithDateDefaults({locale: 'lt-LT'})).toMatchObject({
                mode: 'yyyy/mm/dd',
                separator: '-',
            });
        });

        it('preserves the locale in the result', () => {
            expect(maskitoWithDateDefaults({locale: 'de-DE'}).locale).toBe('de-DE');
        });
    });

    describe('result shape', () => {
        it('returns all required keys', () => {
            expect(
                Object.keys(maskitoWithDateDefaults({mode: 'dd/mm/yyyy'})).sort(),
            ).toEqual([
                'allowInvalidDate',
                'locale',
                'max',
                'min',
                'mode',
                'separator',
                'step',
            ]);
        });
    });
});
