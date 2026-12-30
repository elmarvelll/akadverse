import { NextResponse, type NextRequest } from 'next/server';
import { requireCronSecret } from '@/lib/cron-auth';
import { sweepAcademicTimelineNotifications } from '@/services/e-learning/academic-operations/notifications';
export const maxDuration=300;
export async function GET(request:NextRequest){const denied=requireCronSecret(request);if(denied)return denied;return NextResponse.json(await sweepAcademicTimelineNotifications(),{headers:{'Cache-Control':'no-store'}});}
