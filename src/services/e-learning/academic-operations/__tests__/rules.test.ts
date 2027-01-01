import { it } from 'node:test';
import assert from 'node:assert/strict';
import { eventInput, instant, timelineStatus, timelineTransition, optionalTimelineName, timelineActivityLabel } from '../rules';
const row={state:'SCHEDULED',startDate:new Date('2026-09-01T00:00:00Z'),endDate:new Date('2026-10-01T00:00:00Z')};
it('derives opening and closing at exact UTC boundaries without a scheduler',()=>{assert.equal(timelineStatus(row,true,new Date('2026-08-31Z')),'SCHEDULED');assert.equal(timelineStatus(row,true,row.startDate),'OPEN');assert.equal(timelineStatus(row,true,row.endDate),'CLOSED');});
it('an inactive period never opens a date-matching timeline',()=>assert.equal(timelineStatus(row,false,row.startDate),'CLOSED'));
it('retains explicit administrative states',()=>{for(const state of ['DRAFT','CANCELLED','SUSPENDED','CLOSED'])assert.equal(timelineStatus({...row,state},true,row.startDate),state);});
it('requires an administrative reason and a strictly later future extension',()=>{assert.throws(()=>timelineTransition(row,'extend',new Date('2026-11-01Z'),''));assert.throws(()=>timelineTransition(row,'extend',row.endDate,'Reason'));const result=timelineTransition(row,'extend',new Date('2027-01-01Z'),'Approved extension',row.startDate);assert.deepEqual(result,{endDate:new Date('2027-01-01Z')});assert.equal('state' in result,false);});
it('requires expired timelines to be extended before reopening',()=>{assert.throws(()=>timelineTransition(row,'reopen',null,'Reason',row.endDate));assert.deepEqual(timelineTransition({...row,state:'SUSPENDED'},'reopen',null,'Reason',row.startDate),{state:'SCHEDULED'});});
it('does not allow cancelled timelines to be reopened',()=>assert.throws(()=>timelineTransition({...row,state:'CANCELLED'},'reopen',null,'Reason',row.startDate)));
it('requires explicit timezones and rejects impossible calendar dates',()=>{assert.throws(()=>instant('2026-09-01T12:00'));assert.throws(()=>instant('2026-02-31T12:00:00Z'));assert.equal(instant('2026-09-01T13:00:00+01:00').toISOString(),'2026-09-01T12:00:00.000Z');});
it('validates event scope and permits session-wide events spanning semesters',()=>{const event={id:'one',title:'Break',description:'',category:'Academic break',start:'2026-12-18T00:00:00Z',end:'2027-01-03T00:00:00Z',semesterId:null,allDay:true,cancelled:false};assert.equal(eventInput(event,[]).semesterId,null);assert.throws(()=>eventInput({...event,semesterId:'foreign'},['alpha']));assert.throws(()=>eventInput({...event,end:'2026-01-01T00:00:00Z'},[]));});
it('extending an expired deadline preserves closure until an explicit reopening',()=>{
 const extended=timelineTransition(row,'extend',new Date('2027-01-01Z'),'Approved deadline',new Date('2026-12-01Z'));
 assert.equal(extended.state,'CLOSED');assert.equal(timelineStatus({...row,...extended},true,new Date('2026-12-01Z')),'CLOSED');
});

it('uses the activity label independently of an optional timeline name',()=>{
 assert.equal(optionalTimelineName(), '');assert.equal(optionalTimelineName('   '), '');assert.equal(optionalTimelineName('  Extra window  '), 'Extra window');
 assert.throws(()=>optionalTimelineName('x'.repeat(201)));assert.equal(timelineActivityLabel('COURSE_REGISTRATION'),'Course registration');assert.equal(timelineActivityLabel('RESULT_UPLOAD'),'Result submission');
});
