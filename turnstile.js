import { turnstileConfig } from './turnstile-config.js';

const { siteKey, verifyUrl } = turnstileConfig;
const enabled = Boolean(siteKey && verifyUrl);
let widgetId;

export function mountVerification(container, notify) {
  if (!enabled) return;
  container.hidden = false;
  const script = document.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.async = true;
  script.onerror = () => notify('Verification could not load. Refresh the page to try again.');
  script.onload = () => {
    window.turnstile.ready(() => {
      widgetId = window.turnstile.render(container, {
        sitekey: siteKey,
        action: 'enquiry',
        size: 'flexible',
        'error-callback': () => notify('Verification could not complete. Please try again.'),
      });
    });
  };
  document.head.append(script);
}

export async function verifyEnquiry(token) {
  if (!enabled) return;
  if (!token) throw new Error('Complete the verification before preparing your enquiry.');
  try {
    const response = await fetch(verifyUrl, { method: 'POST', body: token, signal: AbortSignal.timeout(10000) });
    if (response.ok) return;
    throw new Error('Verification failed.');
  } catch {
    throw new Error('We could not verify your response. Please complete the check again.');
  } finally {
    if (widgetId !== undefined) window.turnstile.reset(widgetId);
  }
}
