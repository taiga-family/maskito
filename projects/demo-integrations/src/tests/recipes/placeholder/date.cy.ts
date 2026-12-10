import {DemoPath} from '@demo/constants';

describe('Placeholder | Date', () => {
    beforeEach(() => {
        cy.visit(DemoPath.Placeholder);
        cy.get('#date input')
            .should('be.visible')
            .first()
            .should('have.value', '')
            .focus()
            .should('have.value', 'dd\u200E/mm\u200E/yyyy')
            .should('have.prop', 'selectionStart', 0)
            .should('have.prop', 'selectionEnd', 0)
            .as('input');
    });

    describe('basic typing (1 character per keydown)', () => {
        const tests = [
            // [Typed value, Masked value, caretIndex]
            ['1', '1d\u200E/mm\u200E/yyyy', 1],
            ['1/', '01\u200E/mm\u200E/yyyy', '01\u200E/'.length],
            ['16', '16\u200E/mm\u200E/yyyy', '16'.length],
            ['160', '16\u200E/0m\u200E/yyyy', '16\u200E/0'.length],
            ['1605', '16\u200E/05\u200E/yyyy', '16\u200E/05'.length],
            ['16052', '16\u200E/05\u200E/2yyy', '16\u200E/05\u200E/2'.length],
            ['160520', '16\u200E/05\u200E/20yy', '16\u200E/05\u200E/20'.length],
            ['1605202', '16\u200E/05\u200E/202y', '16\u200E/05\u200E/202'.length],
            ['16052023', '16\u200E/05\u200E/2023', '16\u200E/05\u200E/2023'.length],
        ] as const;

        tests.forEach(([typed, masked, caretIndex]) => {
            it(`Type ${typed} => ${masked}`, () => {
                cy.get('@input')
                    .type(typed)
                    .should('have.value', masked)
                    .should('have.prop', 'selectionStart', caretIndex)
                    .should('have.prop', 'selectionEnd', caretIndex);
            });
        });
    });

    it('Type 999 => 09/09/9yyy', () => {
        cy.get('@input')
            .type('999')
            .should('have.value', '09\u200E/09\u200E/9yyy')
            .should('have.prop', 'selectionStart', '09\u200E/09\u200E/9'.length)
            .should('have.prop', 'selectionEnd', '09\u200E/09\u200E/9'.length);
    });

    it('Type 39 => 03/09/yyyy', () => {
        cy.get('@input')
            .type('39')
            .should('have.value', '03\u200E/09\u200E/yyyy')
            .should('have.prop', 'selectionStart', '03\u200E/09'.length)
            .should('have.prop', 'selectionEnd', '03\u200E/09'.length);
    });

    it('Type 31/13 => 31/1m/yyyy', () => {
        cy.get('@input')
            .type('3113')
            .should('have.value', '31\u200E/1m\u200E/yyyy')
            .should('have.prop', 'selectionStart', '31\u200E/1'.length)
            .should('have.prop', 'selectionEnd', '31\u200E/1'.length);
    });

    it('Cannot move caret outside actual value', () => {
        cy.get('@input')
            .type('311')
            .type('{rightArrow}')
            .should('have.prop', 'selectionStart', '31\u200E/1'.length)
            .should('have.prop', 'selectionEnd', '31\u200E/1'.length)
            .type('{selectAll}')
            .should('have.prop', 'selectionStart', 0)
            .should('have.prop', 'selectionEnd', '31\u200E/1'.length);
    });

    it('Removes placeholder on blur', () => {
        cy.get('@input')
            .type('311')
            .should('have.value', '31\u200E/1m\u200E/yyyy')
            .should('have.prop', 'selectionStart', '31\u200E/1'.length)
            .should('have.prop', 'selectionEnd', '31\u200E/1'.length)
            .blur()
            .should('have.value', '31\u200E/1');
    });

    it('Removes placeholder from Angular control', () => {
        cy.get('@input')
            .type('311')
            .should('have.value', '31\u200E/1m\u200E/yyyy')
            .blur()
            .should('have.value', '31\u200E/1')
            .should('have.ngControlValue', '31\u200E/1');
    });
});
