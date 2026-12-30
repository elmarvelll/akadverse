'use client';
import { useState, useTransition, type ReactNode } from 'react';
import { academicOperationAction } from './actions';
import ConfirmationModal from '../components/ConfirmationModal';
import { primary, field } from '../components/PageParts';
import { useDapuAccess } from '@/features/e-learning/shared/components/DapuAccess';
import { MotionSpinner } from '../components/MotionPrimitives';
export default function OperationForm({children,operation,sessionId,semesterId='',id='',updatedAt='',label='Save',destructive=false,disabled=false,requireReason=true,confirmationTitle=label,confirmLabel=label}:{children?:ReactNode;operation:string;sessionId:string;semesterId?:string;id?:string;updatedAt?:string;label?:string;destructive?:boolean;disabled?:boolean;requireReason?:boolean;confirmationTitle?:string;confirmLabel?:string}){
 const can=useDapuAccess();
 const [pending,start]=useTransition();const [data,setData]=useState<FormData|null>(null);const [error,setError]=useState('');const [message,setMessage]=useState('');
 return <form className="space-y-4" onSubmit={e=>{e.preventDefault();if(!can('EDIT_OPERATIONS'))return;setMessage('');setError('');setData(new FormData(e.currentTarget));}}>
  <input type="hidden" name="operation" value={operation}/><input type="hidden" name="sessionId" value={sessionId}/>{semesterId&&<input type="hidden" name="semesterId" value={semesterId}/>}<input type="hidden" name="id" value={id}/><input type="hidden" name="updatedAt" value={updatedAt}/>
  {children}{requireReason&&<label className="block text-sm font-medium">Reason for this change<textarea className={`${field} mt-1`} name="reason" required maxLength={2000}/></label>}
  <button className={primary} disabled={pending||disabled||!can('EDIT_OPERATIONS')} type="submit">{pending&&<MotionSpinner/>}{label}</button>{message&&<p role="status" className="text-sm text-emerald-700">{message}</p>}
  <ConfirmationModal open={!!data} title={confirmationTitle} description="Review this change and its academic period before confirming. Changes are recorded in history." confirmLabel={confirmLabel} destructive={destructive} pending={pending} error={error} onClose={()=>{if(!pending){setData(null);setError('');}}} onConfirm={()=>{if(!data)return;start(async()=>{try { const result=await academicOperationAction(data);if(result.error)setError(result.error);else{setData(null);setMessage(result.message||'Saved.');} } catch { setError('The request could not finish. Check your connection and try again.'); }});}}/>
 </form>;
}
