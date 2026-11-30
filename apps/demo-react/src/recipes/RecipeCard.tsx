import type { DemoCodeFile, DsfDemoCode } from '@digital-signature-field/demo-styles/demo-code.js';
import type { DetailedHTMLProps, HTMLAttributes, ReactNode, Ref } from 'react';

type DemoCodeProps = DetailedHTMLProps<HTMLAttributes<DsfDemoCode>, DsfDemoCode>;

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      // React 19 sets `files` as a property, since the element has one.
      'dsf-demo-code': DemoCodeProps & {
        files?: readonly DemoCodeFile[];
      };
    }
  }
}

/**
 * A recipe card's shell: heading, description and the Preview | Code toggle (`<dsf-demo-code>`) around the
 * card body (the example and its value panel). The code view shows `files`, the example's source texts.
 */
export function RecipeCard({
  id,
  title,
  description,
  files,
  ref,
  children,
}: {
  id: string;
  title: string;
  description: ReactNode;
  files: readonly DemoCodeFile[];
  ref?: Ref<HTMLElement>;
  children: ReactNode;
}) {
  return (
    <section className="dsf-demo-card" data-testid={id} ref={ref}>
      <dsf-demo-code files={files}>
        <h2 slot="header">{title}</h2>
        <p slot="header">{description}</p>
        {children}
      </dsf-demo-code>
    </section>
  );
}
