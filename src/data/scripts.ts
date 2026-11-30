export type Script = { id: string; when: string; group: string; say: string; tip?: string };

export const scripts: Script[] = [
  { id: 'deductible', group: 'At a visit', when: 'At the start of any visit', say: 'Before we get started, I want to let you know my deductible is $[amount]. Can we keep that in mind as we make decisions about my care today?', tip: 'Say it early, before you forget.' },
  { id: 'recommend', group: 'At a visit', when: 'When a test or treatment is recommended', say: 'Since I have a high deductible, I have a few questions about cost: Do I really need this? About how much might it cost me? Is there a lower-cost option that would work?' },
  { id: 'time', group: 'At a visit', when: 'If you need it but want to shop around', say: 'How soon do I need this? Would it be okay if I take a little time to find the most affordable place to get it? If that’s outside this health system, how should I get the results to you?' },
  { id: 'app', group: 'At a visit', when: 'To check prices together', say: 'Would it be okay if I pull up my plan’s app so we can talk through what this might cost me and find an affordable place to get it?' },
  { id: 'meds', group: 'At a visit', when: 'When a new medicine is prescribed', say: 'Is there a generic or lower-cost medicine that would work just as well? Could you prescribe a 90-day supply?' },
  { id: 'nextyear', group: 'Planning', when: 'To plan next year’s costs', say: 'I’m trying to plan for my health care costs next year. Based on my health conditions, what visits, tests and medicines do you expect I’ll need? Which of those count as preventive care?' },
  { id: 'portal', group: 'After a visit', when: 'Follow-up message after a visit', say: 'At my visit on [date], Dr. [name] recommended [service]. I have a high deductible and want to understand: is this needed now, about how much will it cost, and is there a lower-cost option?' },
  { id: 'eob', group: 'Bills', when: 'When the bill doesn’t match your EOB', say: 'My bill says I owe $[bill amount], but my Explanation of Benefits says my responsibility is $[EOB amount]. Can you review this and send a corrected bill? Please hold my account while you check.' },
  { id: 'itemized', group: 'Bills', when: 'To see what you’re being charged for', say: 'Please send me an itemized bill with the billing code for each charge.' },
  { id: 'assist', group: 'Bills', when: 'When you can’t afford a hospital bill', say: 'I received a bill for $[amount] and I can’t afford to pay it. Can you send me your financial assistance application, and pause my account while I apply?' },
  { id: 'plan', group: 'Bills', when: 'To set up a payment plan', say: 'I’d like to set up a payment plan. I can afford $[monthly amount] a month. Can we do that without interest?' },
  { id: 'discount', group: 'Bills', when: 'To ask for a lower price', say: 'Is there a discount if I pay part of this today? What is the lowest amount you can accept? Please put the agreement in writing.' },
  { id: 'surprise', group: 'Bills', when: 'For a surprise out-of-network bill', say: 'I believe this is a surprise bill protected under the No Surprises Act. I received care at an in-network facility and did not choose this out-of-network provider. Please reprocess it at my in-network cost-sharing amount.' },
  { id: 'gfe', group: 'Before care', when: 'If you’re uninsured or paying yourself', say: 'I’m paying for this myself. Can I get a Good Faith Estimate of the total expected charges, including any other providers or facilities involved?' },
  { id: 'network', group: 'Before care', when: 'When booking an appointment', say: 'Do you take my plan, [plan name]? Is Dr. [name] in-network, and are the lab and facility you use in-network too?' },
];
