import {ChangeDetectionStrategy, Component} from '@angular/core';
import {RouterLink} from '@angular/router';
import {DemoPath} from '@demo/constants';
import {TUI_DOC_ACTIONS, TuiAddonDoc} from '@taiga-ui/addon-doc';
import {TuiLink, TuiNotification, TuiTitle} from '@taiga-ui/core';

import {
    PAGE_ACTIONS_CONTENT,
    STACKBLITZ_URL,
} from '../../stackblitz/components/starter-button/starter-button.component';
import Example1 from './examples/vue-1/component';

@Component({
    selector: 'vue-doc-page',
    imports: [Example1, RouterLink, TuiAddonDoc, TuiLink, TuiNotification, TuiTitle],
    templateUrl: './vue-doc.template.html',
    styleUrl: './vue-doc.style.less',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: STACKBLITZ_URL,
            useValue: 'https://stackblitz.com/edit/maskito-vue-starter',
        },
        {
            provide: TUI_DOC_ACTIONS,
            useValue: PAGE_ACTIONS_CONTENT,
        },
    ],
})
export default class VueDocPageComponent {
    protected readonly coreConceptsOverviewDocPage = `/${DemoPath.CoreConceptsOverview}`;

    protected readonly useMaskitoBasicUsage =
        import('./examples/use-maskito-basic-usage.md');

    protected readonly queryNestedInputDemo = import('./examples/query-nested-input.md');
    protected readonly bestBadPractice = import('./examples/best-bad-practice.md');
}
