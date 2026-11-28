import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => {
    console.error('Angular Bootstrap Error:', err);
    const root = document.querySelector('app-root') || document.body;
    root.innerHTML = `
      <div style="padding: 24px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #ba1a1a; background: #fff4f4; border: 2px solid #ba1a1a; margin: 24px; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.1);">
        <h2 style="margin-top:0; font-size: 20px;">Application Bootstrap Issue</h2>
        <p style="color: #45464e; font-size: 14px;">The LMS application encountered a problem during initialization:</p>
        <pre style="background: #ffffff; padding: 12px; border-radius: 6px; border: 1px solid #ffd6d6; white-space: pre-wrap; font-size: 12px; max-height: 300px; overflow: auto;">${err?.stack || err?.message || err}</pre>
        <button onclick="window.location.reload()" style="margin-top: 12px; padding: 8px 16px; background: #051339; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold;">Reload Page</button>
      </div>
    `;
  });
