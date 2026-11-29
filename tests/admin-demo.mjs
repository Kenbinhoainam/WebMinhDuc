import assert from 'node:assert/strict';
import {sampleRecords,normalizePhone,duplicates,toCsv} from '../src/admin-demo-data.ts';
import {validDemoPhone} from '../src/sharedformvalidation.ts';

assert.equal(normalizePhone('000 000-0105'),'0000000105');
assert.deepEqual(duplicates(sampleRecords,sampleRecords[4]),[]);
const f03=sampleRecords.find(record => record.id === 'MD-003');
assert.ok(f03, 'MD-003 remains available for the legacy AC11 fixture');
const same={...f03,id:'MD-extra',phone:'000 000 0103'}, otherJob={...same,id:'MD-other',linkId:'MD999'}, otherType={...same,id:'MD-other-type',type:'F04'};
assert.deepEqual(duplicates([...sampleRecords,same,otherJob,otherType],f03).map(r=>r.id),['MD-extra']);
assert.deepEqual(duplicates(sampleRecords,sampleRecords[0]),[]);

// The legacy seed exercises duplicate detection. Public submissions must also
// satisfy the phone validator, so use a separate pair for that flow.
assert.equal(validDemoPhone(same.phone), false);
const firstPublic = {...f03, id: 'DEMO-0001', phone: '0900 000 103'};
const secondPublic = {...firstPublic, id: 'DEMO-0002', phone: '0900.000.103'};
assert.ok(validDemoPhone(firstPublic.phone));
assert.ok(validDemoPhone(secondPublic.phone));
assert.deepEqual(duplicates([...sampleRecords, firstPublic, secondPublic], secondPublic).map(record => record.id), [firstPublic.id]);
const csv=toCsv([sampleRecords[0],{...sampleRecords[1],result:'Test, "quoted"'}]);
assert.match(csv,/"Test, ""quoted"""/);
assert.match(csv,/MD-001/);
assert.doesNotMatch(csv,/MD-003/);
console.log('Admin sample duplicate detection and filtered CSV checks passed');
