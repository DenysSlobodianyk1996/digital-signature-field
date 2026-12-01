import { bootstrapApplication } from '@angular/platform-browser';
// The Preview | Code toggle of the recipe cards, from the shared demo design (like demo-styles.css).
import '@digital-signature-field/demo-styles/demo-code.js';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent).catch((err: unknown) => console.error(err));
