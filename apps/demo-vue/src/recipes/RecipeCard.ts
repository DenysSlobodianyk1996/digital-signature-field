// A recipe card: a `.dsf-demo-card` whose content sits in <dsf-demo-code> (packages/demo-styles), the
// example viewer. The `description` slot goes above it, the heading in its title bar, the default slot (the
// example and its value panel) is the running example, and `files` (its sources) fill the code panel.
// The shell shows the card whose `data-recipe` is the example in the URL.
// A render function, so the tag never reaches the template compiler: vite.config.ts declares only
// <digital-signature-field> as a custom element, the README's setting.
import type { DemoCodeFile } from '@digital-signature-field/demo-styles/demo-code.js';
import { defineComponent, h, type PropType } from 'vue';

export default defineComponent({
  name: 'RecipeCard',
  props: {
    heading: { type: String, required: true },
    files: { type: Array as PropType<readonly DemoCodeFile[]>, required: true },
  },
  setup(props, { slots }) {
    // `files` exists on the upgraded element, so Vue sets it as a property.
    return () =>
      h('section', { class: 'dsf-demo-card' }, [
        h('dsf-demo-code', { files: props.files }, [
          h('p', { slot: 'lead' }, slots.description?.()),
          h('h2', { slot: 'header' }, props.heading),
          slots.default?.(),
        ]),
      ]);
  },
});
