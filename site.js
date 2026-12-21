const form = document.querySelector('#enquiry');
const service = document.querySelector('#service');
const draft = document.querySelector('#draft');
const panel = document.querySelector('#draft-panel');
const status = document.querySelector('#status');

document.querySelectorAll('[data-service]').forEach((link) => {
  link.addEventListener('click', () => {
    service.value = link.dataset.service;
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = new FormData(form);
  const postcode = fields.get('postcode').trim().toUpperCase();
  const job = fields.get('job').trim();
  if (!postcode || !job) {
    status.textContent = 'Enter your postcode and describe the job.';
    form.elements.namedItem(postcode ? 'job' : 'postcode').focus();
    return;
  }

  draft.value = [
    'Hello A-Kay Electricals, I’d like to enquire about an electrical job.',
    'Service: ' + service.value,
    'Postcode: ' + postcode,
    'Job details: ' + job,
  ].join('\n\n');
  panel.hidden = false;
  draft.focus();
  status.textContent = 'Your draft is ready to copy.';
});

document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    status.textContent = 'Draft copied.';
  } catch {
    draft.focus();
    draft.select();
    status.textContent = 'The draft is selected. Use your device’s copy command.';
  }
});
