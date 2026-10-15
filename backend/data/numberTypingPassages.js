/**
 * Free passages for the "Number Typing Test" category (/number-typing-test):
 * amounts in Indian comma style, dates, percentages, reference codes, PIN
 * codes and times, in the forms office documents use. Figures are invented;
 * none is a real account, phone or identity number.
 *
 * seedNumberPassages() inserts the set once, only while the category is
 * empty, so later admin edits and deletions stand.
 */
const CATEGORY = 'Number Typing Test';

const NUMBER_PASSAGES = [
  {
    title: 'Numbers 1: Invoice amounts',
    content:
      'INV-2026-00457 dated 15/10/2026 for Rs. 1,25,000.50 was paid on 18/10/2026. INV-2026-00458 for Rs. 48,750.00 is due on 30/10/2026. ' +
      'INV-2026-00461 for Rs. 2,10,480.75 carries GST at 18% of Rs. 32,106.22 and a transport charge of Rs. 3,500.00. ' +
      'Receipt RCP-7731 confirms Rs. 95,600.00 received on 02/10/2026 at 11:45 a.m. Receipt RCP-7732 confirms Rs. 12,340.25 received on 03/10/2026 at 4:10 p.m. ' +
      'The ledger balance on 05/10/2026 stood at Rs. 6,47,912.30 against an opening balance of Rs. 5,88,201.05. ' +
      'Order ORD-55120 lists 24 units at Rs. 1,850.00 each, 36 units at Rs. 920.50 each and 8 units at Rs. 14,999.00 each, a total of Rs. 1,97,530.00 before tax. ' +
      'Credit note CN-0912 for Rs. 7,250.00 was issued on 09/10/2026 against INV-2026-00440. ' +
      'Quarterly totals: Rs. 18,42,600.00 for April to June, Rs. 21,07,355.40 for July to September and Rs. 6,91,220.15 for October so far. ' +
      'Discount of 12.5% applies on orders above Rs. 50,000.00 placed before 31/10/2026.',
  },
  {
    title: 'Numbers 2: Dates and times',
    content:
      'The office opens at 9:30 a.m. and closes at 5:30 p.m. from Monday to Friday, and from 9:30 a.m. to 1:00 p.m. on 2 Saturdays a month. ' +
      'Applications received between 01/11/2026 and 20/11/2026 will be processed by 05/12/2026. Hearing dates: 12/01/2027 at 10:30 a.m., 27/01/2027 at 2:15 p.m. and 10/02/2027 at 11:00 a.m. ' +
      'The notice issued on 23 September 2026 replaced the notice of 14 August 2026 and takes effect from 1 October 2026. ' +
      'Admit cards for the test on 13/11/2026 were released on 06/11/2026 at 6:00 p.m.; reporting time is 8:15 a.m. for the 9:00 a.m. shift and 1:15 p.m. for the 2:00 p.m. shift. ' +
      'Results of 28/09/2026 list 46,282 candidates; the typing test window runs from 13/11/2026 to 19/11/2026. ' +
      'Leave record: 03/04/2026 to 07/04/2026 (5 days), 21/06/2026 (1 day), 15/08/2026 to 16/08/2026 (2 days). ' +
      'Train 12951 departs at 4:35 p.m. and arrives at 8:32 a.m. the next day, a journey of 15 hours 57 minutes over 1,386 km. ' +
      'Meeting 7 of 2026 is fixed for 19/10/2026 at 3:30 p.m. in Room 214; minutes of Meeting 6 dated 22/09/2026 are at pages 118 to 131.',
  },
  {
    title: 'Numbers 3: Percentages and statistics',
    content:
      'Attendance rose from 82.4% in 2024 to 88.9% in 2025 and 91.2% in 2026. Pass rates were 67.5%, 71.8% and 74.3% over the same 3 years. ' +
      'Of 1,24,560 applicants, 46,282 (37.2%) qualified for the skill test, 18,915 (15.2%) were absent and 59,363 (47.7%) did not qualify. ' +
      'Category-wise error limits are 20% for UR, 25% for OBC and EWS and 30% for other categories; the average error rate in 2026 was 11.4%. ' +
      'Interest at 7.1% per annum on Rs. 2,50,000.00 for 3 years amounts to Rs. 53,250.00 simple and Rs. 57,100.14 compounded yearly. ' +
      'The budget allocates 34.5% to salaries, 22.0% to maintenance, 18.75% to new equipment, 12.25% to training and 12.5% to reserves. ' +
      'Population density stands at 11,320 per sq km in the district against 464 per sq km for the state and 382 per sq km nationally. ' +
      'Growth of 6.8% in 2025-26 follows 7.2% in 2024-25 and 8.2% in 2023-24; inflation averaged 4.6%, 5.4% and 5.7%. ' +
      'Sample size 2,400; margin of error 2.0% at 95% confidence; response rate 63.3%; 1,519 completed forms.',
  },
  {
    title: 'Numbers 4: Codes and references',
    content:
      'File No. A-12011/34/2026-Estt dated 08/10/2026. Reference: Order No. 7/2026-Admn (Pt-II), para 4.3, read with Circular No. 19/2025 dated 30/12/2025. ' +
      'PIN codes: 110001, 400001, 700001, 600001, 500001, 560001, 302001, 226001, 462001 and 800001. ' +
      'Roll numbers 2026-SK-004571 to 2026-SK-004630 report to Lab 3; roll numbers 2026-SK-004631 to 2026-SK-004690 report to Lab 4. ' +
      'Vehicle DL 8C AB 1234 is registered until 14/03/2029; vehicle RJ 14 CD 5678 is registered until 02/07/2030. ' +
      'Batch codes B-2609-A (240 units), B-2609-B (180 units) and B-2610-A (315 units) were received against GRN-1187 on 11/10/2026. ' +
      'Ticket PNR 4617829035 for 2 passengers, coach S7, berths 41 and 44; ticket PNR 2938475610 for 1 passenger, coach B2, berth 17. ' +
      'Serial numbers SN-77A-20261001 through SN-77A-20261125 are covered by warranty claim WC-2026-0088 raised on 09/10/2026. ' +
      'Section 34(2)(b), Rule 17-A, Schedule III, Item 12; Act 23 of 2016 as amended by Act 9 of 2024; Notification G.S.R. 412(E).',
  },
  {
    title: 'Numbers 5: Mixed office figures',
    content:
      'Stock on 01/10/2026: 1,240 reams of A4 paper at Rs. 285.00, 96 toner cartridges at Rs. 4,350.00, 310 registers at Rs. 72.50 and 48 keyboards at Rs. 649.00. ' +
      'Issued during the month: 415 reams, 27 cartridges, 88 registers and 6 keyboards. Closing stock: 825 reams, 69 cartridges, 222 registers and 42 keyboards. ' +
      'Salary bill for October 2026: 112 employees, gross Rs. 68,41,200.00, deductions Rs. 9,17,655.50, net Rs. 59,23,544.50, paid on 31/10/2026. ' +
      'Telephone bill 2026-10-7719 for Rs. 18,462.00 covers 1,284 local calls, 396 STD calls and 42 international calls over 31 days. ' +
      'Electricity: 14,820 units at Rs. 8.45 per unit, Rs. 1,25,229.00, plus fixed charges of Rs. 6,500.00 and duty at 5%, total Rs. 1,38,315.45. ' +
      'Travel claims: 3 journeys of 412 km, 1,386 km and 218 km; daily allowance for 11 days at Rs. 1,200.00; hotel 6 nights at Rs. 3,150.00; total Rs. 38,940.00. ' +
      'Targets for 2026-27: 1,500 files digitised per month, 98.5% accuracy, turnaround of 3 working days, 20% reduction in printing by 31/03/2027.',
  },
];

const seedNumberPassages = async (Passage) => {
  try {
    const existing = await Passage.countDocuments({ testTypes: CATEGORY });
    if (existing > 0) return;
    const titles = NUMBER_PASSAGES.map((p) => p.title);
    const taken = new Set((await Passage.find({ title: { $in: titles } }).select('title').lean()).map((p) => p.title));
    const docs = NUMBER_PASSAGES
      .filter((p) => !taken.has(p.title))
      .map((p) => ({ ...p, testTypes: [CATEGORY] }));
    if (docs.length > 0) {
      await Passage.insertMany(docs, { ordered: false });
      console.log(`Seeded ${docs.length} number typing passages.`);
    }
  } catch (err) {
    console.error('Failed to seed number passages:', err.message);
  }
};

module.exports = { NUMBER_PASSAGES, NUMBER_PASSAGE_CATEGORY: CATEGORY, seedNumberPassages };
