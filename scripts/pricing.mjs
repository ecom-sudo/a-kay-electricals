import { escape } from './site-data.mjs';

export function priceList(rows) {
  return `<dl class="price-list">${rows.map(([title, scope, amount, prefix]) => `
    <div>
      <dt>${escape(title)}</dt>
      <dd class="price-scope">${escape(scope)}</dd>
      <dd class="price-value">${prefix ? `<span class="price-prefix">${escape(prefix)}</span> ` : ''}<span class="price-amount">${escape(amount)}</span></dd>
    </div>`).join('')}
  </dl>`;
}

export const homePrices = [
  ['Standard call-out', 'Includes attendance and the first hour of diagnostics', '£75'],
  ['Additional labour', 'Billed in 30-minute increments', '£55 / hr'],
  ['Emergency out-of-hours call-out', 'First hour on evenings, weekends and bank holidays', '£150'],
  ['Domestic EICR', '1–2 bedroom property', '£150', 'From'],
  ['Domestic EICR', '3–4 bedroom property', '£180', 'From'],
  ['Consumer unit upgrade with RCBOs and SPD', 'Includes testing and certification', '£480', 'From'],
  ['Home EV charger installation', 'Tethered or untethered charge point', '£850', 'From'],
  ['Full house rewire', '3–4 bedroom home. Subject to a free site survey.', '£4,200', 'From'],
  ['Commercial projects and maintenance contracts', 'Price confirmed after we agree the site scope', 'Quote on request'],
];
