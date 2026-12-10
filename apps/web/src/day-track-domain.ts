export type DayTrack={label:string;value:number;total:number};
export function dayTrackPercent(t:DayTrack){return Number.isFinite(t.total)&&t.total>0&&Number.isFinite(t.value)?Math.max(0,Math.min(100,t.value/t.total*100)):0;}
export function dayTrackLabel(t:DayTrack){return t.label+': '+(t.total>0?Math.round(dayTrackPercent(t))+'%':'chưa có học liệu');}
export function dayTracks(first:DayTrack,typing:{covered:number;total:number},last:DayTrack):DayTrack[]{return [first,{label:'Luyện gõ',value:typing.covered,total:typing.total},last];}

/** Visual completion of a day: any available stage can reach 100%. No progress mutation. */
export function dayMaxProgress(tracks:DayTrack[]):number{return Math.max(0,...tracks.map(dayTrackPercent));}
