import { company, escape, site } from './site-data.mjs';

const choices = [...new Set([...site.domestic, ...site.commercial].map(({ label }) => label))];
choices.push('Something else');

export function enquiryForm(selected) {
  const options = choices.map((label) => `<option${selected === label ? ' selected' : ''}>${escape(label)}</option>`).join('');
  return `<section class="contact" id="contact">
      <div class="section wrap contact-grid">
        <div><p class="eyebrow"><span></span> REQUEST A QUOTE</p><h2>Tell us what needs doing.</h2><p>Include the postcode, property type, work needed and preferred dates. For commercial work, add your site access requirements and any shutdown window.</p><p><a class="phone-number" href="tel:${company.telephone}">${escape(company.phone)}</a><br>Monday to Friday 9am–5pm<br>Saturday 9am–1pm</p><p>For out-of-hours call-outs, phone to check availability.</p></div>
        <form id="quote-form">
          <label for="service">Service</label>
          <select id="service" name="service" required><option value="">Choose a service</option>${options}</select>
          <label for="postcode">Postcode</label><input id="postcode" name="postcode" autocomplete="postal-code" maxlength="12" required>
          <label for="job">What do you need help with?</label><textarea id="job" name="job" rows="4" maxlength="1500" required></textarea>
          <div id="enquiry-verification" hidden></div>
          <button class="button mint" type="submit">Prepare enquiry</button>
          <p class="form-note">This prepares an enquiry you can copy and share.</p>
          <div id="draft-panel" hidden><label for="draft">Your enquiry</label><textarea id="draft" rows="6" readonly></textarea><button id="copy" class="button ghost" type="button">Copy enquiry</button></div>
          <p id="status" role="status"></p>
        </form>
      </div>
    </section>`;
}
