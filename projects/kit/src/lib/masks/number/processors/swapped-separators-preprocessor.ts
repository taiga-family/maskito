import type {MaskitoPreprocessor} from '@maskito/core';

import type {MaskitoNumberParams} from '../number-params';
import {extractAffixes} from '../utils';

/** Treats the last separator as decimal when the inserted number uses two distinct separators. */
export function createSwappedSeparatorsPreprocessor(
    params: Pick<
        Required<MaskitoNumberParams>,
        | 'decimalPseudoSeparators'
        | 'decimalSeparator'
        | 'maximumFractionDigits'
        | 'minusPseudoSigns'
        | 'minusSign'
        | 'postfix'
        | 'prefix'
    >,
): MaskitoPreprocessor {
    const {decimalSeparator, minusSign, minusPseudoSigns} = params;

    return ({elementState, data}) => {
        const {cleanValue, extractedPrefix, extractedPostfix} = extractAffixes(
            data,
            params,
        );

        const value = cleanValue.trim();
        const [sign = ''] = /^\D+/.exec(value) ?? [];
        const unsigned = value.slice(sign.length);
        const separators =
            unsigned
                .match(/\D+/g)
                ?.map((separator) => (/\s/.test(separator) ? ' ' : separator)) ?? [];

        if (
            new Set(separators).size !== 2 ||
            (sign && ![minusSign, ...minusPseudoSigns].includes(sign))
        ) {
            return {elementState, data};
        }

        const groups = unsigned.split(/\D+/);
        const fraction = groups.pop() ?? '';
        const integer = groups.join('');
        const number = decimalSeparator
            ? `${integer}${decimalSeparator}${fraction}`
            : integer;

        return {
            elementState,
            data: `${extractedPrefix}${sign}${number}${extractedPostfix}`,
        };
    };
}
