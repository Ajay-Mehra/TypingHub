export interface CertificateCriteria {version?:number;minWpm?:number;minAccuracy?:number;minWords?:number;stageSeconds?:number}
export function formatRelation(value?:string,relationType?:string):string;
export function formatIssueDate(value:string|Date):string;
export function verificationUrl(code:string,name:string):string;
export function criteriaLabel(criteria?:CertificateCriteria):string;
