import {maskitoDate, maskitoDateRange, maskitoDateTime} from '@maskito/kit';

import {TestInput} from '../utils';

[
    {title: 'Dot and space', separator: '. '}, // Slovenia
    {title: 'Slash with a left-to-right mark', separator: '\u200E/'},
].forEach(({title: separatorTitle, separator}) => {
    describe(`Multi-character date segment separator: ${separatorTitle}`, () => {
        [
            {
                title: 'Date',
                maskitoOptions: maskitoDate({
                    mode: 'dd/mm/yyyy',
                    separator,
                }),
                initialValue: '',
            },
            {
                title: 'DateRange (1st date)',
                maskitoOptions: maskitoDateRange({
                    mode: 'dd/mm/yyyy',
                    dateSeparator: separator,
                }),
                initialValue: '',
            },
            {
                title: 'DateRange (2nd date)',
                maskitoOptions: maskitoDateRange({
                    mode: 'dd/mm/yyyy',
                    rangeSeparator: '_',
                    dateSeparator: separator,
                }),
                initialValue: `12${separator}04${separator}1961_`,
            },
            {
                title: 'DateTime',
                maskitoOptions: maskitoDateTime({
                    dateMode: 'dd/mm/yyyy',
                    timeMode: 'HH:MM',
                    dateSeparator: separator,
                }),
                initialValue: '',
            },
        ].forEach(({title, maskitoOptions, initialValue}) => {
            describe(title, () => {
                beforeEach(() => {
                    cy.mount(TestInput, {
                        componentProperties: {
                            maskitoOptions,
                            initialValue,
                        },
                    });
                    cy.get('input')
                        .focus()
                        .should('have.value', initialValue)
                        .type('{moveToEnd}');
                });

                it('Inserts separators while typing a full date', () => {
                    cy.get('input')
                        .type('31121999')
                        .should(
                            'have.value',
                            `${initialValue}31${separator}12${separator}1999`,
                        );
                });

                it('Zero-pads single-digit day and month segments', () => {
                    cy.get('input')
                        .type('999')
                        .should(
                            'have.value',
                            `${initialValue}09${separator}09${separator}9`,
                        );
                });

                it('Zero-pads digits that cannot form a valid day or month', () => {
                    cy.get('input')
                        .type('3')
                        .should('have.value', `${initialValue}3`)
                        .type('5')
                        .should('have.value', `${initialValue}03${separator}05`);
                });

                it('Rejects an invalid month digit', () => {
                    cy.get('input')
                        .type('3115')
                        .should('have.value', `${initialValue}31${separator}1`);
                });

                describe('Editing somewhere in the middle of a value (NOT the last character)', () => {
                    it('Deletes and restores the first month digit', () => {
                        cy.get('input')
                            .type('01121998')
                            .type('{leftArrow}'.repeat(`2${separator}1998`.length))
                            .should(
                                'have.prop',
                                'selectionStart',
                                `${initialValue}01${separator}1`.length,
                            )
                            .should(
                                'have.prop',
                                'selectionEnd',
                                `${initialValue}01${separator}1`.length,
                            )
                            .type('{backspace}')
                            .should(
                                'have.value',
                                `${initialValue}01${separator}02${separator}1998`,
                            )
                            .should(
                                'have.prop',
                                'selectionStart',
                                `${initialValue}01${separator}`.length,
                            )
                            .should(
                                'have.prop',
                                'selectionEnd',
                                `${initialValue}01${separator}`.length,
                            )
                            .type('1')
                            .should(
                                'have.value',
                                `${initialValue}01${separator}12${separator}1998`,
                            )
                            .should(
                                'have.prop',
                                'selectionStart',
                                `${initialValue}01${separator}1`.length,
                            )
                            .should(
                                'have.prop',
                                'selectionEnd',
                                `${initialValue}01${separator}1`.length,
                            );
                    });

                    it('Deletes and replaces the last day digit', () => {
                        cy.get('input')
                            .type('12012008')
                            .type(
                                '{leftArrow}'.repeat(
                                    `${separator}01${separator}2008`.length,
                                ),
                            )
                            .should(
                                'have.prop',
                                'selectionStart',
                                `${initialValue}12`.length,
                            )
                            .should(
                                'have.prop',
                                'selectionEnd',
                                `${initialValue}12`.length,
                            )
                            .type('{backspace}')
                            .should(
                                'have.value',
                                `${initialValue}10${separator}01${separator}2008`,
                            )
                            .should(
                                'have.prop',
                                'selectionStart',
                                `${initialValue}1`.length,
                            )
                            .should(
                                'have.prop',
                                'selectionEnd',
                                `${initialValue}1`.length,
                            )
                            .type('1')
                            .should(
                                'have.value',
                                `${initialValue}11${separator}01${separator}2008`,
                            )
                            .should(
                                'have.prop',
                                'selectionStart',
                                `${initialValue}11${separator}`.length,
                            )
                            .should(
                                'have.prop',
                                'selectionEnd',
                                `${initialValue}11${separator}`.length,
                            );
                    });

                    it('Zero-pads a new month and moves the caret past its separator', () => {
                        cy.get('input')
                            .type('12122010')
                            .type('{leftArrow}'.repeat(`12${separator}2010`.length))
                            .should(
                                'have.prop',
                                'selectionStart',
                                `${initialValue}12${separator}`.length,
                            )
                            .should(
                                'have.prop',
                                'selectionEnd',
                                `${initialValue}12${separator}`.length,
                            )
                            .type('9')
                            .should(
                                'have.value',
                                `${initialValue}12${separator}09${separator}2010`,
                            )
                            .should(
                                'have.prop',
                                'selectionStart',
                                `${initialValue}12${separator}09${separator}`.length,
                            )
                            .should(
                                'have.prop',
                                'selectionEnd',
                                `${initialValue}12${separator}09${separator}`.length,
                            );
                    });

                    it('Replaces the first day digit and keeps the day valid', () => {
                        cy.get('input')
                            .type('15012012')
                            .type(
                                '{leftArrow}'.repeat(
                                    `15${separator}01${separator}2012`.length,
                                ),
                            )
                            .should('have.prop', 'selectionStart', initialValue.length)
                            .should('have.prop', 'selectionEnd', initialValue.length)
                            .type('3')
                            .should(
                                'have.value',
                                `${initialValue}30${separator}01${separator}2012`,
                            )
                            .should(
                                'have.prop',
                                'selectionStart',
                                `${initialValue}3`.length,
                            )
                            .should(
                                'have.prop',
                                'selectionEnd',
                                `${initialValue}3`.length,
                            );
                    });

                    it('Deletes and replaces the last digit of a zero-padded day', () => {
                        cy.get('input')
                            .type('02012008')
                            .type(
                                '{leftArrow}'.repeat(
                                    `${separator}01${separator}2008`.length,
                                ),
                            )
                            .should(
                                'have.prop',
                                'selectionStart',
                                `${initialValue}02`.length,
                            )
                            .should(
                                'have.prop',
                                'selectionEnd',
                                `${initialValue}02`.length,
                            )
                            .type('{backspace}')
                            .should(
                                'have.value',
                                `${initialValue}01${separator}01${separator}2008`,
                            )
                            .should(
                                'have.prop',
                                'selectionStart',
                                `${initialValue}0`.length,
                            )
                            .should(
                                'have.prop',
                                'selectionEnd',
                                `${initialValue}0`.length,
                            )
                            .type('5')
                            .should(
                                'have.value',
                                `${initialValue}05${separator}01${separator}2008`,
                            )
                            .should(
                                'have.prop',
                                'selectionStart',
                                `${initialValue}05${separator}`.length,
                            )
                            .should(
                                'have.prop',
                                'selectionEnd',
                                `${initialValue}05${separator}`.length,
                            );
                    });
                });
            });
        });
    });
});
