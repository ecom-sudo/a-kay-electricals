import { company, escape, site } from './site-data.mjs';

const { domestic, commercial, trust, legal } = site;
const contactLinks = [...trust, { label: 'Guide prices', path: '/#pricing' }, { label: 'FAQs', path: '/#faq' }];
const headerLinks = [...trust, { label: 'Prices & FAQs', path: '/#pricing' }];
const chevron = '<svg class="menu-chevron" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="m3 5 4 4 4-4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function links(items, current) {
  return items.map(({ label, path }) => `<li><a href="${escape(path)}"${path === current ? ' aria-current="page"' : ''}>${escape(label)}</a></li>`).join('\n');
}

function group(label, items, current) {
  return `<details class="menu-group"><summary>${label}
    ${chevron}
    </summary><ul>${links(items, current)}</ul></details>`;
}

export function header(current, enquiry = false) {
  const groups = group('Domestic', domestic, current) + '\n' + group('Commercial', commercial, current);
  const directLinks = `<ul class="menu-links">${links(headerLinks, current)}</ul>`;
  const call = `<a class="button mint shell-call" href="tel:${company.telephone}">${escape(company.phone)}</a>`;
  return `<header class="header site-header">
    <div class="wrap shell-bar">
      <a class="brand" href="/" aria-label="A-Kay Electrics home"><span class="brand-mark" aria-hidden="true"></span><span>A-KAY <small>ELECTRICS</small></span></a>
      <nav class="shell-navigation" aria-label="Main navigation">${groups}${directLinks}</nav>
      ${call}
      <button class="menu-toggle" type="button" aria-label="Open navigation" aria-controls="mobile-menu" aria-haspopup="dialog"><span aria-hidden="true"></span></button>
    </div>
    <dialog class="mobile-menu" id="mobile-menu" aria-labelledby="menu-title">
      <div class="drawer-heading"><strong id="menu-title">Menu</strong><form method="dialog"><button class="drawer-close" aria-label="Close navigation" autofocus>Close</button></form></div>
      <nav aria-label="Mobile navigation">${groups}${directLinks}</nav>
      <div class="drawer-actions">
        <a class="button mint" href="tel:${company.telephone}">Call ${escape(company.phone)}</a>
        <a class="button ghost" href="${enquiry ? '#contact' : '/#contact'}">Prepare a quote enquiry</a>
      </div>
    </dialog>
  </header>`;
}

function footerGroup(label, items, current) {
  return `<div class="footer-service-group">
    <h2>${escape(label)}</h2>
    <details><summary>${escape(label)}${chevron}</summary><ul>${links(items, current)}</ul></details>
  </div>`;
}

export function footer(current) {
  const { streetAddress, addressLocality, postalCode } = company.address;
  return `<footer class="footer site-footer"><div class="wrap">
    <nav class="footer-columns" aria-label="Footer navigation">
      ${footerGroup('Residential services', domestic, current)}
      ${footerGroup('Commercial & industrial', commercial, current)}
      <div><h2>About us &amp; contact</h2><ul>${links(contactLinks, current)}
        <li><a class="phone-number" href="tel:${company.telephone}">${escape(company.phone)}</a></li>
      </ul><p>${escape(company.hours)}</p><p>${escape(`${streetAddress}, ${addressLocality}, ${postalCode}`)}</p></div>
    </nav>
    <div class="footer-legal">
      <div class="footer-company"><p>${escape(company.name)}</p><p>Company Registration No. ${company.number}</p><p>© 2026. All rights reserved.</p></div>
      <nav aria-label="Policies"><ul class="footer-policies">${links(legal, current)}</ul></nav>
    </div>
  </div></footer>`;
}
