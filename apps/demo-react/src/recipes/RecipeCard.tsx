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
 * A recipe card's shell: description, heading and the example viewer (`<dsf-demo-code>`) around the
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
    <section className="dsf-demo-card" data-recipe={id} data-testid={id} ref={ref}>
      <dsf-demo-code files={files}>
        <p slot="lead">{description}</p>
        <h2 slot="header">{title}</h2>
        {children}
      </dsf-demo-code>
    </section>
  );
}
