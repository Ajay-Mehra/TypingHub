export interface NormalPracticeProfile {slug:string;title:string;languages:('english'|'hindi')[];minutes:number;category:string;minimumPerLevel:number;defaultLanguage?:'hindi';hindiLayout?:'krutidev'|'inscript'|'remington';fixedDuration?:boolean;numeric?:boolean;paragraphLibrary?:boolean;exactCharacters?:number;minWpm?:number}
export const normalPracticeProfiles:NormalPracticeProfile[];
export const normalPracticeBySlug:Record<string,NormalPracticeProfile>;
export const normalPracticeByCategory:Record<string,NormalPracticeProfile>;
export function practiceLength(profile:NormalPracticeProfile,language:'english'|'hindi'):{min:number;max:number};
