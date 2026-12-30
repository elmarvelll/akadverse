// Shared with the browser. The private course-material bucket already permits PDF and DOCX, up to 8 MB.
export const CALENDAR_MAX_BYTES = 8 * 1024 * 1024;
export const CALENDAR_DOCUMENT_MIME = {
 pdf: 'application/pdf',
 docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
} as const;
export function calendarDocumentExtension(name: string): keyof typeof CALENDAR_DOCUMENT_MIME | null {
 const extension = name.split('.').pop()?.toLowerCase();
 return extension === 'pdf' || extension === 'docx' ? extension : null;
}
