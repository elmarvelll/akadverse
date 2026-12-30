'use server';
import { redirect } from 'next/navigation';
import { requireAcademicContext } from '@/services/e-learning/tenancy/context';
/** Retained for legacy bookmarked forms. All timeline changes now use the audited editor. */
export async function saveTimeFrameAction(_formData:FormData){void _formData;
 await requireAcademicContext(['dapu']);
 redirect('/dapu/e-learning/calendar-timelines?tab=1');
}
