import { address, company, escape, homeFaqs } from './site-data.mjs';

export const about = {
  title: 'About A-Kay Electrics Ltd & Recent Projects | Maidstone Electricians',
  heading: 'About A-Kay Electrics Ltd & recent projects',
  description: 'Meet A-Kay Electrics Ltd, Maidstone electricians serving domestic, commercial and industrial customers across Kent.',
  summary: 'We bring over 10 years of hands-on electrical experience to domestic, commercial and industrial projects in Maidstone and across Kent.',
  sections: [{
    heading: 'Who we are',
    html: `<p>${escape(company.name)} was incorporated on 21 July 2021. Company Registration No. ${company.number}. We are based at ${escape(address)}.</p>
<p>We provide free written email quotes for planned work, valid for 14 days. We agree the scope before starting, test the finished work and issue the documentation appropriate to the job.</p>`,
  }],
  faqs: homeFaqs.slice(0, 3),
};

const warningSigns = [
  'They will not provide an identifiable trading name, address or contact details.',
  'They will not put the scope, price and exclusions in writing.',
  'They request a large upfront payment and cannot explain what it covers.',
  'They cannot explain what inspection, testing and certification the job requires.',
  'They propose skipping Building Regulations notification when it applies.',
  'They cannot explain why the proposed equipment suits the installation and surroundings.',
  'They promise an EV charge point grant without checking the scheme and installer requirements.',
];
const checks = [
  'Verify the trader’s business identity and check any scheme membership they claim.',
  'Ask for current insurance and evidence of experience with the type of work.',
  'Get a written quote with the scope, materials, exclusions and deposit stated.',
  'Confirm the applicable paperwork and who will handle notification.',
  'Keep the quote, invoice and any certificates or reports.',
];
const list = (items) => `<ol>${items.map((item) => `<li>${escape(item)}</li>`).join('')}</ol>`;

export const whyUs = {
  title: 'Why Choose Us vs. Cowboy Electricians | A-Kay Electrics Maidstone',
  heading: 'Why choose us vs. cowboy electricians?',
  description: 'Check electrical quotes, credentials, Part P notification and EICR findings before booking electrical work in Maidstone and Kent.',
  summary: 'Ask for evidence of competence, an agreed written scope and clear documentation. These checks help you compare electricians and make an informed decision.',
  sections: [
    { heading: 'Seven warning signs', html: list(warningSigns) },
    { heading: 'How to spot an unnecessary upsell', html: `<p>Ask the electrician to explain the observations, test results and recommended work. A rewire or replacement board should follow the condition and scope of the installation.</p>
<dl><dt>C1</dt><dd>Danger present. Immediate action is required.</dd><dt>C2</dt><dd>Potentially dangerous. Urgent remedial action is required.</dd><dt>FI</dt><dd>Further investigation is required to establish the extent of a potential hazard.</dd><dt>C3</dt><dd>Improvement recommended. A C3 alone does not make an EICR unsatisfactory.</dd></dl>
<p>Ask whether targeted remedial work is appropriate. Older equipment does not by itself mean a replacement is required. <a href="https://electrical.theiet.org/wiring-matters/years/2021/85-may-2021/eicr-myths">Read the IET guidance on EICRs</a>.</p>` },
    { heading: 'What to compare before booking', html: `<div class="table-scroll"><table><caption>How to compare electrical contractors</caption><thead><tr><th scope="col">Check</th><th scope="col">A-Kay Electrics Ltd</th><th scope="col">Warning sign</th></tr></thead><tbody>
<tr><th scope="row">Identity</th><td>Company Registration No. 13523520 and a published address and phone</td><td>Contact details are difficult to verify</td></tr>
<tr><th scope="row">Quote</th><td>Free written email quote for planned work, valid 14 days</td><td>Verbal price with unclear scope or exclusions</td></tr>
<tr><th scope="row">Payment</th><td>Due on completion, with a deposit for items over £250</td><td>Unexplained upfront charge</td></tr>
<tr><th scope="row">Documentation</th><td>Applicable testing, reports and certification agreed to suit the work</td><td>No clear explanation of testing or documentation</td></tr>
</tbody></table></div>` },
    { heading: 'Five quality checks', html: `${list(checks)}<p><a href="https://www.gov.uk/building-regulations-approval/use-a-competent-person-scheme">Find a competent person scheme on GOV.UK</a>.</p>` },
  ],
  faqs: homeFaqs.slice(3),
};
