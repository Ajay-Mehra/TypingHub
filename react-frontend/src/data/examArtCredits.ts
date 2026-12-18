// Credits for the exam card photos (public/images/exam-art/<key>-*.webp),
// rendered on /photo-credits. Creative Commons BY / BY-SA photos require this
// credit; Unsplash, Pexels and CC0 photos do not, but are credited anyway.
// Every photo was cropped and resized for the cards.

export interface PhotoCredit {
  key: string;
  card: string;
  by: string;
  source: 'Unsplash' | 'Pexels' | 'Wikimedia Commons';
  licence: string;
  licenceUrl: string;
  page: string;
}

const UNSPLASH = { source: 'Unsplash' as const, licence: 'Unsplash License', licenceUrl: 'https://unsplash.com/license' };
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
  { key: 'telangana-court-typist', card: 'Telangana District Court Typist', by: 'iMahesh', ...BY_SA_4, page: 'https://commons.wikimedia.org/wiki/File:High_Court_of_Telangana_in_Hyderabad.jpg' },
  { key: 'ap-court-typist', card: 'AP District Court Typist / Copyist', by: 'IM3847', ...BY_SA_4, page: 'https://commons.wikimedia.org/wiki/File:High_Court_of_Andhra_Pradesh,_Amaravati_(May_2019)_1.jpg' },
  { key: 'hp-court-clerk', card: 'HP District Court Clerk', by: 'Sumita Roy Dutta', ...BY_SA_4, page: 'https://commons.wikimedia.org/wiki/File:High_Court_of_Himachal_Pradesh.jpg' },
  { key: 'psssb-clerk', card: 'PSSSB Clerk', by: 'Lian Chang', ...commons('CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'), page: 'https://commons.wikimedia.org/wiki/File:Chandigarh_Secretariat.jpg' },
  { key: 'upsssc-ja', card: 'UPSSSC Junior Assistant', by: 'Mohammad Azahar', ...BY_SA_4, page: 'https://commons.wikimedia.org/wiki/File:Vidhan_Bhawan_Lucknow.jpg' },
  { key: 'bombay-high-court', card: 'Bombay High Court', by: 'Harsh Khandelwal', ...PEXELS, page: 'https://www.pexels.com/photo/historic-architecture-of-bombay-high-court-mumbai-38986351/' },
  {
    key: 'ssc-cgl',
    card: 'SSC CGL',
    illustration: 'TypingHub created this illustration with OpenAI image generation. The people and names are fictional. Uniforms and ribbons are illustrative.',
  },
  { key: 'ssc-chsl', card: 'SSC CHSL', by: 'Grooveland Designs', ...UNSPLASH, page: 'https://unsplash.com/photos/SHeN-2puD7s' },
  { key: 'rrb-ntpc', card: 'RRB NTPC', by: 'Zoshua Colah', ...UNSPLASH, page: 'https://unsplash.com/photos/u1nHKumzgEM' },
  { key: 'junior-assistant', card: 'Junior Assistant', by: 'Viktor Talashuk', ...UNSPLASH, page: 'https://unsplash.com/photos/05HLFQu8bFw' },
  { key: 'superintendent', card: 'Superintendent', by: 'Scott Graham', ...UNSPLASH, page: 'https://unsplash.com/photos/OQMZwNd3ThU' },
  { key: 'up-police', card: 'UP Police', by: 'Miha Meglic', ...UNSPLASH, page: 'https://unsplash.com/photos/p7Bfwn_VKRQ' },
  { key: 'bihar-police', card: 'Bihar Police', by: 'Thought Catalog', ...UNSPLASH, page: 'https://unsplash.com/photos/RdmLSJR-tq8' },
  { key: 'aiims-crc', card: 'AIIMS CRE', by: 'Hush Naidoo Jade Photography', ...UNSPLASH, page: 'https://unsplash.com/photos/ZCO_5Y29s8k' },
  { key: 'kvs-nvs', card: 'KVS / NVS', by: 'Nathan Cima', ...UNSPLASH, page: 'https://unsplash.com/photos/Qw6wa96IvvQ' },
  { key: 'delhi-police-hcm', card: 'Delhi Police HCM', by: 'Brijender Dua', ...UNSPLASH, page: 'https://unsplash.com/photos/pRmAcSOP8Y0' },
  { key: 'capf-hcm', card: 'CAPF Head Constable (Ministerial)', by: 'Jannik', ...UNSPLASH, page: 'https://unsplash.com/photos/fAwcMpTjiRk' },
  { key: 'epfo-ssa', card: 'EPFO SSA', by: 'Samuell Morgenstern', ...UNSPLASH, page: 'https://unsplash.com/photos/Fkn725spNnE' },
  { key: 'csir-jsa', card: 'CSIR JSA', by: 'Fulvio Ciccolo', ...UNSPLASH, page: 'https://unsplash.com/photos/EM9Mu_uLUj4' },
  { key: 'emrs-jsa', card: 'EMRS JSA', by: 'Jaime Gusmao', ...UNSPLASH, page: 'https://unsplash.com/photos/UB6Pe8DR1vs' },
  { key: 'rsmssb-ldc', card: 'RSMSSB LDC', by: 'Jayanth Muppaneni', ...UNSPLASH, page: 'https://unsplash.com/photos/CVUAJlOhzpM' },
  { key: 'mp-cpct', card: 'MP CPCT', by: 'Vitaly Gariev', ...UNSPLASH, page: 'https://unsplash.com/photos/LuzrLgzAFco' },
  { key: 'dsssb-ldc', card: 'DSSSB LDC', by: 'Rehan Fazal', ...UNSPLASH, page: 'https://unsplash.com/photos/4_uxuAl3s7c' },
  { key: 'hprca-clerk', card: 'HPRCA Clerk', by: 'Naman Pandey', ...UNSPLASH, page: 'https://unsplash.com/photos/y3nWJ-QznP4' },
  { key: 'wbpsc-clerkship', card: 'WBPSC Clerkship', by: 'Soham Banerjee', ...UNSPLASH, page: 'https://unsplash.com/photos/JBwRRH9he4E' },
  { key: 'district-court', card: 'District & Sessions Court', by: 'Pereanu Sebastian', ...UNSPLASH, page: 'https://unsplash.com/photos/qFH7-yKoxik' },
  { key: 'delhi-high-court', card: 'Delhi High Court', by: 'Sasun Bughdaryan', ...UNSPLASH, page: 'https://unsplash.com/photos/NB1dUts3ROU' },
  { key: 'rajasthan-high-court', card: 'Rajasthan High Court', by: 'MAKM Photography', ...UNSPLASH, page: 'https://unsplash.com/photos/u0irC_UnbOk' },
  { key: 'dsssb-jja', card: 'DSSSB JJA', by: 'Wesley Tingey', ...UNSPLASH, page: 'https://unsplash.com/photos/snNHKZ-mGfE' },
  { key: 'banking-exams', card: 'Banking Exams course', by: 'Mick Haupt', ...UNSPLASH, page: 'https://unsplash.com/photos/jv5gATb12xo' },
  { key: 'complete-typing-course', card: 'Complete Typing Course', by: 'Luis Villafranca', ...UNSPLASH, page: 'https://unsplash.com/photos/A6BZj3PY7L4' },
  { key: 'all-courses-access', card: 'All Courses Access', by: 'Filip Szalbot', ...UNSPLASH, page: 'https://unsplash.com/photos/PxiAc1aElFQ' }
];
