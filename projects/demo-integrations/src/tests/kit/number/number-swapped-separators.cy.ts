import {openNumberPage} from './utils';

const DEFAULT_PARAMS = 'decimalSeparator=,&thousandSeparator=.&maximumFractionDigits=2';

describe('Number | Swapped separators', () => {
    const formattedValues = [
        ['1,234.56', '1.234,56'],
        ['1,234,567.89', '1.234.567,89'],
        ['1.234.567,89', '1.234.567,89'],
        ['1.234,56', '1.234,56'],
        ['12 345.67', '12.345,67'],
        ['1,234x56', '1.234,56'],
        ['  -1,234.56  ', '−1.234,56'],
        ['1,234.', '1.234,'],
    ] as const;

    formattedValues.forEach(([pasted, expected]) => {
        it(`formats "${pasted}" as "${expected}"`, () => {
            openNumberPage(DEFAULT_PARAMS);

            cy.get('@input')
                .paste(pasted)
                .should('have.value', expected)
                .should('have.prop', 'selectionStart', expected.length)
                .should('have.prop', 'selectionEnd', expected.length);
        });
    });

    it('uses the configured separators when replacing a selected value', () => {
        openNumberPage('decimalSeparator=:&thousandSeparator=_&maximumFractionDigits=2');

        cy.get('@input')
            .paste('9_876:54')
            .should('have.value', '9_876:54')
            .type('{selectAll}')
            .paste('1,234.56')
            .should('have.value', '1_234:56');
    });

    it('formats swapped separators with a decimal point', () => {
        openNumberPage('decimalSeparator=.&thousandSeparator=,&maximumFractionDigits=2');

        cy.get('@input').paste('1.234,56').should('have.value', '1,234.56');
    });

    it('keeps the fraction when a space follows the pasted decimal separator', () => {
        openNumberPage('decimalSeparator=.&thousandSeparator=,&maximumFractionDigits=2');

        cy.get('@input').paste('1 234, 56').should('have.value', '1,234.56');
    });

    it('keeps an integer when pasting with a regular space and a non-breaking space', () => {
        openNumberPage('decimalSeparator=.&thousandSeparator=,&maximumFractionDigits=2');

        cy.get('@input').paste('1 234\u00A0567').should('have.value', '1,234,567');
    });

    it('ignores separators in affixes', () => {
        openNumberPage(`${DEFAULT_PARAMS}&prefix=v.&postfix=kg,net`);

        cy.get('@input')
            .paste('v.1,234.56kg,net')
            .should('have.value', 'v.1.234,56kg,net');
    });

    it('keeps the minus before the prefix', () => {
        openNumberPage(
            `${DEFAULT_PARAMS}&prefix=${encodeURIComponent('€')}&negativePattern=minusFirst`,
        );

        cy.get('@input').paste('−€1,234.56').should('have.value', '−€1.234,56');
    });

    it('drops the fraction for an integer mask (maximumFractionDigits=0) even after separators swapping"', () => {
        openNumberPage('decimalSeparator=,&thousandSeparator=.&maximumFractionDigits=0');

        cy.get('@input').paste('1,234,567.89').should('have.value', '1.234.567');
    });

    it('respects disabled grouping', () => {
        openNumberPage(DEFAULT_PARAMS);
        cy.get('tr').contains('[thousandSeparator]').parents('tr').find('input').clear();

        cy.get('@input').focus().paste('1,234.56').should('have.value', '1234,56');
    });
});
