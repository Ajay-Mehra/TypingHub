export interface CandidateSelection {
  id: string;
  name: string;
  post: string;
  exam: string;
  image: string;
  imagePosition: string;
  qualification: string;
  publicationConsent: boolean;
  resultVerifiedOn: string;
}

export const VERIFIED_SELECTIONS: CandidateSelection[] = [
  {
    id: 'neeraj-mehra-csir',
    name: 'Neeraj Mehra',
    post: 'Junior Secretariat Assistant',
    exam: 'CSIR JSA',
    image: '/images/selections/neeraj-mehra-csir.jpg',
    imagePosition: 'center 25%',
    qualification: 'Qualified',
    // Founder confirmed candidate permission and result verification, 31 Oct 2026.
    publicationConsent: true,
    resultVerifiedOn: '2026-10-31'
  },
  {
    id: 'jitendra-csir',
    name: 'Jitendra',
    post: 'Junior Secretariat Assistant',
    exam: 'CSIR JSA',
    image: '/images/selections/jitendra-csir.jpg',
    imagePosition: 'center top',
    qualification: 'Qualified',
    publicationConsent: true,
    resultVerifiedOn: '2026-10-31'
  }
];

const normaliseExam = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function getSelectionsForExam(examName: string): CandidateSelection[] {
  const norm = normaliseExam(examName);
  if (!norm) return [];
  return VERIFIED_SELECTIONS.filter(
    (s) => normaliseExam(s.exam) === norm
  );
}
