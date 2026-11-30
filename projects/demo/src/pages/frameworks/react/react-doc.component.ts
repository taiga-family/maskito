import {ChangeDetectionStrategy, Component} from '@angular/core';
import {RouterLink} from '@angular/router';
import {DemoPath} from '@demo/constants';
import {
    TUI_DOC_ACTIONS,
    TuiAddonDoc,
    type TuiRawLoaderContent,
} from '@taiga-ui/addon-doc';
import {TuiLink, TuiNotification, TuiTitle} from '@taiga-ui/core';
import {TuiTabs} from '@taiga-ui/kit';

import {
    PAGE_ACTIONS_CONTENT,
    STACKBLITZ_URL,
} from '../../stackblitz/components/starter-button/starter-button.component';
import Example1 from './examples/1-use-maskito-basic-usage/Example.component';
import Example2 from './examples/2-element-predicate/Example.component';

@Component({
    selector: 'react-doc-page',
    imports: [
        Example1,
        Example2,
        RouterLink,
        TuiAddonDoc,
        TuiLink,
        TuiNotification,
        TuiTabs,
        TuiTitle,
    ],
    templateUrl: './react-doc.template.html',
    styleUrl: './react-doc.style.less',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: STACKBLITZ_URL,
            useValue: 'https://stackblitz.com/edit/maskito-react-starter?file=App.tsx',
        },
        {
            provide: TUI_DOC_ACTIONS,
            useValue: PAGE_ACTIONS_CONTENT,
        },
    ],
})
export default class ReactDocPageComponent {
    protected readonly coreConceptsOverviewDocPage = `/${DemoPath.CoreConceptsOverview}`;

    protected readonly useMaskitoBasicUsage = import(
        './examples/1-use-maskito-basic-usage/UseMaskitoBasicUsage.tsx?raw',
        {with: {loader: 'text'}}
    );

    protected readonly controlledInputDemo = import('./examples/controlled-input.md');
    protected readonly mergeRefDemo = import('./examples/merge-ref.md');

    protected readonly elementPredicateExample: Record<string, TuiRawLoaderContent> = {
        'index.tsx': import('./examples/2-element-predicate/index.tsx?raw', {
            with: {loader: 'text'},
        }),
        'awesome-input.tsx': import(
            './examples/2-element-predicate/AwesomeInput.tsx?raw',
            {with: {loader: 'text'}}
        ),
    };

    protected readonly reactHookFormExample: Record<string, TuiRawLoaderContent> = {
        'index.tsx': import('./examples/3-react-hook-form/index.md'),
        'with-maskito-register.ts':
            import('./examples/3-react-hook-form/with-maskito-register.md'),
    };

    protected readonly bestBadPractice = import('./examples/best-bad-practice.md');
}
