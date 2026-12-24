import { useRef, useState, type ComponentProps, type ComponentType } from 'react';
import { App } from '../App';
import appCode from '../App.tsx?raw';
import { CustomStyles } from '../examples/CustomStyles';
import customStylesCode from '../examples/CustomStyles.tsx?raw';
import customStylesCss from '../examples/custom-styles.css?raw';
import { HeadlessToolbar } from '../examples/HeadlessToolbar';
import headlessToolbarCode from '../examples/HeadlessToolbar.tsx?raw';
import { PenOptions } from '../examples/PenOptions';
import penOptionsCode from '../examples/PenOptions.tsx?raw';
import { SideRail } from '../examples/SideRail';
import sideRailCode from '../examples/SideRail.tsx?raw';
import { SignatureDialog } from '../examples/SignatureDialog';
import signatureDialogCode from '../examples/SignatureDialog.tsx?raw';
import signatureInputCode from '../SignatureInput.tsx?raw';
import { RecipeCard } from './RecipeCard';
import { useElementEvent } from './useElementEvent';
import { ValueView } from './ValueView';

/**
 * The demo page: one card per recipe in docs/variants/. Each card is a shell (heading, description, value
 * panel, Preview | Code toggle) around an example from src/examples/, whose source the code view shows.
 */
export function Demo() {
  return (
    <>
      <DefaultCard />

      <ExampleCard
        id="headless"
        title="Headless with the app's own toolbar"
        description={
          <>
            <code>actions="none"</code> hides the built-in bar. The buttons below call <code>undo()</code>,{' '}
            <code>redo()</code> and <code>clear()</code>, and <code>dsf-history-change</code> enables them.
          </>
        }
        example={HeadlessToolbar}
        files={[{ name: 'HeadlessToolbar.tsx', code: headlessToolbarCode }]}
      />

      <ExampleCard
        id="custom-styles"
        title="Custom styles"
        description={
          <>
            Custom properties and <code>::part()</code> in the app's stylesheet (<code>.fancy-signature</code>), plus
            an extra sheet through the <code>styles</code> property.
          </>
        }
        example={CustomStyles}
        files={[
          { name: 'CustomStyles.tsx', code: customStylesCode },
          { name: 'custom-styles.css', code: customStylesCss },
        ]}
      />

      <ExampleCard
        id="dialog"
        title="Preview + dialog"
        description={
          <>
            The form shows the value as an <code>&lt;img&gt;</code>. The dialog edits a copy: <b>Save</b> copies it
            into the form, <b>Cancel</b> discards it.
          </>
        }
        example={SignatureDialog}
        files={[{ name: 'SignatureDialog.tsx', code: signatureDialogCode }]}
        image={false} // the example shows its own preview
      />

      <ExampleCard
        id="pen-options"
        title="Actions bar above, with pen options"
        description={
          <>
            <code>actions="color width undo redo clear download"</code>, <code>actionsPosition="top"</code>,{' '}
            <code>penColors</code> and <code>pressure</code>.
          </>
        }
        example={PenOptions}
        files={[{ name: 'PenOptions.tsx', code: penOptionsCode }]}
      />

      <ExampleCard
        id="side-rail"
        title="Side rail, right to left"
        description={
          <>
            <code>actionsPosition="end"</code> with <code>dir="rtl"</code>: the rail moves to the left. Labels are
            translated through <code>labels</code>.
          </>
        }
        example={SideRail}
        files={[{ name: 'SideRail.tsx', code: sideRailCode }]}
      />
    </>
  );
}

/** A card around an example that reports its value through `onChange`; the value panel shows it. */
function ExampleCard({
  example: Example,
  image = true,
  ...card
}: Omit<ComponentProps<typeof RecipeCard>, 'children' | 'ref'> & {
  example: ComponentType<{ onChange: (value: string | null) => void }>;
  image?: boolean;
}) {
  const [value, setValue] = useState<string | null>(null);
  return (
    <RecipeCard {...card}>
      <Example onChange={setValue} />
      <ValueView value={value} image={image} />
    </RecipeCard>
  );
}

/** The Default card's files, built once: a new array on every render would reset the code view's tab. */
const defaultFiles = [
  { name: 'App.tsx', code: appCode },
  { name: 'SignatureInput.tsx', code: signatureInputCode },
];

/** Variant 1: the README recipe (`App` + `SignatureInput`), unchanged, with its raw value. */
function DefaultCard() {
  const ref = useRef<HTMLElement>(null);
  const [value, setValue] = useState<string | null>(null);

  // The README recipe has no `onChange` of its own, but `change` bubbles, so the card hears its field.
  useElementEvent<{ value: string | null }>(ref, 'change', (detail) => setValue(detail.value));

  return (
    <RecipeCard
      id="default"
      title="Default"
      description={
        <>
          The default layout, actions bar below the drawing area, in a native form with <code>required</code>. This
          is the README's React recipe.
        </>
      }
      files={defaultFiles}
      ref={ref}
    >
      <App />
      <ValueView value={value} image={false} />
    </RecipeCard>
  );
}
