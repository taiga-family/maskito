import {ChangeDetectionStrategy, Component, inject, InjectionToken} from '@angular/core';
import {TuiButton} from '@taiga-ui/core';
import {PolymorpheusComponent} from '@taiga-ui/polymorpheus';

export const STACKBLITZ_URL = new InjectionToken<string>('STACKBLITZ_URL');

@Component({
    selector: 'starter-button',
    imports: [TuiButton],
    template: `
        <a
            appearance="secondary-grayscale"
            iconStart="@tui.zap"
            tuiButton
            size="s"
            rel="noreferrer"
            target="_blank"
            [href]="url"
        >
            StackBlitz
        </a>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StarterButtonComponent {
    protected readonly url = inject(STACKBLITZ_URL);
}

export const PAGE_ACTIONS_CONTENT = new PolymorpheusComponent(StarterButtonComponent);
