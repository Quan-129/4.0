import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pilotMatch} from '../apps/web/src/n2-pilot-domain.ts';

import {n2LiveTelex} from '../apps/web/src/n2-live-telex.ts';
test('live Telex displays only explicitly typed accents, all three subjects use the same composer',()=>{
 const cases=[['quan ao','quan ao','quần áo'],['quaanf aos','quần áo','quần áo'],['sinh hoatj hangwf ngafy','sinh hoạt hằng ngày','sinh hoạt hằng ngày'],['sinh hoat hang ngay','sinh hoat hang ngay','sinh hoạt hằng ngày'],['kieens thuwcs','kiến thức','kiến thức'],['dduwowngf','đường','đường'],['hoatx','hoãt','hoạt'],['software USB','software USB','software USB'],['quần áo','quần áo','quần áo']];
 for(const [raw,display,target] of cases){assert.equal(n2LiveTelex(raw,'vi',[target]),display,raw);let v='';for(const c of raw)v=n2LiveTelex(v+c,'vi',[target]);assert.equal(v,display,'incremental '+raw);}
 assert.equal(n2LiveTelex('joushiki shuwa kyou','jp',['joushiki shuwa kyou']),'joushiki shuwa kyou');
 assert.ok(pilotMatch(n2LiveTelex('sinh hoatj hangwf ngafy','vi',['sinh hoạt hằng ngày']),'sinh hoạt hằng ngày','vi').done);
 assert.ok(!pilotMatch(n2LiveTelex('hoatx','vi',['hoạt']),'hoạt','vi').done);
});
