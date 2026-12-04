import {describe, expect, it} from '@jest/globals';

import {createSwappedSeparatorsPreprocessor} from '../swapped-separators-preprocessor';

const ELEMENT_STATE = {value: '42', selection: [1, 2]} as const;
const PARAMS = {
    decimalPseudoSeparators: ['.'],
    decimalSeparator: ',',
    maximumFractionDigits: 2,
    minusPseudoSigns: ['-'],
    minusSign: '−',
    postfix: '',
    prefix: '',
} as const satisfies Parameters<typeof createSwappedSeparatorsPreprocessor>[0];

describe('createSwappedSeparatorsPreprocessor', () => {
    const preprocessor = createSwappedSeparatorsPreprocessor(PARAMS);

    it.each([
        ['1,234.56', '1234,56'],
        ['1,234,567.89', '1234567,89'],
        ['1,234x56', '1234,56'],
        ['1,234.', '1234,'],
        ['  -1,234.56  ', '-1234,56'],
        ['−1.234,56', '−1234,56'],
    ])('normalizes %p to %p', (data, expected) => {
        expect(preprocessor({elementState: ELEMENT_STATE, data}, 'insert')).toEqual({
            elementState: ELEMENT_STATE,
            data: expected,
        });
    });

    it.each(['', '1234', ' 1,234 ', '1,234,567', '1,234.567 89', 'x1,234.56'])(
        'leaves %p unchanged',
        (data) => {
            const state = {elementState: ELEMENT_STATE, data};

            expect(preprocessor(state, 'insert')).toEqual(state);
        },
    );

    it('uses the configured decimal separator', () => {
        const preprocessor = createSwappedSeparatorsPreprocessor({
            ...PARAMS,
            decimalSeparator: ':',
        });

        expect(
            preprocessor({elementState: ELEMENT_STATE, data: '1,234.56'}, 'insert'),
        ).toEqual({elementState: ELEMENT_STATE, data: '1234:56'});
    });

    it('preserves the sign and affixes while counting separators in the number', () => {
        const preprocessor = createSwappedSeparatorsPreprocessor({
            ...PARAMS,
            prefix: 'v. ',
            postfix: ' kg, net',
        });

        expect(
            preprocessor(
                {elementState: ELEMENT_STATE, data: 'v. -1,234.56 kg, net'},
                'insert',
            ),
        ).toEqual({elementState: ELEMENT_STATE, data: 'v. -1234,56 kg, net'});
    });

    it('keeps the integer part when the decimal separator is disabled', () => {
        const preprocessor = createSwappedSeparatorsPreprocessor({
            ...PARAMS,
            decimalSeparator: '',
            maximumFractionDigits: 0,
        });

        expect(
            preprocessor({elementState: ELEMENT_STATE, data: '1,234,567.89'}, 'insert'),
        ).toEqual({elementState: ELEMENT_STATE, data: '1234567'});
    });
});
