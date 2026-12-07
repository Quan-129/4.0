import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeAnswer,matchingPrefix,answerMatches,remainingMs,isTimely,THINK_MS} from '../apps/web/src/target-game-domain.ts';
test('Vietnamese answers accept accentless no-space typing',()=>{
 assert.equal(normalizeAnswer('Chủ nghĩa Mác Lênin'),'chunghiamaclenin');
 assert.ok(answerMatches('chunghiamaclenin','Chủ nghĩa Mác Lênin'));
 assert.ok(answerMatches('dung','Đúng'));
 assert.equal(matchingPrefix('chunghix','Chủ nghĩa Mác Lênin'),7);
 assert.equal(answerMatches('chunghia','Chủ nghĩa Mác Lênin'),false);
});
test('operators remain meaningful and empty answers never pass',()=>{
 assert.equal(answerMatches('x+1','x-1'),false);
 assert.equal(answerMatches('',''),false);
});
test('strict 3 second deadline',()=>{
 assert.equal(THINK_MS,3000);assert.equal(remainingMs(4000,1000),3000);
 assert.equal(remainingMs(4000,3999),1);assert.equal(remainingMs(4000,4001),0);
 assert.ok(isTimely(4000,3999));assert.equal(isTimely(4000,4000),false);
});
