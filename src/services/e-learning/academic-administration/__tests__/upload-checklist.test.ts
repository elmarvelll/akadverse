import {it} from 'node:test';
import assert from 'node:assert/strict';
import {sessionUploadChecklist} from '../upload-checklist';
import type {AcademicScope} from '../../tenancy/context';
it('returns two informational incomplete checks without database reads when no session is selected',async()=>{
 const scope={db:{}} as Pick<AcademicScope,'db'>;
 const checks=await sessionUploadChecklist(scope);assert.equal(checks.length,2);assert.ok(checks.every(check=>check.informational&&!check.complete));
});
