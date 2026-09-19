export type RelatedGuide = {
  title: string;
  sub: string;
  path: string;
};

export function relatedGuidesForExamName(examName: string): RelatedGuide[];
export function relatedGuidesForRoute(route: string): RelatedGuide[];
export const DEFAULT_RELATED_GUIDES: RelatedGuide[];
export const HUB_RELATED_GUIDES: RelatedGuide[];
export const HOME_FEATURED_GUIDES: RelatedGuide[];
