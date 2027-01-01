'use server';
import { redirect } from 'next/navigation';
import { requireAcademicContext } from '@/services/e-learning/tenancy/context';
/** Legacy forms cannot bypass the central conflict checks and change history. */
export async function createTimetableEntryAction(_formData:FormData){void _formData;await requireAcademicContext(['dapu']);redirect('/dapu/e-learning/timetables');}
export async function approveTimetableEntryAction(_formData:FormData){void _formData;await requireAcademicContext(['dapu']);redirect('/dapu/e-learning/timetables');}
