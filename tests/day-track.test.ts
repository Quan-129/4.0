import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dayTracks,dayTrackPercent,dayTrackLabel,dayMaxProgress} from '../apps/web/src/day-track-domain.ts';
test('day tracks use independent actual ratios, clamp and distinguish absent materials',()=>{const tracks=dayTracks({label:'Mô phỏng',value:2,total:4},{covered:9,total:10},{label:'Trắc nghiệm',value:30,total:30});assert.deepEqual(tracks.map(dayTrackPercent),[50,90,100]);assert.equal(dayTrackPercent({label:'x',value:3,total:0}),0);assert.equal(dayTrackPercent({label:'x',value:13,total:10}),100);assert.equal(dayTrackPercent({label:'x',value:-1,total:10}),0);assert.equal(dayTrackLabel({label:'Mô phỏng',value:0,total:0}),'Mô phỏng: chưa có học liệu');});

test('green fill uses highest stage, full check only at 100 percent',()=>{const t=(value:number,total=10)=>({label:'stage',value,total});assert.equal(dayMaxProgress([t(6),t(9),t(4)]),90);assert.equal(dayMaxProgress([t(0),t(10),t(1)]),100);assert.equal(dayMaxProgress([t(0),t(2,0),t(0)]),0);assert.equal(dayMaxProgress([]),0);assert.equal(dayMaxProgress([t(999,1000),t(0),t(0)]),99.9);});
