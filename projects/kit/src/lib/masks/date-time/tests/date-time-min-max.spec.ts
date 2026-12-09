import {describe, expect, it} from '@jest/globals';
import {maskitoTransform} from '@maskito/core';

import {maskitoDateTime} from '../date-time-mask';

describe('DateTime | min & max with a 12-hour time format', () => {
    describe('Min', () => {
        const options = maskitoDateTime({
            dateMode: 'dd/mm/yyyy',
            dayPeriod: ['AM', 'PM'],
            min: new Date(2027, 0, 1, 23),
        });

        it('keeps the time while the meridiem is missing', () => {
            const value = '01.01.2027, 01:23';

            expect(maskitoTransform(value, options)).toBe(value);
        });

        it('accepts a PM time after min on the same day', () => {
            const value = '01.01.2027, 11:23 PM';

            expect(maskitoTransform(value, options)).toBe(value);
        });

        it('clamps a PM time before min to the 12-hour representation of min', () => {
            expect(maskitoTransform('01.01.2027, 10:59 PM', options)).toBe(
                '01.01.2027, 11:00 PM',
            );
        });
    });

    describe('Max', () => {
        const options = maskitoDateTime({
            dateMode: 'dd/mm/yyyy',
            dayPeriod: ['am', 'pm'],
            max: new Date(2027, 0, 1, 1),
        });

        it('accepts 12:30 am as half an hour past midnight', () => {
            const value = '01.01.2027, 12:30 am';

            expect(maskitoTransform(value, options)).toBe(value);
        });

        it('changes the meridiem when max is before noon and the time is after noon', () => {
            expect(maskitoTransform('01.01.2027, 12:30 pm', options)).toBe(
                '01.01.2027, 01:00 am',
            );
        });
    });
});
