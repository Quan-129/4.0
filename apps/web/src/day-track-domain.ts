export type DayTrack={label:string;value:number;total:number};
export function dayTrackPercent(t:DayTrack){return Number.isFinite(t.total)&&t.total>0&&Number.isFinite(t.value)?Math.max(0,Math.min(100,t.value/t.total*100)):0;}
export function dayTrackLabel(t:DayTrack){return t.label+': '+(t.total>0?Math.round(dayTrackPercent(t))+'%':'chưa có học liệu');}
export function dayTracks(first:DayTrack,typing:{covered:number;total:number},last:DayTrack):DayTrack[]{return [first,{label:'Luyện gõ',value:typing.covered,total:typing.total},last];}

/** Visual completion of a day: any available stage can reach 100%. No progress mutation. */
export function dayMaxProgress(tracks:DayTrack[]):number{return Math.max(0,...tracks.map(dayTrackPercent));}

/** Each day carries equal weight, using the same maximum stage fill as the day picker. Missing/unstarted days contribute zero. */
export function courseDayProgress(days:DayTrack[][]):number{if(!days.length)return 0;const values=days.map(dayMaxProgress);if(values.every(v=>v===100))return 100;return Math.min(99.999999,values.reduce((sum,v)=>sum+v,0)/days.length);}
