# Environment variable consumers

Static process.env.NAME references only; dynamic key lookup is not exhaustive. No values recorded.

| Name | Consumers |
|---|---|
| `ADMIN_EMAIL` | `src/services/marketplace/admin/block-business.ts`; `src/services/marketplace/notifications/email.service.ts` |
| `AI_INGEST_ENABLED` | `src/services/e-learning/ai-ingest/worker.ts` |
| `AI_INGEST_PIPELINE_ENABLED` | `src/services/e-learning/ai-ingest/ingest-material.ts`; `src/services/e-learning/ai-ingest/worker.ts` |
| `AI_SERVICE_API_KEY` | `src/services/e-learning/ai-ingest/client.ts`; `src/services/e-learning/revision-questions/providers.ts`; `src/services/e-learning/revision-questions/readiness.ts` |
| `AI_SERVICE_CALLBACK_SECRET` | `src/app/api/webhooks/ai-ingest/route.ts` |
| `AI_SERVICE_URL` | `src/services/e-learning/ai-ingest/client.ts`; `src/services/e-learning/revision-questions/providers.ts`; `src/services/e-learning/revision-questions/readiness.ts` |
| `AI_V2_ENABLED` | `src/app/api/e-learning/revision/route.ts`; `src/services/e-learning/ai-ingest/ingest-material.ts`; `src/services/e-learning/ai-ingest/worker.ts`; `src/services/e-learning/revision-questions/eligibility.ts`; `src/services/e-learning/revision-questions/handler.ts`; `src/services/e-learning/revision-questions/readiness.ts`; `src/services/e-learning/revision-questions/students.ts`; `src/services/e-learning/revision-questions/worker.ts`; `src/services/e-learning/revision-questions/workspace.ts` |
| `AI_WEBHOOK_SECRET` | `src/app/api/e-learning/admin/revision-generation/route.ts`; `src/services/e-learning/revision-questions/readiness.ts`; `src/services/e-learning/revision-questions/security.ts` |
| `APP_BASE_URL` | `src/services/e-learning/ai-ingest/client.ts`; `src/services/marketplace/notifications/email.service.ts` |
| `ASSEMBLYAI_API_KEY` | `src/services/speech/assemblyai.ts` |
| `AZURE_AD_CLIENT_ID` | `src/auth.ts`; `src/lib/dev-login-policy.ts` |
| `AZURE_AD_CLIENT_SECRET` | `src/auth.ts`; `src/lib/dev-login-policy.ts` |
| `AZURE_AD_TENANT_ID` | `src/auth.ts`; `src/lib/dev-login-policy.ts` |
| `CLOUDINARY_API_KEY` | `src/lib/storage/cloudinary.client.ts` |
| `CLOUDINARY_API_SECRET` | `src/lib/storage/cloudinary.client.ts` |
| `CLOUDINARY_CLOUD_NAME` | `src/lib/storage/cloudinary.client.ts` |
| `CONCEPT_EXPLAINER_API_URL` | `src/services/e-learning/ai-ingest/client.ts`; `src/services/e-learning/revision-questions/providers.ts`; `src/services/e-learning/revision-questions/readiness.ts` |
| `CRON_SECRET` | `src/lib/cron-auth.ts` |
| `DATABASE_URL` | `src/lib/database/prisma.ts`; `src/lib/dev-login-policy.ts`; `src/services/productivity-layer/diagnostics.ts` |
| `DB_TIMING_DEBUG` | `src/app/api/marketplace/notifications/stream/route.ts`; `src/lib/database/prisma.ts` |
| `DELIVERY_CODE_SECRET` | `src/lib/delivery-code.ts` |
| `DIRECT_URL` | `src/lib/dev-login-policy.ts` |
| `ELEARNING_DATABASE_URL` | `src/lib/database/elearning.ts` |
| `ENABLE_DEV_LOGIN` | `src/lib/dev-login-policy.ts` |
| `GEMINI_API_KEY` | `src/services/e-learning/revision-questions/providers.ts`; `src/services/e-learning/revision-questions/readiness.ts` |
| `GOOGLE_CLIENT_ID` | `src/auth.ts`; `src/lib/dev-login-policy.ts` |
| `GOOGLE_CLIENT_SECRET` | `src/auth.ts`; `src/lib/dev-login-policy.ts` |
| `LEARNING_DAILY_NEW_QUESTION_LIMIT` | `src/services/e-learning/learning-ai/revision.ts` |
| `LOCAL_STORAGE_DIR` | `src/lib/storage/local-storage.ts` |
| `MARKETPLACE_EMAIL_FROM` | `src/services/marketplace/notifications/email.service.ts` |
| `MARKETPLACE_VENDOR_BRIEFING_ENABLED` | `src/app/api/cron/vendor-slot-briefing/route.ts` |
| `NEXTAUTH_SECRET` | `src/auth.ts`; `src/lib/delivery-code.ts`; `src/lib/dev-login-policy.ts`; `src/lib/storage/local-storage.ts`; `src/proxy.ts`; `src/services/auth/signup-otp/otp.ts`; `src/services/auth/student-signup/google-signup-token.ts`; `src/services/e-learning/stuwart/attachment-context.ts` |
| `NEXTAUTH_URL` | `src/services/e-learning/ai-ingest/client.ts`; `src/services/marketplace/notifications/email.service.ts` |
| `NEXT_PUBLIC_PAYSTACK_KEY` | `src/features/marketplace/business/[id]/orders/views/PageView.tsx`; `src/features/marketplace/customer/checkout/components/paystackCheckout.ts`; `src/lib/payments/paystack.client.ts` |
| `NEXT_PUBLIC_PAYSTACK_LIVE_KEY` | `src/lib/payments/paystack.client.ts` |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | `src/features/marketplace/shared/components/MarketplaceFooter.tsx` |
| `NODE_ENV` | `src/features/auth/shared/hooks/use-sign-in-providers.ts`; `src/features/productivity-layer/save-timing.ts`; `src/lib/database/elearning.ts`; `src/lib/database/prisma.ts`; `src/lib/dev-login-policy.ts`; `src/services/auth/password-reset/send-reset-email.ts`; `src/services/auth/signup-otp/send-otp-email.ts`; `src/services/auth/staff-signup/staff-role.ts`; `src/services/productivity-layer/diagnostics.ts`; `src/services/productivity-layer/views.ts` |
| `PAYSTACK_MODE` | `src/lib/payments/paystack.client.ts` |
| `PAYSTACK_SECRET_KEY` | `src/lib/payments/paystack.client.ts` |
| `PAYSTACK_TEST_SECRET_KEY` | `src/lib/payments/paystack.client.ts` |
| `PRODUCTIVITY_AI_JWT_KEY_ID` | `src/services/productivity-layer/assistant/security.ts` |
| `PRODUCTIVITY_AI_SERVICE_TOKEN` | `src/services/productivity-layer/assistant/security.ts` |
| `PRODUCTIVITY_AI_SERVICE_URL` | `src/services/productivity-layer/assistant/security.ts` |
| `RESEND_API_KEY` | `src/services/auth/password-reset/send-reset-email.ts`; `src/services/auth/signup-otp/send-otp-email.ts`; `src/services/marketplace/notifications/email.service.ts` |
| `REVISIONS_UI_ENABLED` | `src/app/api/e-learning/revision/route.ts`; `src/services/e-learning/revision-questions/eligibility.ts` |
| `REVISION_GENERATION_ENABLED` | `src/services/e-learning/revision-questions/readiness.ts`; `src/services/e-learning/revision-questions/worker.ts` |
| `REVISION_NEW_QUESTION_LIMIT` | `src/services/e-learning/revision-questions/workspace.ts` |
| `REVISION_PIPELINE_ENABLED` | `src/services/e-learning/revision-questions/handler.ts`; `src/services/e-learning/revision-questions/readiness.ts`; `src/services/e-learning/revision-questions/worker.ts` |
| `REVISION_QUESTIONS_ENABLED` | `src/app/api/e-learning/revision/route.ts`; `src/services/e-learning/revision-questions/handler.ts`; `src/services/e-learning/revision-questions/readiness.ts` |
| `REVISION_WORKSPACE_ENABLED` | `src/services/e-learning/revision-questions/eligibility.ts` |
| `STORAGE_DRIVER` | `src/lib/storage/local-storage.ts` |
| `SUPABASE_COURSE_MATERIALS_BUCKET` | `src/services/e-learning/shared/course-materials/offering-access.ts` |
| `SUPABASE_SERVICE_ROLE_KEY` | `src/lib/storage/supabase-storage.ts` |
| `SUPABASE_URL` | `src/lib/storage/supabase-storage.ts` |
| `SUPPORT_CONTACT` | `src/services/marketplace/admin/block-business.ts` |
| `VERCEL` | `src/lib/storage/local-storage.ts` |
