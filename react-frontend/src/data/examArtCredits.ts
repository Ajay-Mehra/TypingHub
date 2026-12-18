// Credits for the exam card photos (public/images/exam-art/<key>-*.webp),
// rendered on /photo-credits. Creative Commons BY / BY-SA photos require this
// credit; Pexels and CC0 photos do not, but are credited anyway.
// Every photo was cropped and resized for the cards.

export interface PhotoCredit {
  key: string;
  card: string;
  by: string;
  source: 'Pexels' | 'Wikimedia Commons';
  licence: string;
  licenceUrl: string;
  page: string;
}

const PEXELS = { source: 'Pexels' as const, licence: 'Pexels License', licenceUrl: 'https://www.pexels.com/license/' };
const commons = (licence: string, licenceUrl: string) => ({ source: 'Wikimedia Commons' as const, licence, licenceUrl });
const BY_SA_4 = commons('CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/');

type IllustrationCredit = { key: string; card: string; illustration: string };

export const PHOTO_CREDITS: (PhotoCredit | IllustrationCredit)[] = [
  { key: 'supreme-court', card: 'Supreme Court JCA', by: 'Subhashish Panigrahi', ...BY_SA_4, page: 'https://commons.wikimedia.org/wiki/File:Supreme_Court_of_India_01.jpg' },
  { key: 'allahabad-high-court', card: 'Allahabad High Court', by: 'Vroomtrapit (English Wikipedia)', ...commons('CC0 1.0', 'https://creativecommons.org/publicdomain/zero/1.0/'), page: 'https://commons.wikimedia.org/wiki/File:Allahabad_high_court.jpg' },
  { key: 'patna-high-court', card: 'Patna High Court', by: 'Patel95', ...BY_SA_4, page: 'https://commons.wikimedia.org/wiki/File:Patna_high_court1.jpg' },
  { key: 'punjab-haryana-high-court', card: 'Punjab & Haryana High Court', by: 'Ishita Gupta', ...BY_SA_4, page: 'https://commons.wikimedia.org/wiki/File:Punjab_and_Haryana_High_court_Chandigarh.jpg' },
  { key: 'mp-high-court', card: 'MP High Court', by: 'Gyanendra Singh Chauhan (Panoramio)', ...commons('CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/'), page: 'https://commons.wikimedia.org/wiki/File:MP_HIGH_COURT_JABALPUR_-_panoramio_-_Gyanendra_Singh_Chau%E2%80%A6.jpg' },
  { key: 'bombay-high-court', card: 'Bombay High Court', by: 'Harsh Khandelwal', ...PEXELS, page: 'https://www.pexels.com/photo/historic-architecture-of-bombay-high-court-mumbai-38986351/' },
  {
    key: 'ssc-cgl',
    card: 'SSC CGL',
    illustration: 'A group portrait representing inspection and office roles.',
  },
  { key: 'ssc-chsl', card: 'SSC CHSL', illustration: 'Secretariat assistants checking records and entering data.' },
  { key: 'rrb-ntpc', card: 'RRB NTPC', illustration: 'A railway clerk checking a ledger beside the platform.' },
  { key: 'mp-cpct', card: 'MP CPCT', illustration: 'Candidates taking a computer proficiency test.' },
  { key: 'bssc-inter-level', card: 'BSSC Inter Level', illustration: 'A lower division clerk entering records.' },
  { key: 'upsssc-ja', card: 'UPSSSC Junior Assistant', illustration: 'A junior assistant with a file at a Lucknow office.' },
  { key: 'uksssc-ja', card: 'UKSSSC Junior Assistant', illustration: 'A records desk in the Uttarakhand hills.' },
  { key: 'psssb-clerk', card: 'PSSSB Clerk', illustration: 'A Punjab clerk updating a register.' },
  { key: 'wbpsc-clerkship', card: 'WBPSC Clerkship', illustration: 'A clerk checking a register in Kolkata.' },
  { key: 'rsmssb-ldc', card: 'RSSB Clerk / Junior Assistant', illustration: 'A clerical desk in Jaipur.' },
  { key: 'delhi-police-hcm', card: 'Delhi Police Head Constable (Ministerial)', illustration: 'A head constable typing at an office desk.' },
  { key: 'capf-hcm', card: 'CAPF Head Constable (Ministerial)', illustration: 'A member of the ministerial staff checking a document.' },
  { key: 'up-police', card: 'UP Police', illustration: 'An assistant sub-inspector checking an accounts ledger.' },
  { key: 'bihar-police', card: 'Bihar Police', illustration: 'A steno assistant sub-inspector taking notes.' },
  { key: 'mp-police-asi', card: 'MP Police ASI (Ministerial)', illustration: 'An assistant sub-inspector typing a report.' },
  { key: 'agniveer-clerk', card: 'Agniveer Clerk / Store Keeper Technical', illustration: 'A storekeeper checking inventory.' },
  { key: 'hprca-clerk', card: 'HPRCA JOA (IT) / Clerk', illustration: 'A junior office assistant at a computer in Himachal Pradesh.' },
  { key: 'banking-exams', card: 'Banking Typing Practice', illustration: 'A bank employee helping a customer with a passbook.' },
  { key: 'csir-jsa', card: 'CSIR JSA', illustration: 'The administrative office of a research institute.' },
  { key: 'kvs-nvs', card: 'KVS / NVS', illustration: 'A school office overlooking the courtyard.' },
  { key: 'emrs-jsa', card: 'EMRS JSA', illustration: 'A residential school assistant checking a register.' },
  { key: 'aiims-crc', card: 'AIIMS CRE', illustration: 'A hospital registration desk.' },
  { key: 'delhi-high-court', card: 'Delhi High Court', illustration: 'A Junior Judicial Assistant (Restorer) checking case papers.' },
  { key: 'dsssb-jja', card: 'DSSSB JJA', illustration: 'A Delhi district court filing counter.' },
  { key: 'rajasthan-high-court', card: 'Rajasthan High Court', illustration: 'A judicial assistant working with court records.' },
  { key: 'district-court', card: 'District and Sessions Court', illustration: 'A court clerk checking a register.' },
  { key: 'telangana-court-typist', card: 'Telangana District Court Typist', illustration: 'A typist entering a legal document.' },
  { key: 'ap-court-typist', card: 'AP District Court Typist / Copyist', illustration: 'A copyist comparing two documents.' },
  { key: 'hp-court-clerk', card: 'HP District Court Clerk', illustration: 'A clerk sorting case files in Himachal Pradesh.' },
  { key: 'epfo-ssa', card: 'EPFO SSA', illustration: 'An assistant helping a pensioner with paperwork.' },
  { key: 'dsssb-ldc', card: 'DSSSB LDC', illustration: 'A Delhi government clerk entering records.' },
  { key: 'superintendent', card: 'Superintendent', illustration: 'A supervisor reviewing a file with a colleague.' },
  { key: 'junior-assistant', card: 'Junior Assistant', illustration: 'An assistant preparing outgoing mail.' },
  { key: 'all-courses-access', card: 'All Courses Access', illustration: 'A group portrait representing several career paths.' },
  { key: 'complete-typing-course', card: 'Complete Typing Course', illustration: 'Hands practising touch typing.' },
];
