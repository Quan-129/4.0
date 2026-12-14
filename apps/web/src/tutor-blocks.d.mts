export type TutorFormat='auto'|'tree'|'table'|'steps'|'chart'|'formula'|'simple';
export type TutorBlock=
 |{type:'tree';title:string;root:string;branches:{label:string;leaves:string[]}[]}
 |{type:'table';title:string;headers:string[];rows:string[][]}
 |{type:'steps';title:string;items:{label:string;detail:string}[]}
 |{type:'chart';title:string;kind:'bar'|'line';unit:string;points:{label:string;value:number}[];note:string}
 |{type:'formula';title:string;expression:string;symbols:{label:string;detail:string}[];note:string}
 |{type:'mistakes'|'remember';title:string;items:string[]};
export type TutorVisual={summary:string;blocks:TutorBlock[]};
export const tutorFormats:TutorFormat[];
export function normalizeTutorFormat(value:unknown):TutorFormat;
export function normalizeTutorVisual(value:unknown):TutorVisual|null;
export function tutorVisualText(value:TutorVisual|null):string;
export function parseTutorAnswer(value:unknown):{answer:string;visual?:TutorVisual}|null;
