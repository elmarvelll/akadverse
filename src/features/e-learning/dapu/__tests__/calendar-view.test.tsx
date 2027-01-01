import { it } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import CalendarTimeline from '../components/CalendarTimeline';
it('sorts calendar events chronologically and marks completed-semester events historical independently of their dates',()=>{
 const html=renderToStaticMarkup(<CalendarTimeline initialMonth="2026-09" asOf="2026-09-20T12:00:00Z" events={[
 {id:'later',title:'Later event',start:'2026-10-01T09:00:00Z',end:'2026-10-01T10:00:00Z',historical:true},
 {id:'earlier',title:'Earlier event',start:'2026-09-01T00:00:00Z',end:'2026-09-01T00:00:00Z',allDay:true}
 ]}/>);
 assert.ok(html.indexOf('Earlier event')<html.indexOf('Later event'));assert.match(html,/Historical/);assert.match(html,/Completed/);assert.match(html,/UTC/);
});
it('distinguishes cancellation from an ongoing informational event',()=>{
 const html=renderToStaticMarkup(<CalendarTimeline initialMonth="2026-09" asOf="2026-09-20T12:00:00Z" events={[
 {id:'cancelled',title:'Cancelled event',start:'2026-09-20T00:00:00Z',end:'2026-09-21T00:00:00Z',cancelled:true},
 {id:'live',title:'Ongoing event',start:'2026-09-20T00:00:00Z',end:'2026-09-21T00:00:00Z'}
 ]}/>);
 assert.match(html,/Cancelled/);assert.match(html,/Ongoing/);assert.match(html,/bg-rose-50/);assert.match(html,/bg-emerald-50/);
});
