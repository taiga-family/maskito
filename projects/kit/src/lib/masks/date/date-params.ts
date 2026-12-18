import type {MaskitoDateMode} from '../../types';

interface BaseDateParams {
    separator?: string;
    step?: number;
    max?: Date;
    min?: Date;
    /** Keeps impossible calendar dates in the input for application validation. */
    allowInvalidDate?: boolean;
}

export type MaskitoDateParams = BaseDateParams &
    ({locale: string; mode?: MaskitoDateMode} | {locale?: string; mode: MaskitoDateMode});
