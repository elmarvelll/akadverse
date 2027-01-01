import { it } from 'node:test';
import assert from 'node:assert/strict';
import { readOperationSettings } from '../operation-settings';
import type { AcademicScope } from '../../tenancy/context';
const scope=(rows:unknown[])=>({institutionId:'school',db:{$queryRaw:async()=>rows}} as unknown as AcademicScope);
it('keeps the Configuration Panel available when the operation time-zone column has not been migrated',async()=>{
 for(const rows of [[],[{timeZone:null}]]){const result=await readOperationSettings(scope(rows));assert.equal(result.available,false);if(!result.available)assert.match(result.message,/database update/);}
});
it('returns actual stored operation settings when available',async()=>{const result=await readOperationSettings(scope([{timeZone:'Africa/Lagos'}])) ;assert.deepEqual(result,{available:true,values:{timeZone:'Africa/Lagos'}});});
