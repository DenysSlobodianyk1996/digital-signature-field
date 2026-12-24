<script setup lang="ts">
// The demo page: one card per recipe in docs/variants/. Each card shell holds the heading, the description and
// the value panel; the recipe itself is an example file (src/examples/, the README's App.vue for Default),
// imported once as a component and once as raw text for the card's Code view.
import { ref } from 'vue';
import App from '../App.vue';
import AppSource from '../App.vue?raw';
import CustomStyles from '../examples/CustomStyles.vue';
import CustomStylesSource from '../examples/CustomStyles.vue?raw';
import CustomStylesCss from '../examples/custom-styles.css?raw';
import HeadlessToolbar from '../examples/HeadlessToolbar.vue';
import HeadlessToolbarSource from '../examples/HeadlessToolbar.vue?raw';
import PenOptions from '../examples/PenOptions.vue';
import PenOptionsSource from '../examples/PenOptions.vue?raw';
import PreviewDialog from '../examples/PreviewDialog.vue';
import PreviewDialogSource from '../examples/PreviewDialog.vue?raw';
import SideRail from '../examples/SideRail.vue';
import SideRailSource from '../examples/SideRail.vue?raw';
import RecipeCard from './RecipeCard';
import ValueView from './ValueView.vue';

/** Each card's example files, in tab order: the real file names and their text. */
const files = {
  default: [{ name: 'App.vue', code: AppSource }],
  headless: [{ name: 'HeadlessToolbar.vue', code: HeadlessToolbarSource }],
  customStyles: [
    { name: 'CustomStyles.vue', code: CustomStylesSource },
    { name: 'custom-styles.css', code: CustomStylesCss },
  ],
  dialog: [{ name: 'PreviewDialog.vue', code: PreviewDialogSource }],
  penOptions: [{ name: 'PenOptions.vue', code: PenOptionsSource }],
  sideRail: [{ name: 'SideRail.vue', code: SideRailSource }],
};

const defaultValue = ref<string | null>(null);
const headlessValue = ref<string | null>(null);
const styledValue = ref<string | null>(null);
const dialogValue = ref<string | null>(null);
const penOptionsValue = ref<string | null>(null);
const sideRailValue = ref<string | null>(null);

/** `change` bubbles, so the Default card hears the README recipe's field without touching it. */
function onDefaultChange(event: Event) {
  if (event instanceof CustomEvent) defaultValue.value = event.detail.value;
}
</script>

<template>
  <p class="dsf-demo-intro">
    Vue 3 with Vite: the element is a native custom element, bound with <code>:value</code>, <code>.prop</code> and
    <code>@change</code>.
  </p>

  <RecipeCard data-testid="default" heading="Default" :files="files.default" @change="onDefaultChange">
    <template #description>
      The default layout, actions bar below the drawing area, in a native form with <code>required</code>. This is the
      README's Vue recipe.
    </template>
    <App />
    <ValueView :value="defaultValue" :image="false" />
  </RecipeCard>

  <RecipeCard data-testid="headless" heading="Headless with the app's own toolbar" :files="files.headless">
    <template #description>
      <code>actions="none"</code> hides the built-in bar. The buttons below call <code>undo()</code>,
      <code>redo()</code> and <code>clear()</code>, and <code>dsf-history-change</code> enables them.
    </template>
    <HeadlessToolbar v-model="headlessValue" />
    <ValueView :value="headlessValue" />
  </RecipeCard>

  <RecipeCard data-testid="custom-styles" heading="Custom styles" :files="files.customStyles">
    <template #description>
      Custom properties and <code>::part()</code> in the app's stylesheet (<code>.fancy-signature</code>), plus an extra
      sheet through the <code>styles</code> property.
    </template>
    <CustomStyles v-model="styledValue" />
    <ValueView :value="styledValue" />
  </RecipeCard>

  <RecipeCard data-testid="dialog" heading="Preview + dialog" :files="files.dialog">
    <template #description>
      The form shows the value as an <code>&lt;img&gt;</code>. The dialog edits a copy: <b>Save</b> copies it into the
      form, <b>Cancel</b> discards it.
    </template>
    <PreviewDialog v-model="dialogValue" />
    <!-- The example shows the value as its own preview image; the panel adds the raw value. -->
    <ValueView :value="dialogValue" :image="false" />
  </RecipeCard>

  <RecipeCard data-testid="pen-options" heading="Actions bar above, with pen options" :files="files.penOptions">
    <template #description>
      <code>actions="color width undo redo clear download"</code>, <code>actions-position="top"</code>,
      <code>penColors</code> and <code>pressure</code>.
    </template>
    <PenOptions v-model="penOptionsValue" />
    <ValueView :value="penOptionsValue" />
  </RecipeCard>

  <RecipeCard data-testid="side-rail" heading="Side rail, right to left" :files="files.sideRail">
    <template #description>
      <code>actions-position="end"</code> with <code>dir="rtl"</code>: the rail moves to the left. Labels are translated
      through <code>labels</code>.
    </template>
    <SideRail v-model="sideRailValue" />
    <ValueView :value="sideRailValue" />
  </RecipeCard>
</template>
