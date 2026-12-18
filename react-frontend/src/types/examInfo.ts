export interface BasicDetailItem {
  icon: string;
  label: string;
  value: string;
  sub?: string;
}

export interface EligiblePostsData {
  title?: string;
  posts: string[];
  footerNote?: string;
}

export interface TableRowData {
  category: string;
  requirement: string;
  statusBadge: {
    text: string;
    type: 'green' | 'yellow' | 'red' | 'blue';
  };
}

export interface QualifyingStandardsData {
  title?: string;
  tableHeaders?: string[];
  tableRows?: TableRowData[];
  tableFooter?: string;
  notes?: { text: string; isWarning?: boolean }[];
}

export interface ListCardData {
  title: string;
  items: {
    badge?: string;
    badgeType?: 'ok' | 'warn' | 'info';
    text: string;
    highlight?: string;
  }[];
}

export interface DualColSectionData {
  title?: string;
  card1: ListCardData;
  card2: ListCardData;
}

export interface ThreeColSectionData {
  title?: string;
  card1: ListCardData;
  card2: ListCardData;
  card3: ListCardData;
}

export interface NumberedTipItem {
  num: number | string;
  title?: string;
  text: string;
}

export interface NumberedTipsSectionData {
  title?: string;
  tips: NumberedTipItem[];
}

export interface DualNumberedTipsSectionData {
  title?: string;
  col1Title?: string;
  col1Tips: NumberedTipItem[];
  col2Title?: string;
  col2Tips: NumberedTipItem[];
}

export interface FaqItem {
  tag?: string;
  q: string;
  a: string;
}

export interface RelatedTestChip {
  title: string;
  sub: string;
  path: string;
}

export interface DisclaimerData {
  text: string;
  officialUrl?: string;
  officialLabel?: string;
}

export interface TextCardData {
  title: string;
  paragraphs: string[];
}

export interface DualTextSectionData {
  title?: string;
  card1: TextCardData;
  card2: TextCardData;
}

export interface ExamInfoData {
  examName: string;
  overviewTitle?: string;
  overview: string[];
  
  basicDetailsTitle?: string;
  basicDetailsIconColor?: string;
  basicDetails: BasicDetailItem[];

  eligiblePosts?: EligiblePostsData;
  qualifyingStandards?: QualifyingStandardsData;
  
  testPattern?: DualColSectionData;
  guidelines?: DualColSectionData;
  preparationTips?: DualNumberedTipsSectionData | NumberedTipsSectionData;
  testDayInstructions?: DualColSectionData;
  pwdAccommodations?: DualColSectionData;
  commonMistakes?: ThreeColSectionData;
  proTips?: NumberedTipsSectionData;
  errorEvaluationRules?: DualColSectionData;
  /** Generic sections that repeat word-for-word across exam pages. They are
      replaced by one short pointer so each page leads with its own facts. */
  sharedSectionsHidden?: Array<'guidelines' | 'testDayInstructions' | 'pwdAccommodations' | 'commonMistakes'>;
  
  whatDiffers?: string[];
  uniqueFaqs?: FaqItem[];
  faqs?: FaqItem[];
  relatedTests?: RelatedTestChip[];
  disclaimer?: DisclaimerData;
}
