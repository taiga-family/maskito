import type {MaskitoOptions} from '@maskito/core';
import {maskitoDate, maskitoWithPlaceholder} from '@maskito/kit';

const mode = 'dd/mm/yyyy';
const BIDI_SEPARATOR = '\u200E'; // RTL-friendly
const separator = `${BIDI_SEPARATOR}/`;

export const PLACEHOLDER = mode.replaceAll('/', separator);

const dateOptions = maskitoDate({
    mode,
    separator,
});

const {
    plugins, // plugins keeps caret inside actual value and remove placeholder on blur
    ...placeholderOptions
    // pass 'true' as second argument to add plugin to hide placeholder when input is not focused
} = maskitoWithPlaceholder(PLACEHOLDER, true);

export default {
    ...dateOptions,
    plugins: plugins.concat(dateOptions.plugins),
    preprocessors: [
        // Always put it BEFORE all other preprocessors
        ...placeholderOptions.preprocessors,
        ...dateOptions.preprocessors,
    ],
    postprocessors: [
        ...dateOptions.postprocessors,
        // Always put it AFTER all other postprocessors
        ...placeholderOptions.postprocessors,
    ],
} satisfies Required<MaskitoOptions>;
