import { mountVerification, verifyEnquiry } from './turnstile.js';

const form = document.querySelector('#quote-form');
const service = document.querySelector('#service');
const draft = document.querySelector('#draft');
const panel = document.querySelector('#draft-panel');
const status = document.querySelector('#status');
const submit = form.querySelector('button[type="submit"]');
const linkedService = new URLSearchParams(window.location.search).get('service');
const oldServices = new Map([
  ['Fault finding and repairs', 'Fault finding & emergency call-outs'],
  ['Emergency call-out', 'Fault finding & emergency call-outs'],
  ['Lighting and sockets', 'Indoor & outdoor lighting and SWA power'],
  ['Consumer units', 'Consumer units & SPD'],
  ['Full or partial rewire', 'Full & partial house rewires'],
  ['Electrical inspection', 'Landlord & homebuyer EICRs'],
  ['Home EV charging', 'Home EV charger installations'],
  ['Smart controls and alarms', 'Smart heating & interlinked alarms'],
  ['Solar PV and battery storage', 'Solar PV & battery storage'],
  ['Commercial electrical work', 'Commercial EICRs & fixed-wire testing'],
]);
const selectedService = oldServices.get(linkedService) ?? linkedService;
if ([...service.options].some((option) => option.value === selectedService)) {
  service.value = selectedService;
}
mountVerification(document.querySelector('#enquiry-verification'), (message) => {
  status.textContent = message;
});

document.querySelectorAll('[data-service]').forEach((link) => {
  link.addEventListener('click', () => {
    service.value = link.dataset.service;
  });
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const fields = new FormData(form);
  const postcode = fields.get('postcode').trim().toUpperCase();
  const job = fields.get('job').trim();
  if (!postcode || !job) {
    status.textContent = 'Enter your postcode and describe the job.';
    form.elements.namedItem(postcode ? 'job' : 'postcode').focus();
    return;
  }

  submit.disabled = true;
  try {
    await verifyEnquiry(fields.get('cf-turnstile-response'));
  } catch (error) {
    status.textContent = error.message;
    return;
  } finally {
    submit.disabled = false;
  }

  draft.value = [
    'Hello A-Kay Electrics, I’d like to enquire about an electrical job.',
    'Service: ' + service.value,
    'Postcode: ' + postcode,
    'Job details: ' + job,
  ].join('\n\n');
  panel.hidden = false;
  draft.focus();
  status.textContent = 'Your enquiry is ready to copy.';
});

document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    status.textContent = 'Enquiry copied.';
  } catch {
    draft.focus();
    draft.select();
    status.textContent = 'The enquiry is selected. Use your device’s copy command.';
  }
});
