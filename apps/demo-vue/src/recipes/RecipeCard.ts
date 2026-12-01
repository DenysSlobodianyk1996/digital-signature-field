// A recipe card: a `.dsf-demo-card` whose content sits in <dsf-demo-code> (packages/demo-styles), the
// Preview | Code toggle. The heading and the `description` slot go in its header, the default slot (the
// example and its value panel) is the preview, and `files` (the example's sources) fill the Code view.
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
          h('h2', { slot: 'header' }, props.heading),
          h('p', { slot: 'header' }, slots.description?.()),
          slots.default?.(),
        ]),
      ]);
  },
});
