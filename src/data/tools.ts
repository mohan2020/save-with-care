export type Tool = {
  name: string;
  url: string;
  category: 'Prices & quality' | 'Prescriptions' | 'Plans & coverage' | 'Bills & rights' | 'Savings accounts';
  what: string;
  free: boolean;
  by: string;
};

export const tools: Tool[] = [
  { name: 'Your health plan’s cost estimator', url: '', category: 'Prices & quality', free: true, by: 'Your insurer', what: 'Log in to your plan’s website or app. Usually the most accurate estimate of what you’ll pay for in-network care.' },
  { name: 'Hospital price estimators', url: 'https://www.cms.gov/priorities/key-initiatives/hospital-price-transparency/consumers', category: 'Prices & quality', free: true, by: 'Hospitals (required by CMS)', what: 'Hospitals must post prices, including negotiated rates. Search “[hospital name] price estimator”.' },
  { name: 'Medicare Care Compare', url: 'https://www.medicare.gov/care-compare/', category: 'Prices & quality', free: true, by: 'Medicare (federal)', what: 'Quality and patient-experience ratings for doctors, hospitals, nursing homes, home health and more.' },
  { name: 'NH HealthCost', url: 'https://nhhealthcost.nh.gov/', category: 'Prices & quality', free: true, by: 'State of New Hampshire', what: 'A model state tool: price estimates for procedures across New Hampshire. Search for your own state’s version.' },
  { name: 'Healthcare Bluebook', url: 'https://www.healthcarebluebook.com/', category: 'Prices & quality', free: true, by: 'Private company', what: 'Shows a “fair price” for common procedures in your area.' },
  { name: 'Clear Health Costs', url: 'https://clearhealthcosts.com/', category: 'Prices & quality', free: true, by: 'Independent journalism project', what: 'Crowdsourced and published prices for common services.' },
  { name: 'GoodRx', url: 'https://www.goodrx.com/', category: 'Prescriptions', free: true, by: 'Private company', what: 'Compare cash prices for prescriptions at nearby pharmacies and get free discount coupons.' },
  { name: 'NeedyMeds', url: 'https://www.needymeds.org/', category: 'Prescriptions', free: true, by: 'Nonprofit', what: 'Directory of patient assistance programs, coupons, and free/low-cost clinics.' },
  { name: 'Medicare Plan Finder', url: 'https://www.medicare.gov/plan-compare/', category: 'Prescriptions', free: true, by: 'Medicare (federal)', what: 'Compare Medicare drug and health plans using your actual medicines.' },
  { name: 'HealthCare.gov', url: 'https://www.healthcare.gov/', category: 'Plans & coverage', free: true, by: 'Federal Marketplace', what: 'Compare Marketplace plans, see if you qualify for savings, and find free local help.' },
  { name: 'Find local help (navigators)', url: 'https://localhelp.healthcare.gov/', category: 'Plans & coverage', free: true, by: 'Federal Marketplace', what: 'Free, unbiased in-person help choosing a plan.' },
  { name: 'SHIP — Medicare counseling', url: 'https://www.shiphelp.org/', category: 'Plans & coverage', free: true, by: 'State Health Insurance Assistance Programs', what: 'Free one-on-one Medicare counseling in every state.' },
  { name: 'HealthCare.gov glossary', url: 'https://www.healthcare.gov/glossary/', category: 'Plans & coverage', free: true, by: 'Federal Marketplace', what: 'Official definitions of insurance terms.' },
  { name: 'No Surprises Act — your rights', url: 'https://www.cms.gov/nosurprises', category: 'Bills & rights', free: true, by: 'CMS (federal)', what: 'Protections from surprise bills and Good Faith Estimates. Help desk: 1-800-985-3059.' },
  { name: 'CFPB — debt collection help', url: 'https://www.consumerfinance.gov/consumer-tools/debt-collection/', category: 'Bills & rights', free: true, by: 'Consumer Financial Protection Bureau', what: 'Your rights with debt collectors, sample letters, and how to submit a complaint.' },
  { name: 'Appeal a health plan decision', url: 'https://www.healthcare.gov/appeal-insurance-company-decision/', category: 'Bills & rights', free: true, by: 'Federal Marketplace', what: 'How internal appeals and external reviews work.' },
  { name: 'IRS Publication 969', url: 'https://www.irs.gov/publications/p969', category: 'Savings accounts', free: true, by: 'IRS', what: 'The official rules for HSAs, FSAs, and HRAs.' },
  { name: 'Savings planner', url: '/tools/savings-planner/', category: 'Savings accounts', free: true, by: 'Save with Care', what: 'Figure out how much to save for next year’s care in about two minutes.' },
];
