> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../../README.md) and dated audit evidence for current paths and verification.

# E Learning infrastructure function reference

[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)

Generated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.

## public/audio/pcm-processor.js

[Open source](../../../../public/audio/pcm-processor.js) · 27 lines · server or shared module

### constructor

Source lines 3–10. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L4: `super()`
- L6: `Math.min(.45,.45*this.target/sampleRate)`
- L7: `Math.sin(2*Math.PI*cutoff*x)`
- L7: `Math.cos(2*Math.PI*i/31)`

### anonymous@9:23

Source lines 9–9; nested in `constructor`. Synchronous function; may return a Promise.

Inputs: `event`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L9: `event.data?.type==='flush'` → `{if(this.used){while(this.used<320){this.view.setInt16(this.used++*2,0,true);}this.emit();}this.port.postMessage({type:'flushed'});}`
- L9: `this.used` → `{while(this.used<320){this.view.setInt16(this.used++*2,0,true);}this.emit();}`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `this.view.setInt16(this.used++*2,0,true)`
- L9: `this.emit()`
- L9: `this.port.postMessage({type:'flushed'})`

### emit

Source lines 11–11. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `this.output.slice(0,this.used*2)`
- L11: `this.port.postMessage({type:'audio',buffer,rms:Math.sqrt(this.energy/Math.max(1,this.used))},[buffer])`
- L11: `Math.sqrt(this.energy/Math.max(1,this.used))`
- L11: `Math.max(1,this.used)`

### sample

Source lines 12–12. Synchronous function; may return a Promise.

Inputs: `value`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L12: `++this.used===1600` → `this.emit();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `Math.max(-1,Math.min(1,value))`
- L12: `Math.min(1,value)`
- L12: `this.view.setInt16(this.used*2,Math.round(v<0?v*32768:v*32767),true)`
- L12: `Math.round(v<0?v*32768:v*32767)`
- L12: `this.emit()`

### process

Source lines 13–24. Synchronous function; may return a Promise.

Inputs: `inputs`, `outputs`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L16: `!channels?.length` → `return true;`
- L19: `this.filterEnabled` → `{this.ring[this.ringIndex]=x;x=0;for(let tap=0;tap<32;tap++)x+=this.ring[(this.ringIndex-tap+32)%32]*this.filter[tap];this.ringIndex=(this.ringIndex+1)%32;}`
- L20: `this.position>0` → `while(this.next<=this.position){const alpha=this.next-(this.position-1);this.sample(this.previous+(x-this.previous)*alpha);this.next+=this.ratio;}`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `channel.fill(0)`
- L20: `this.sample(this.previous+(x-this.previous)*alpha)`

Returns:

- L16: `true`
- L23: `true`

## src/services/auth/signup-otp/claim-signup-otp.ts

[Open source](../../../../../src/services/auth/signup-otp/claim-signup-otp.ts) · 34 lines · server or shared module

Dependencies: `node:crypto`, `@/lib/database/prisma`, `@/lib/service-error`, `./config`, `./otp`.

### claimSignupOtp

Source lines 13–33. Async function.

Inputs: `pendingId: string`, `code: string`.

Direct database API call sites: **3** (`prisma.pendingSignup.findUnique`, `prisma.pendingSignup.update`, `prisma.pendingSignup.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L15: `!pending` → `throw notFound("That sign-up has expired. Please start again.");`
- L15: throws `notFound("That sign-up has expired. Please start again.")`
- L16: `pending.otpAttempts >= SIGNUP_OTP_MAX_ATTEMPTS` → `throw tooManyRequests("Too many wrong codes. Request a new code to continue.");`
- L16: throws `tooManyRequests("Too many wrong codes. Request a new code to continue.")`
- L17: `pending.otpExpiresAt.getTime() < Date.now()` → `throw badRequest("That code has expired. Request a new one.");`
- L17: throws `badRequest("That code has expired. Request a new one.")`
- L19: `!/^\d{6}$/.test(clean)` → `throw badRequest("Enter the 6-digit code.");`
- L19: throws `badRequest("Enter the 6-digit code.")`
- L21: `!otpMatches(clean, pending.email, pending.otpHash)` → `{ const { otpAttempts } = await prisma.pendingSignup.update({ where: { id: pending.id }, data: { otpAttempts: { increment: 1 } } }); const left = SIGNUP_OTP_MAX_ATTEMPTS - otpAttempts; throw badRequest(left > 0 ? `That code isn't right. ${left} ${left === 1 ? "try" : "tries"} left.` : "Too many wrong codes. Request a new code to continue."); }`
- L24: throws `badRequest(left > 0 ? `That code isn't right. ${left} ${left === 1 ? "try" : "tries"} left.` : "Too many wrong codes. Request a new code to continue.")`
- L30: `claimed.count !== 1` → `throw conflict("That code was just used. If you're not signed in yet, please sign in.");`
- L30: throws `conflict("That code was just used. If you're not signed in yet, please sign in.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `prisma.pendingSignup.findUnique({ where: { id: String(pendingId) } })`
- L14: `String(pendingId)`
- L15: `notFound("That sign-up has expired. Please start again.")`
- L16: `tooManyRequests("Too many wrong codes. Request a new code to continue.")`
- L17: `pending.otpExpiresAt.getTime()`
- L17: `Date.now()`
- L17: `badRequest("That code has expired. Request a new one.")`
- L18: `String(code ?? "").replace(/\s+/g, "")`
- L18: `String(code ?? "")`
- L19: `/^\d{6}$/.test(clean)`
- L19: `badRequest("Enter the 6-digit code.")`
- L21: `otpMatches(clean, pending.email, pending.otpHash)`
- L22: `prisma.pendingSignup.update({ where: { id: pending.id }, data: { otpAttempts: { increment: 1 } } })`
- L24: `badRequest(left > 0 ? `That code isn't right. ${left} ${left === 1 ? "try" : "tries"} left.` : "Too many wrong codes. Request a new code to continue.")`
- L28: `randomUUID()`
- L29: `prisma.pendingSignup.updateMany({ where: { id: pending.id, otpHash: pending.otpHash }, data: { otpHash: usedMarker } })`
- L30: `conflict("That code was just used. If you're not signed in yet, please sign in.")`

Returns:

- L32: `{ pending, release }`

### release

Source lines 31–31; nested in `claimSignupOtp`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **1** (`prisma.pendingSignup.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `prisma.pendingSignup.updateMany({ where: { id: pending.id, otpHash: usedMarker }, data: { otpHash: pending.otpHash } })`

Returns:

- L31: `prisma.pendingSignup.updateMany({ where: { id: pending.id, otpHash: usedMarker }, data: { otpHash: pending.otpHash } })`

## src/services/auth/signup-otp/config.ts

[Open source](../../../../../src/services/auth/signup-otp/config.ts) · 20 lines · server or shared module

No function bodies declared in this module. Inspect its constants, types, styles or exports in source.

## src/services/auth/signup-otp/issue-signup-otp.ts

[Open source](../../../../../src/services/auth/signup-otp/issue-signup-otp.ts) · 60 lines · server or shared module

Dependencies: `@prisma/client`, `@/lib/database/prisma`, `@/lib/service-error`, `./config`, `./otp`, `./send-otp-email`.

### issueSignupOtp

Source lines 26–59. Async function.

Inputs: `email: string`, `details: PendingDetails`, `send: OtpSender = sendSignupOtpEmail`.

Direct database API call sites: **4** (`prisma.pendingSignup.deleteMany`, `prisma.pendingSignup.findUnique`, `prisma.pendingSignup.count`, `prisma.pendingSignup.upsert`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L30: `!pending` → `{ // A brand-new sign-up (not a resend for one already in progress): apply the site-wide circuit breaker. const recent = await prisma.pendingSignup.count({ where: { createdAt: { gte: new Date(Date.now() - NEW_SIGNUP_WINDOW_MS) } } }); if (recent >= MAX_NEW_SIGNUPS_PER_WINDOW) throw tooManyRequests("Sign-up is very busy right now. Please try again in a few minutes."); }`
- L33: `recent >= MAX_NEW_SIGNUPS_PER_WINDOW` → `throw tooManyRequests("Sign-up is very busy right now. Please try again in a few minutes.");`
- L33: throws `tooManyRequests("Sign-up is very busy right now. Please try again in a few minutes.")`
- L36: `wait > 0` → `throw tooManyRequests(`Please wait ${Math.ceil(wait / 1000)} seconds before requesting another code.`);`
- L36: throws `tooManyRequests(`Please wait ${Math.ceil(wait / 1000)} seconds before requesting another code.`)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L28: `prisma.pendingSignup.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - PENDING_SIGNUP_RETENTION_MS) } } })`
- L28: `Date.now()`
- L29: `prisma.pendingSignup.findUnique({ where: { email } })`
- L32: `prisma.pendingSignup.count({ where: { createdAt: { gte: new Date(Date.now() - NEW_SIGNUP_WINDOW_MS) } } })`
- L32: `Date.now()`
- L33: `tooManyRequests("Sign-up is very busy right now. Please try again in a few minutes.")`
- L35: `pending.otpLastSentAt.getTime()`
- L35: `Date.now()`
- L36: `tooManyRequests(`Please wait ${Math.ceil(wait / 1000)} seconds before requesting another code.`)`
- L36: `Math.ceil(wait / 1000)`
- L40: `generateOtp()`
- L45: `hashOtp(code, email)`
- L46: `now.getTime()`
- L50: `prisma.pendingSignup.upsert({ where: { email }, create: { email, ...data }, update: data })`
- L51: `send(email, code)`
- L56: `Math.round(SIGNUP_OTP_TTL_MS / 1000)`
- L57: `Math.round(SIGNUP_OTP_RESEND_COOLDOWN_MS / 1000)`

Returns:

- L53: `{ pendingId: row.id, email, expiresInSeconds: Math.round(SIGNUP_OTP_TTL_MS / 1000), resendAfterSeconds: Math.round(SIGNUP_OTP_RESEND_COOLDOWN_MS / 1000), }`

## src/services/auth/signup-otp/otp.ts

[Open source](../../../../../src/services/auth/signup-otp/otp.ts) · 23 lines · server or shared module

Dependencies: `node:crypto`, `@/services/marketplace/delivery/otp`.

### hashOtp

Source lines 12–16. Synchronous function; may return a Promise.

Inputs: `code: string`, `email: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L14: `!secret` → `throw new Error("NEXTAUTH_SECRET is not set");`
- L14: throws `new Error("NEXTAUTH_SECRET is not set")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `createHmac("sha256", secret).update(`${email.toLowerCase()}:${code.replace(/\s+/g, "")}`).digest("hex")`
- L15: `createHmac("sha256", secret).update(`${email.toLowerCase()}:${code.replace(/\s+/g, "")}`)`
- L15: `createHmac("sha256", secret)`
- L15: `email.toLowerCase()`
- L15: `code.replace(/\s+/g, "")`

Returns:

- L15: `createHmac("sha256", secret).update(`${email.toLowerCase()}:${code.replace(/\s+/g, "")}`).digest("hex")`

### otpMatches

Source lines 18–22. Synchronous function; may return a Promise.

Inputs: `code: string`, `email: string`, `storedHash: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `Buffer.from(hashOtp(code, email), "hex")`
- L19: `hashOtp(code, email)`
- L20: `Buffer.from(storedHash, "hex")`
- L21: `timingSafeEqual(a, b)`

Returns:

- L21: `a.length === b.length && timingSafeEqual(a, b)`

## src/services/auth/signup-otp/resend-signup-otp.ts

[Open source](../../../../../src/services/auth/signup-otp/resend-signup-otp.ts) · 27 lines · server or shared module

Dependencies: `@/lib/database/prisma`, `@/lib/service-error`, `./config`, `./otp`, `./send-otp-email`.

### resendSignupOtp

Source lines 12–26. Async function.

Inputs: `pendingId: string`, `send: OtpSender = sendSignupOtpEmail`.

Direct database API call sites: **2** (`prisma.pendingSignup.findUnique`, `prisma.pendingSignup.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L14: `!pending` → `throw notFound("That sign-up has expired. Please start again.");`
- L14: throws `notFound("That sign-up has expired. Please start again.")`
- L16: `wait > 0` → `throw tooManyRequests(`Please wait ${Math.ceil(wait / 1000)} seconds before requesting another code.`);`
- L16: throws `tooManyRequests(`Please wait ${Math.ceil(wait / 1000)} seconds before requesting another code.`)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `prisma.pendingSignup.findUnique({ where: { id: String(pendingId) } })`
- L13: `String(pendingId)`
- L14: `notFound("That sign-up has expired. Please start again.")`
- L15: `pending.otpLastSentAt.getTime()`
- L15: `Date.now()`
- L16: `tooManyRequests(`Please wait ${Math.ceil(wait / 1000)} seconds before requesting another code.`)`
- L16: `Math.ceil(wait / 1000)`
- L18: `generateOtp()`
- L20: `prisma.pendingSignup.update({ where: { id: pending.id }, data: { otpHash: hashOtp(code, pending.email), otpExpiresAt: new Date(now.getTime() + SIGNUP_OTP_TTL_MS), otpAttempts: 0, otpLastSentAt: now }, })`
- L22: `hashOtp(code, pending.email)`
- L22: `now.getTime()`
- L24: `send(pending.email, code)`
- L25: `Math.round(SIGNUP_OTP_TTL_MS / 1000)`
- L25: `Math.round(SIGNUP_OTP_RESEND_COOLDOWN_MS / 1000)`

Returns:

- L25: `{ email: pending.email, expiresInSeconds: Math.round(SIGNUP_OTP_TTL_MS / 1000), resendAfterSeconds: Math.round(SIGNUP_OTP_RESEND_COOLDOWN_MS / 1000) }`

## src/services/auth/signup-otp/send-otp-email.ts

[Open source](../../../../../src/services/auth/signup-otp/send-otp-email.ts) · 32 lines · server or shared module

Dependencies: `@/services/marketplace/notifications/email.service`, `./config`.

### sendSignupOtpEmail

Source lines 13–31. Async function.

Inputs: `to`, `code`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L28: `process.env.NODE_ENV !== "production" && !process.env.RESEND_API_KEY` → `{ console.warn(`[dev] sign-up OTP for ${to}: ${code}`); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `Math.round(SIGNUP_OTP_TTL_MS / 60000)`
- L15: `sendEmail({ to, // The subject is written to the server log by sendEmail() on every send, so the code must NEVER be in it — body only. subject: "Your AkadVerse verification code", type: "signup_otp", html: `<!doctype html><html><body style="font-family:-apple-system,Helvetica,Arial,sans-serif;background:#f6f7f9;margin:0;padding:24px;"> <div style="max-width:480px;margin:0 auto;background:#fff;bord`
- L29: `console.warn(`[dev] sign-up OTP for ${to}: ${code}`)`

## src/services/auth/staff-signup/create-staff-profile.ts

[Open source](../../../../../src/services/auth/staff-signup/create-staff-profile.ts) · 33 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`.

### assertStaffProfileAvailable

Source lines 16–20. Async function.

Inputs: `role: StaffRole`, `departmentId: string`.

Direct database API call sites: **1** (`elearningDb.hodProfile.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L17: `role === "hod" && (await elearningDb.hodProfile.findUnique({ where: { departmentId } }))` → `{ throw conflict("That department already has a HOD."); }`
- L18: throws `conflict("That department already has a HOD.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `elearningDb.hodProfile.findUnique({ where: { departmentId } })`
- L18: `conflict("That department already has a HOD.")`

### createStaffProfile

Source lines 22–32. Async function.

Inputs: `userId: string`, `role: StaffRole`, `departmentId: string`.

Direct database API call sites: **2** (`elearningDb.facultyProfile.create`, `elearningDb.hodProfile.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L29: `(e as { code?: string }).code === "P2002"` → `throw conflict("A profile already exists for this account or department.");`
- L29: throws `conflict("A profile already exists for this account or department.")`
- L30: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `assertStaffProfileAvailable(role, departmentId)`
- L26: `elearningDb.facultyProfile.create({ data: { userId, departmentId } })`
- L27: `elearningDb.hodProfile.create({ data: { userId, departmentId } })`
- L29: `conflict("A profile already exists for this account or department.")`

Returns:

- L25: `role === "faculty" ? await elearningDb.facultyProfile.create({ data: { userId, departmentId } }) : await elearningDb.hodProfile.create({ data: { userId, departmentId } })`

## src/services/auth/staff-signup/staff-role.ts

[Open source](../../../../../src/services/auth/staff-signup/staff-role.ts) · 26 lines · server or shared module

Dependencies: `@/lib/account-domains`.

### roleGrantedAtSignup

Source lines 21–25. Synchronous function; may return a Promise.

Inputs: `email: string`.

Source comment: The role to store on the new User, or null for "the schema default". Derived only from the already-validated email.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L22: `process.env.NODE_ENV === "production" || email.split("@")[0] !== DEV_TEST_LOCAL_PART` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `email.split("@")`
- L23: `accountTypeForEmail(email)`

Returns:

- L22: `null`
- L24: `type && type !== "student" ? type : null`

## src/services/auth/staff-signup/start-staff-signup.ts

[Open source](../../../../../src/services/auth/staff-signup/start-staff-signup.ts) · 82 lines · server or shared module

Dependencies: `bcryptjs`, `@/lib/database/prisma`, `@/lib/service-error`, `@/lib/account-domains`, `@/services/e-learning/student/signup-academics`, `@/services/auth/signup-otp/config`, `@/services/auth/signup-otp/issue-signup-otp`, `@/services/auth/signup-otp/send-otp-email`, `./create-staff-profile`, `./staff-role`.

### cleanName

Source lines 41–46. Synchronous function; may return a Promise.

Inputs: `value: unknown`, `label: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L43: `!v` → `throw badRequest(`Enter your ${label}.`);`
- L43: throws `badRequest(`Enter your ${label}.`)`
- L44: `v.length > 60` → `throw badRequest(`Your ${label} is too long.`);`
- L44: throws `badRequest(`Your ${label} is too long.`)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L42: `String(value ?? "").trim().replace(/\s+/g, " ")`
- L42: `String(value ?? "").trim()`
- L42: `String(value ?? "")`
- L43: `badRequest(`Enter your ${label}.`)`
- L44: `badRequest(`Your ${label} is too long.`)`

Returns:

- L45: `v`

### startStaffSignup

Source lines 48–81. Async function.

Inputs: `input: StartStaffSignupInput`, `send: OtpSender = sendSignupOtpEmail`.

Direct database API call sites: **1** (`prisma.user.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L50: `!STAFF_ACCOUNT_TYPES.includes(accountType)` → `throw badRequest("Choose Faculty, HOD or DAPU.");`
- L50: throws `badRequest("Choose Faculty, HOD or DAPU.")`
- L53: `!localPart || !isValidLocalPart(localPart)` → `throw badRequest("Enter the part of your institutional email before the @.");`
- L53: throws `badRequest("Enter the part of your institutional email before the @.")`
- L55: `!isEmailForRole(email, accountType)` → `throw badRequest("Please use your institutional email address.");`
- L55: throws `badRequest("Please use your institutional email address.")`
- L60: `password.length < MIN_PASSWORD_LENGTH` → `throw badRequest(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);`
- L60: throws `badRequest(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)`
- L61: `password.length > MAX_PASSWORD_LENGTH` → `throw badRequest(`Password can be at most ${MAX_PASSWORD_LENGTH} characters.`);`
- L61: throws `badRequest(`Password can be at most ${MAX_PASSWORD_LENGTH} characters.`)`
- L66: `accountType === "faculty" || accountType === "hod"` → `{ departmentId = (await resolveDepartmentSelection({ collegeId: String(input.collegeId ?? ""), departmentId: String(input.departmentId ?? "") })).department.id; }`
- L70: `await prisma.user.findUnique({ where: { email }, select: { id: true } })` → `throw conflict("An account with that email already exists.");`
- L70: throws `conflict("An account with that email already exists.")`
- L73: `(granted === "faculty" || granted === "hod") && departmentId` → `await assertStaffProfileAvailable(granted, departmentId);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L50: `STAFF_ACCOUNT_TYPES.includes(accountType)`
- L50: `badRequest("Choose Faculty, HOD or DAPU.")`
- L52: `String(input.localPart ?? "").trim()`
- L52: `String(input.localPart ?? "")`
- L53: `isValidLocalPart(localPart)`
- L53: `badRequest("Enter the part of your institutional email before the @.")`
- L54: `buildEmail(localPart, accountType)`
- L55: `isEmailForRole(email, accountType)`
- L55: `badRequest("Please use your institutional email address.")`
- L57: `cleanName(input.firstName, "first name")`
- L58: `cleanName(input.lastName, "last name")`
- L59: `String(input.password ?? "")`
- L60: `badRequest(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)`
- L61: `badRequest(`Password can be at most ${MAX_PASSWORD_LENGTH} characters.`)`
- L62: `String(input.location ?? "").trim().slice(0, 120)`
- L62: `String(input.location ?? "").trim()`
- L62: `String(input.location ?? "")`
- L67: `resolveDepartmentSelection({ collegeId: String(input.collegeId ?? ""), departmentId: String(input.departmentId ?? "") })`
- L67: `String(input.collegeId ?? "")`
- L67: `String(input.departmentId ?? "")`
- L70: `prisma.user.findUnique({ where: { email }, select: { id: true } })`
- L70: `conflict("An account with that email already exists.")`
- L72: `roleGrantedAtSignup(email)`
- L73: `assertStaffProfileAvailable(granted, departmentId)`
- L76: `issueSignupOtp( email, { role: accountType, authMethod: "credentials", passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS), firstName, lastName, payload: { ...payload } }, send, )`
- L78: `bcrypt.hash(password, BCRYPT_ROUNDS)`

Returns:

- L76: `issueSignupOtp( email, { role: accountType, authMethod: "credentials", passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS), firstName, lastName, payload: { ...payload } }, send, )`

## src/services/auth/staff-signup/verify-staff-signup.ts

[Open source](../../../../../src/services/auth/staff-signup/verify-staff-signup.ts) · 64 lines · server or shared module

Dependencies: `node:crypto`, `@/lib/database/prisma`, `@/lib/service-error`, `@/lib/admin-identity`, `@/lib/account-domains`, `@/services/auth/signup-otp/claim-signup-otp`, `./create-staff-profile`, `./staff-role`, `./start-staff-signup`.

### verifyStaffSignup

Source lines 19–63. Async function.

Inputs: `pendingId: string`, `code: string`.

Direct database API call sites: **4** (`prisma.user.findUnique`, `prisma.user.create`, `prisma.pendingSignup.deleteMany`, `prisma.user.deleteMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L26: `!accountType || !STAFF_ACCOUNT_TYPES.includes(accountType as StaffAccountType) || !isEmailForRole(pending.email, accountType) || payload?.accountType !== accountType` → `{ throw badRequest("That sign-up isn't valid. Please start again."); }`
- L27: throws `badRequest("That sign-up isn't valid. Please start again.")`
- L29: `!pending.passwordHash` → `throw badRequest("That sign-up isn't valid. Please start again.");`
- L29: throws `badRequest("That sign-up isn't valid. Please start again.")`
- L30: `await prisma.user.findUnique({ where: { email: pending.email }, select: { id: true } })` → `throw conflict("An account with that email already exists. Please sign in.");`
- L30: throws `conflict("An account with that email already exists. Please sign in.")`
- L48: `(e as { code?: string }).code === "P2002"` → `throw conflict("An account with that email already exists. Please sign in.");`
- L48: throws `conflict("An account with that email already exists. Please sign in.")`
- L49: throws `e`
- L54: `(granted === "faculty" || granted === "hod") && payload.departmentId` → `await createStaffProfile(id, granted, payload.departmentId);`
- L59: `createdUserId` → `await prisma.user.deleteMany({ where: { id: createdUserId } }).catch(() => {});`
- L61: throws `err`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `claimSignupOtp(pendingId, code)`
- L25: `accountTypeForEmail(pending.email)`
- L26: `STAFF_ACCOUNT_TYPES.includes(accountType as StaffAccountType)`
- L26: `isEmailForRole(pending.email, accountType)`
- L27: `badRequest("That sign-up isn't valid. Please start again.")`
- L29: `badRequest("That sign-up isn't valid. Please start again.")`
- L30: `prisma.user.findUnique({ where: { email: pending.email }, select: { id: true } })`
- L30: `conflict("An account with that email already exists. Please sign in.")`
- L32: `roleGrantedAtSignup(pending.email)`
- L33: `randomUUID()`
- L35: `prisma.user.create({ data: { id, firstName: pending.firstName, lastName: pending.lastName, email: pending.email, password: pending.passwordHash, location: payload.location ?? undefined, isAdmin: isAdminEmail(pending.email), ...(granted ? { role: granted } : {}), }, })`
- L43: `isAdminEmail(pending.email)`
- L48: `conflict("An account with that email already exists. Please sign in.")`
- L54: `createStaffProfile(id, granted, payload.departmentId)`
- L56: `prisma.pendingSignup.deleteMany({ where: { id: pending.id } })`
- L59: `prisma.user.deleteMany({ where: { id: createdUserId } }).catch(() => {})`
- L59: `prisma.user.deleteMany({ where: { id: createdUserId } })`
- L60: `release().catch(() => {})`
- L60: `release()`

Returns:

- L57: `{ email: pending.email, userId: id }`

### anonymous@59:93

Source lines 59–59; nested in `verifyStaffSignup`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@60:27

Source lines 60–60; nested in `verifyStaffSignup`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

## src/services/auth/student-signup/get-signup-options.ts

[Open source](../../../../../src/services/auth/student-signup/get-signup-options.ts) · 12 lines · server or shared module

Dependencies: `@/services/e-learning/student/signup-academics`, `@/lib/account-domains`.

### getStudentSignupOptions

Source lines 9–11. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `getSignupOptions()`
- L10: `getAccountType("student")`

Returns:

- L10: `{ ...(await getSignupOptions()), studentDomain: getAccountType("student").domain }`

## src/services/auth/student-signup/google-signup-token.ts

[Open source](../../../../../src/services/auth/student-signup/google-signup-token.ts) · 31 lines · server or shared module

Dependencies: `next-auth/jwt`, `@/lib/service-error`.

### createGoogleSignupToken

Source lines 19–22. Async function.

Inputs: `identity: GoogleSignupIdentity`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `encode({ secret: process.env.NEXTAUTH_SECRET!, maxAge: MAX_AGE_SECONDS, // The app augments next-auth's JWT type with session fields; this token is a different, single-purpose payload. token: { purpose: PURPOSE, ...identity } as never })`

Returns:

- L20: `encode({ secret: process.env.NEXTAUTH_SECRET!, maxAge: MAX_AGE_SECONDS, // The app augments next-auth's JWT type with session fields; this token is a different, single-purpose payload. token: { purpose: PURPOSE, ...identity } as never })`

### readGoogleSignupToken

Source lines 24–30. Async function.

Inputs: `token: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L26: `!decoded || decoded.purpose !== PURPOSE || typeof decoded.email !== "string"` → `{ throw badRequest("Your Google sign-up link expired. Please continue with Google again."); }`
- L27: throws `badRequest("Your Google sign-up link expired. Please continue with Google again.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `decode({ token, secret: process.env.NEXTAUTH_SECRET! }).catch(() => null)`
- L25: `decode({ token, secret: process.env.NEXTAUTH_SECRET! })`
- L27: `badRequest("Your Google sign-up link expired. Please continue with Google again.")`
- L29: `String(decoded.firstName ?? "")`
- L29: `String(decoded.lastName ?? "")`

Returns:

- L29: `{ email: decoded.email, firstName: String(decoded.firstName ?? ""), lastName: String(decoded.lastName ?? "") }`

### anonymous@25:87

Source lines 25–25; nested in `readGoogleSignupToken`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L25: `null`

## src/services/auth/student-signup/start-student-signup.ts

[Open source](../../../../../src/services/auth/student-signup/start-student-signup.ts) · 102 lines · server or shared module

Dependencies: `bcryptjs`, `@/lib/database/prisma`, `@/lib/database/elearning`, `@/lib/service-error`, `@/lib/account-domains`, `@/services/e-learning/student/signup-academics`, `@/services/auth/signup-otp/config`, `@/services/auth/signup-otp/issue-signup-otp`, `./google-signup-token`, `@/services/auth/signup-otp/send-otp-email`.

### cleanName

Source lines 36–41. Synchronous function; may return a Promise.

Inputs: `value: unknown`, `label: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L38: `!v` → `throw badRequest(`Enter your ${label}.`);`
- L38: throws `badRequest(`Enter your ${label}.`)`
- L39: `v.length > 60` → `throw badRequest(`Your ${label} is too long.`);`
- L39: throws `badRequest(`Your ${label} is too long.`)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L37: `String(value ?? "").trim().replace(/\s+/g, " ")`
- L37: `String(value ?? "").trim()`
- L37: `String(value ?? "")`
- L38: `badRequest(`Enter your ${label}.`)`
- L39: `badRequest(`Your ${label} is too long.`)`

Returns:

- L40: `v`

### startStudentSignup

Source lines 43–101. Async function.

Inputs: `input: StartStudentSignupInput`, `send: OtpSender = sendSignupOtpEmail`.

Direct database API call sites: **2** (`prisma.user.findUnique`, `elearningDb.studentProfile.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L51: `isGoogle` → `{ const g = await readGoogleSignupToken(String(input.googleToken)); email = g.email.trim().toLowerCase(); firstName = cleanName(input.firstName || g.firstName, "first name"); lastName = cleanName(input.lastName || g.lastName, "last name"); }`
- L58: `!localPart || !isValidLocalPart(localPart)` → `throw badRequest("Enter the part of your student email before the @.");`
- L58: throws `badRequest("Enter the part of your student email before the @.")`
- L63: `password.length < MIN_PASSWORD_LENGTH` → `throw badRequest(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);`
- L63: throws `badRequest(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)`
- L64: `password.length > MAX_PASSWORD_LENGTH` → `throw badRequest(`Password can be at most ${MAX_PASSWORD_LENGTH} characters.`);`
- L64: throws `badRequest(`Password can be at most ${MAX_PASSWORD_LENGTH} characters.`)`
- L68: `!isEmailForRole(email, STUDENT_ROLE)` → `throw badRequest("Students must use their student email address (@stu.cu.edu.ng).");`
- L68: throws `badRequest("Students must use their student email address (@stu.cu.edu.ng).")`
- L79: `existing` → `{ if (existing.role !== STUDENT_ROLE) throw conflict("An account with that email already exists."); if (await elearningDb.studentProfile.findUnique({ where: { userId: existing.id } })) throw conflict("You're already registered. Please sign in instead."); existingUserId = existing.id; // an older account with no student profile: the profile is attached to it, no second user }`
- L80: `existing.role !== STUDENT_ROLE` → `throw conflict("An account with that email already exists.");`
- L80: throws `conflict("An account with that email already exists.")`
- L81: `await elearningDb.studentProfile.findUnique({ where: { userId: existing.id } })` → `throw conflict("You're already registered. Please sign in instead.");`
- L81: throws `conflict("You're already registered. Please sign in instead.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L52: `readGoogleSignupToken(String(input.googleToken))`
- L52: `String(input.googleToken)`
- L53: `g.email.trim().toLowerCase()`
- L53: `g.email.trim()`
- L54: `cleanName(input.firstName \|\| g.firstName, "first name")`
- L55: `cleanName(input.lastName \|\| g.lastName, "last name")`
- L57: `String(input.localPart ?? "").trim()`
- L57: `String(input.localPart ?? "")`
- L58: `isValidLocalPart(localPart)`
- L58: `badRequest("Enter the part of your student email before the @.")`
- L59: `buildEmail(localPart, STUDENT_ROLE)`
- L60: `cleanName(input.firstName, "first name")`
- L61: `cleanName(input.lastName, "last name")`
- L62: `String(input.password ?? "")`
- L63: `badRequest(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)`
- L64: `badRequest(`Password can be at most ${MAX_PASSWORD_LENGTH} characters.`)`
- L65: `bcrypt.hash(password, BCRYPT_ROUNDS)`
- L68: `isEmailForRole(email, STUDENT_ROLE)`
- L68: `badRequest("Students must use their student email address (@stu.cu.edu.ng).")`
- L71: `normalizeMatricNumber(input.matricNumber)`
- L72: `resolveAcademicSelection({ collegeId: input.collegeId, departmentId: input.departmentId, programmeId: input.programmeId, level: Number(input.level), })`
- L73: `Number(input.level)`
- L77: `prisma.user.findUnique({ where: { email }, select: { id: true, role: true } })`
- L80: `conflict("An account with that email already exists.")`
- L81: `elearningDb.studentProfile.findUnique({ where: { userId: existing.id } })`
- L81: `conflict("You're already registered. Please sign in instead.")`
- L84: `assertMatricAvailable(matricNumber, existingUserId ?? undefined)`
- L87: `issueSignupOtp( email, { role: STUDENT_ROLE, authMethod: isGoogle ? "google" : "credentials", passwordHash, firstName, lastName, payload: { matricNumber, collegeId: college.id, departmentId: department.id, programmeId: programme.id, level }, existingUserId, }, send, )`

Returns:

- L100: `{ ...issued, mode: existingUserId ? ("link" as const) : ("create" as const) }`

## src/services/auth/student-signup/verify-student-signup.ts

[Open source](../../../../../src/services/auth/student-signup/verify-student-signup.ts) · 82 lines · server or shared module

Dependencies: `node:crypto`, `@/lib/database/prisma`, `@/lib/database/elearning`, `@/lib/service-error`, `@/lib/admin-identity`, `@/lib/account-domains`, `@/services/e-learning/student/signup-academics`, `@/services/auth/signup-otp/config`, `@/services/auth/signup-otp/claim-signup-otp`.

### verifyStudentSignup

Source lines 30–81. Async function.

Inputs: `pendingId: string`, `code: string`.

Direct database API call sites: **6** (`prisma.user.findUnique`, `elearningDb.studentProfile.findUnique`, `prisma.pendingSignup.deleteMany`, `prisma.user.create`, `prisma.pendingSignup.deleteMany`, `prisma.user.deleteMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L36: `!isEmailForRole(pending.email, STUDENT_ROLE)` → `throw badRequest("Students must use their student email address.");`
- L36: throws `badRequest("Students must use their student email address.")`
- L42: `user && user.role !== STUDENT_ROLE` → `throw conflict("An account with that email already exists.");`
- L42: throws `conflict("An account with that email already exists.")`
- L43: `user && (await elearningDb.studentProfile.findUnique({ where: { userId: user.id } }))` → `{ // Already fully registered (e.g. an earlier attempt finished): idempotent success, nothing more to write. await prisma.pendingSignup.deleteMany({ where: { id: pending.id } }); return { email: pending.email, userId: user.id, created: false }; }`
- L50: `!user` → `{ const id = randomUUID(); try { await prisma.user.create({ data: { id, firstName: pending.firstName, lastName: pending.lastName, email: pending.email, password: pending.passwordHash ?? "", // Google accounts have no password, exactly as the existing Google flow stores them role: STUDENT_ROLE, isAdmin: isAdminEmail(pending.email), }, }); } catch (e) { if ((e as { code?: string }).code === "P2002")`
- L65: `(e as { code?: string }).code === "P2002"` → `throw conflict("An account with that email already exists. Please sign in.");`
- L65: throws `conflict("An account with that email already exists. Please sign in.")`
- L66: throws `e`
- L77: `createdUserId` → `await prisma.user.deleteMany({ where: { id: createdUserId } }).catch(() => {});`
- L79: throws `err`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `claimSignupOtp(pendingId, code)`
- L36: `isEmailForRole(pending.email, STUDENT_ROLE)`
- L36: `badRequest("Students must use their student email address.")`
- L38: `normalizeMatricNumber(payload.matricNumber)`
- L41: `prisma.user.findUnique({ where: { email: pending.email }, select: { id: true, role: true } })`
- L42: `conflict("An account with that email already exists.")`
- L43: `elearningDb.studentProfile.findUnique({ where: { userId: user.id } })`
- L45: `prisma.pendingSignup.deleteMany({ where: { id: pending.id } })`
- L48: `assertMatricAvailable(matricNumber, user?.id)`
- L51: `randomUUID()`
- L53: `prisma.user.create({ data: { id, firstName: pending.firstName, lastName: pending.lastName, email: pending.email, password: pending.passwordHash ?? "", // Google accounts have no password, exactly as the existing Google flow stores them role: STUDENT_ROLE, isAdmin: isAdminEmail(pending.email), }, })`
- L61: `isAdminEmail(pending.email)`
- L65: `conflict("An account with that email already exists. Please sign in.")`
- L72: `createStudentProfile(user.id, selection, matricNumber)`
- L73: `prisma.pendingSignup.deleteMany({ where: { id: pending.id } })`
- L77: `prisma.user.deleteMany({ where: { id: createdUserId } }).catch(() => {})`
- L77: `prisma.user.deleteMany({ where: { id: createdUserId } })`
- L78: `release().catch(() => {})`
- L78: `release()`

Returns:

- L46: `{ email: pending.email, userId: user.id, created: false }`
- L74: `{ email: pending.email, userId: user.id, created: !!createdUserId }`

### anonymous@77:93

Source lines 77–77; nested in `verifyStudentSignup`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@78:27

Source lines 78–78; nested in `verifyStudentSignup`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

## src/services/productivity-layer/academics.ts

[Open source](../../../../../src/services/productivity-layer/academics.ts) · 52 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/student/registered-courses`, `@/features/productivity/schedule/domain`, `@/features/productivity/analytics/periods`, `@/features/productivity/schedule/timetable`, `@/lib/service-error`, `./errors`, `./diagnostics`.

### loadTimetable

Source lines 11–21. Async function.

Inputs: `ownerId: string`, `includeLecturerNames = true`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L20: throws `new OfficialTimetableError(error)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `timed("academic.context", () => getCurrentAcademicContext())`
- L14: `timed("academic.registrations", () => getRegisteredCourses(ownerId, context, { includeLecturerNames }))`
- L16: `timed("academic.timetable", () => elearningDb.timetableEntry.findMany({ where: { courseId: { in: courses.map(c => c.id) }, academicSessionId: sessionId, semesterId, isApproved: true, } }))`

Returns:

- L19: `{ context, courses, entries }`

### anonymous@13:51

Source lines 13–13; nested in `loadTimetable`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `getCurrentAcademicContext()`

Returns:

- L13: `getCurrentAcademicContext()`

### anonymous@14:96

Source lines 14–14; nested in `loadTimetable`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `getRegisteredCourses(ownerId, context, { includeLecturerNames })`

Returns:

- L14: `getRegisteredCourses(ownerId, context, { includeLecturerNames })`

### anonymous@16:97

Source lines 16–18; nested in `loadTimetable`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **1** (`elearningDb.timetableEntry.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `elearningDb.timetableEntry.findMany({ where: { courseId: { in: courses.map(c => c.id) }, academicSessionId: sessionId, semesterId, isApproved: true, } })`
- L17: `courses.map(c => c.id)`

Returns:

- L16: `elearningDb.timetableEntry.findMany({ where: { courseId: { in: courses.map(c => c.id) }, academicSessionId: sessionId, semesterId, isApproved: true, } })`

### anonymous@17:33

Source lines 17–17; nested in `anonymous@16:97`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L17: `c.id`

### officialClasses

Source lines 26–51. Async function.

Inputs: `ownerId: string`, `date: string`, `timezone: string`, `cache: AcademicRequestCache = {}`, `options: { includeLecturerNames?: boolean } = {}`.

Source comment: Uses the host's APPROVED registration resolver and current academic context.
User/programme/department scope is resolved server-side, never from request IDs.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L27: `!validDate(date)` → `throw badRequest("Choose a valid timetable date.");`
- L27: throws `badRequest("Choose a valid timetable date.")`
- L31: `!context?.session || !context.semester` → `return [];`
- L36: `!dates.length` → `return [];`
- L37: `!courses.length` → `return [];`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `validDate(date)`
- L27: `badRequest("Choose a valid timetable date.")`
- L29: `loadTimetable(ownerId, false)`
- L30: `loadTimetable(ownerId)`
- L35: `[addDays(date, -1), date, addDays(date, 1)].filter(day => day >= context.semester!.startDate.toISOString().slice(0, 10) && day <= context.semester!.endDate.toISOString().slice(0, 10))`
- L35: `addDays(date, -1)`
- L35: `addDays(date, 1)`
- L39: `dates.flatMap(campusDate => entries.filter(entry => entry.dayOfWeek === weekday(campusDate)).flatMap(entry => { const course = courses.find(c => c.id === entry.courseId)!; const start = localInstant(campusDate, entry.startTime, "Africa/Lagos"); const end = localInstant(entry.endTime < entry.startTime ? addDays(campusDate, 1) : campusDate, entry.endTime, "Africa/Lagos"); if (start === undefined \|\| `

Returns:

- L31: `[]`
- L36: `[]`
- L37: `[]`
- L39: `dates.flatMap(campusDate => entries.filter(entry => entry.dayOfWeek === weekday(campusDate)).flatMap(entry => { const course = courses.find(c => c.id === entry.courseId)!; const start = localInstant(campusDate, entry.startTime, "Africa/Lagos"); const end = localInstant(entry.endTime < entry.startTime ? addDays(campusDate, 1) : campusDate, entry.endTime, "Africa/Lagos"); if (start === undefined \|\| end === undefined \|\| end <= start) return []; const localStart = localNow(timezone, new Date(start))`

### anonymous@35:68

Source lines 35–35; nested in `officialClasses`. Synchronous function; may return a Promise.

Inputs: `day`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `context.semester!.startDate.toISOString().slice(0, 10)`
- L35: `context.semester!.startDate.toISOString()`
- L35: `context.semester!.endDate.toISOString().slice(0, 10)`
- L35: `context.semester!.endDate.toISOString()`

Returns:

- L35: `day >= context.semester!.startDate.toISOString().slice(0, 10) && day <= context.semester!.endDate.toISOString().slice(0, 10)`

### weekday

Source lines 38–38; nested in `officialClasses`. Synchronous function; may return a Promise.

Inputs: `day: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `new Date(day + "T12:00:00Z").getUTCDay()`

Returns:

- L38: `["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][new Date(day + "T12:00:00Z").getUTCDay()]`

### anonymous@39:24

Source lines 39–50; nested in `officialClasses`. Synchronous function; may return a Promise.

Inputs: `campusDate`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `entries.filter(entry => entry.dayOfWeek === weekday(campusDate)).flatMap(entry => { const course = courses.find(c => c.id === entry.courseId)!; const start = localInstant(campusDate, entry.startTime, "Africa/Lagos"); const end = localInstant(entry.endTime < entry.startTime ? addDays(campusDate, 1) : campusDate, entry.endTime, "Africa/Lagos"); if (start === undefined \|\| end === undefined \|\| end <= `
- L39: `entries.filter(entry => entry.dayOfWeek === weekday(campusDate))`

Returns:

- L39: `entries.filter(entry => entry.dayOfWeek === weekday(campusDate)).flatMap(entry => { const course = courses.find(c => c.id === entry.courseId)!; const start = localInstant(campusDate, entry.startTime, "Africa/Lagos"); const end = localInstant(entry.endTime < entry.startTime ? addDays(campusDate, 1) : campusDate, entry.endTime, "Africa/Lagos"); if (start === undefined \|\| end === undefined \|\| end <= start) return []; const localStart = localNow(timezone, new Date(start)), localEnd = localNow(timezo`

### anonymous@39:53

Source lines 39–39; nested in `anonymous@39:24`. Synchronous function; may return a Promise.

Inputs: `entry`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `weekday(campusDate)`

Returns:

- L39: `entry.dayOfWeek === weekday(campusDate)`

### anonymous@39:111

Source lines 39–50; nested in `anonymous@39:24`. Synchronous function; may return a Promise.

Inputs: `entry`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L43: `start === undefined || end === undefined || end <= start` → `return [];`
- L46: `!slotTouchesDates(slot, [date])` → `return [];`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `courses.find(c => c.id === entry.courseId)`
- L41: `localInstant(campusDate, entry.startTime, "Africa/Lagos")`
- L42: `localInstant(entry.endTime < entry.startTime ? addDays(campusDate, 1) : campusDate, entry.endTime, "Africa/Lagos")`
- L42: `addDays(campusDate, 1)`
- L44: `localNow(timezone, new Date(start))`
- L44: `localNow(timezone, new Date(end))`
- L46: `slotTouchesDates(slot, [date])`

Returns:

- L43: `[]`
- L46: `[]`
- L47: `[{ id: `official:${entry.id}:${campusDate}`, sourceId: `${entry.id}:${campusDate}`, registrationId: `${ownerId}:${context.session!.id}:${context.semester!.id}`, courseCode: course.code, courseName: course.title, lecturer: course.lecturerName \|\| "Not assigned", venue: entry.venue, semester: context.semester!.name, classGroup: "Registered course", state: "scheduled" as const, registrationState: "registered" as const, slot }]`

### anonymous@40:33

Source lines 40–40; nested in `anonymous@39:111`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L40: `c.id === entry.courseId`

## src/services/speech/assemblyai.ts

[Open source](../../../../../src/services/speech/assemblyai.ts) · 19 lines · server or shared module

Dependencies: `node:crypto`, `@/lib/service-error`.

### speechLimits

Source lines 5–8. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `bounded("SPEECH_MAX_RECORDING_SECONDS",120,60,300)`
- L7: `bounded("SPEECH_SILENCE_TIMEOUT_SECONDS",45,15,120)`

Returns:

- L7: `{maxDurationSeconds:bounded("SPEECH_MAX_RECORDING_SECONDS",120,60,300),silenceTimeoutSeconds:bounded("SPEECH_SILENCE_TIMEOUT_SECONDS",45,15,120)}`

### bounded

Source lines 6–6; nested in `speechLimits`. Synchronous function; may return a Promise.

Inputs: `name:string`, `fallback:number`, `min:number`, `max:number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L6: `Number(process.env[name])`
- L6: `Number.isInteger(n)`

Returns:

- L6: `Number.isInteger(n)&&n>=min&&n<=max?n:fallback`

### createSpeechToken

Source lines 9–18. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L10: `!key` → `throw new ServiceError(503,"Voice input is not configured yet. You can still type your question.");`
- L10: throws `new ServiceError(503,"Voice input is not configured yet. You can still type your question.")`
- L13: throws `new ServiceError(503,"Voice input could not connect. Please try again, or type your question.")`
- L14: `!response.ok` → `{console.warn("[speech] Token provider refused request",{status:response.status});throw new ServiceError(503,"Voice input is temporarily unavailable. Please try again, or type your question.");}`
- L14: throws `new ServiceError(503,"Voice input is temporarily unavailable. Please try again, or type your question.")`
- L16: `typeof body?.token!=="string"||!body.token||body.token===key` → `throw new ServiceError(502,"Voice input received an invalid session. Please try again.");`
- L16: throws `new ServiceError(502,"Voice input received an invalid session. Please try again.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `process.env.ASSEMBLYAI_API_KEY?.trim()`
- L11: `speechLimits()`
- L12: `fetch("https://token.assemblyai.com/v1/token",{method:"POST",headers:{Authorization:key,"Content-Type":"application/json"},body:JSON.stringify({product:"streaming",expires_in_seconds:15,max_session_duration_seconds:limits.maxDurationSeconds,access:{tts:{enabled:false},speech_to_speech:{enabled:false},llm_gateway:{enabled:false},sync:{enabled:false},dictation:{enabled:false}}}),signal:AbortSignal.t`
- L12: `JSON.stringify({product:"streaming",expires_in_seconds:15,max_session_duration_seconds:limits.maxDurationSeconds,access:{tts:{enabled:false},speech_to_speech:{enabled:false},llm_gateway:{enabled:false},sync:{enabled:false},dictation:{enabled:false}}})`
- L12: `AbortSignal.timeout(10000)`
- L14: `console.warn("[speech] Token provider refused request",{status:response.status})`
- L15: `response.json().catch(()=>null)`
- L15: `response.json()`
- L17: `randomUUID()`

Returns:

- L17: `{sessionId:randomUUID(),token:body.token,expiresInSeconds:15,webSocketUrl:"wss://streaming.assemblyai.com/v3/ws",speechModel:SPEECH_MODEL,sampleRate:SPEECH_SAMPLE_RATE,...limits}`

### anonymous@15:41

Source lines 15–15; nested in `createSpeechToken`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L15: `null`

## src/app/api/cron/ai-ingest/route.ts

[Open source](../../../../src/app/api/cron/ai-ingest/route.ts) · 11 lines · server or shared module

Dependencies: `next/server`, `@/lib/cron-auth`, `@/services/e-learning/ai-ingest/worker`.

### GET

Source lines 6–10. Async function.

Inputs: `request: NextRequest`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L8: `denied` → `return denied;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `requireCronSecret(request)`
- L9: `NextResponse.json(await runAiIngestSweep(), { headers: { "Cache-Control": "no-store" } })`
- L9: `runAiIngestSweep()`

Returns:

- L8: `denied`
- L9: `NextResponse.json(await runAiIngestSweep(), { headers: { "Cache-Control": "no-store" } })`

## src/app/api/cron/learning-ai/route.ts

[Open source](../../../../src/app/api/cron/learning-ai/route.ts) · 11 lines · server or shared module

Dependencies: `next/server`, `@/lib/cron-auth`, `@/services/e-learning/learning-ai/worker`.

### GET

Source lines 6–10. Async function.

Inputs: `request: NextRequest`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L7: `denied` → `return denied;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `requireCronSecret(request)`
- L8: `Response.json(await runLearningSweep(), { headers: { "Cache-Control": "no-store" } })`
- L8: `runLearningSweep()`
- L9: `Response.json({ error: "Learning processing is temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } })`

Returns:

- L7: `denied`
- L8: `Response.json(await runLearningSweep(), { headers: { "Cache-Control": "no-store" } })`
- L9: `Response.json({ error: "Learning processing is temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } })`

## src/app/api/cron/revision-generation/route.ts

[Open source](../../../../src/app/api/cron/revision-generation/route.ts) · 11 lines · server or shared module

Dependencies: `next/server`, `@/lib/cron-auth`, `@/services/e-learning/revision-questions/worker`.

### GET

Source lines 6–10. Async function.

Inputs: `request: NextRequest`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L7: `denied` → `return denied;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `requireCronSecret(request)`
- L8: `Response.json(await runRevisionSweep(), { headers: { "Cache-Control": "no-store" } })`
- L8: `runRevisionSweep()`
- L9: `console.warn("[revision-questions] sweep failed")`
- L9: `Response.json({ error: "Revision processing is unavailable. Check database and provider configuration." }, { status: 503, headers: { "Cache-Control": "no-store" } })`

Returns:

- L7: `denied`
- L8: `Response.json(await runRevisionSweep(), { headers: { "Cache-Control": "no-store" } })`
- L9: `Response.json({ error: "Revision processing is unavailable. Check database and provider configuration." }, { status: 503, headers: { "Cache-Control": "no-store" } })`

## src/app/api/register/route.ts

[Open source](../../../../src/app/api/register/route.ts) · 18 lines · server or shared module

Dependencies: `next/server`.

### POST

Source lines 12–17. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `NextResponse.json( { error: "Sign-up now verifies your email with a one-time code. Please sign up from the sign-up page." }, { status: 410 }, )`

Returns:

- L13: `NextResponse.json( { error: "Sign-up now verifies your email with a one-time code. Please sign up from the sign-up page." }, { status: 410 }, )`

## src/app/api/signup/staff/resend/route.ts

[Open source](../../../../src/app/api/signup/staff/resend/route.ts) · 12 lines · server or shared module

Dependencies: `next/server`, `@/lib/controller-helpers`, `@/services/auth/signup-otp/resend-signup-otp`.

### POST

Source lines 6–11. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `runController(async () => { const { pendingId } = await readJsonBody<{ pendingId: string }>(request); return NextResponse.json(await resendSignupOtp(pendingId)); })`

Returns:

- L7: `runController(async () => { const { pendingId } = await readJsonBody<{ pendingId: string }>(request); return NextResponse.json(await resendSignupOtp(pendingId)); })`

### anonymous@7:24

Source lines 7–10; nested in `POST`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L8: `readJsonBody<{ pendingId: string }>(request)`
- L9: `NextResponse.json(await resendSignupOtp(pendingId))`
- L9: `resendSignupOtp(pendingId)`

Returns:

- L9: `NextResponse.json(await resendSignupOtp(pendingId))`

## src/app/api/signup/staff/start/route.ts

[Open source](../../../../src/app/api/signup/staff/start/route.ts) · 12 lines · server or shared module

Dependencies: `next/server`, `@/lib/controller-helpers`, `@/services/auth/staff-signup/start-staff-signup`.

### POST

Source lines 6–11. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `runController(async () => { const body = await readJsonBody<StartStaffSignupInput>(request); return NextResponse.json(await startStaffSignup(body), { status: 201 }); })`

Returns:

- L7: `runController(async () => { const body = await readJsonBody<StartStaffSignupInput>(request); return NextResponse.json(await startStaffSignup(body), { status: 201 }); })`

### anonymous@7:24

Source lines 7–10; nested in `POST`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L8: `readJsonBody<StartStaffSignupInput>(request)`
- L9: `NextResponse.json(await startStaffSignup(body), { status: 201 })`
- L9: `startStaffSignup(body)`

Returns:

- L9: `NextResponse.json(await startStaffSignup(body), { status: 201 })`

## src/app/api/signup/staff/verify/route.ts

[Open source](../../../../src/app/api/signup/staff/verify/route.ts) · 13 lines · server or shared module

Dependencies: `next/server`, `@/lib/controller-helpers`, `@/services/auth/staff-signup/verify-staff-signup`.

### POST

Source lines 6–12. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `runController(async () => { const { pendingId, code } = await readJsonBody<{ pendingId: string; code: string }>(request); const { email } = await verifyStaffSignup(pendingId, code); return NextResponse.json({ email }); // no user id / no secrets: the browser then signs in normally })`

Returns:

- L7: `runController(async () => { const { pendingId, code } = await readJsonBody<{ pendingId: string; code: string }>(request); const { email } = await verifyStaffSignup(pendingId, code); return NextResponse.json({ email }); // no user id / no secrets: the browser then signs in normally })`

### anonymous@7:24

Source lines 7–11; nested in `POST`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L8: `readJsonBody<{ pendingId: string; code: string }>(request)`
- L9: `verifyStaffSignup(pendingId, code)`
- L10: `NextResponse.json({ email })`

Returns:

- L10: `NextResponse.json({ email })`

## src/app/api/signup/student/google-context/route.ts

[Open source](../../../../src/app/api/signup/student/google-context/route.ts) · 13 lines · server or shared module

Dependencies: `next/server`, `@/lib/controller-helpers`, `@/services/auth/student-signup/google-signup-token`.

### GET

Source lines 7–12. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L8: `runController(async () => { const token = new URL(request.url).searchParams.get("token") ?? ""; return NextResponse.json(await readGoogleSignupToken(token), { headers: { "Cache-Control": "no-store" } }); })`

Returns:

- L8: `runController(async () => { const token = new URL(request.url).searchParams.get("token") ?? ""; return NextResponse.json(await readGoogleSignupToken(token), { headers: { "Cache-Control": "no-store" } }); })`

### anonymous@8:24

Source lines 8–11; nested in `GET`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `new URL(request.url).searchParams.get("token")`
- L10: `NextResponse.json(await readGoogleSignupToken(token), { headers: { "Cache-Control": "no-store" } })`
- L10: `readGoogleSignupToken(token)`

Returns:

- L10: `NextResponse.json(await readGoogleSignupToken(token), { headers: { "Cache-Control": "no-store" } })`

## src/app/api/signup/student/options/route.ts

[Open source](../../../../src/app/api/signup/student/options/route.ts) · 9 lines · server or shared module

Dependencies: `next/server`, `@/lib/controller-helpers`, `@/services/auth/student-signup/get-signup-options`.

### GET

Source lines 6–8. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `runController(async () => NextResponse.json(await getStudentSignupOptions(), { headers: { "Cache-Control": "no-store" } }))`

Returns:

- L7: `runController(async () => NextResponse.json(await getStudentSignupOptions(), { headers: { "Cache-Control": "no-store" } }))`

### anonymous@7:24

Source lines 7–7; nested in `GET`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `NextResponse.json(await getStudentSignupOptions(), { headers: { "Cache-Control": "no-store" } })`
- L7: `getStudentSignupOptions()`

Returns:

- L7: `NextResponse.json(await getStudentSignupOptions(), { headers: { "Cache-Control": "no-store" } })`

## src/app/api/signup/student/resend/route.ts

[Open source](../../../../src/app/api/signup/student/resend/route.ts) · 12 lines · server or shared module

Dependencies: `next/server`, `@/lib/controller-helpers`, `@/services/auth/signup-otp/resend-signup-otp`.

### POST

Source lines 6–11. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `runController(async () => { const { pendingId } = await readJsonBody<{ pendingId: string }>(request); return NextResponse.json(await resendSignupOtp(pendingId)); })`

Returns:

- L7: `runController(async () => { const { pendingId } = await readJsonBody<{ pendingId: string }>(request); return NextResponse.json(await resendSignupOtp(pendingId)); })`

### anonymous@7:24

Source lines 7–10; nested in `POST`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L8: `readJsonBody<{ pendingId: string }>(request)`
- L9: `NextResponse.json(await resendSignupOtp(pendingId))`
- L9: `resendSignupOtp(pendingId)`

Returns:

- L9: `NextResponse.json(await resendSignupOtp(pendingId))`

## src/app/api/signup/student/start/route.ts

[Open source](../../../../src/app/api/signup/student/start/route.ts) · 12 lines · server or shared module

Dependencies: `next/server`, `@/lib/controller-helpers`, `@/services/auth/student-signup/start-student-signup`.

### POST

Source lines 6–11. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `runController(async () => { const body = await readJsonBody<StartStudentSignupInput>(request); return NextResponse.json(await startStudentSignup(body), { status: 201 }); })`

Returns:

- L7: `runController(async () => { const body = await readJsonBody<StartStudentSignupInput>(request); return NextResponse.json(await startStudentSignup(body), { status: 201 }); })`

### anonymous@7:24

Source lines 7–10; nested in `POST`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L8: `readJsonBody<StartStudentSignupInput>(request)`
- L9: `NextResponse.json(await startStudentSignup(body), { status: 201 })`
- L9: `startStudentSignup(body)`

Returns:

- L9: `NextResponse.json(await startStudentSignup(body), { status: 201 })`

## src/app/api/signup/student/verify/route.ts

[Open source](../../../../src/app/api/signup/student/verify/route.ts) · 13 lines · server or shared module

Dependencies: `next/server`, `@/lib/controller-helpers`, `@/services/auth/student-signup/verify-student-signup`.

### POST

Source lines 6–12. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `runController(async () => { const { pendingId, code } = await readJsonBody<{ pendingId: string; code: string }>(request); const { email } = await verifyStudentSignup(pendingId, code); return NextResponse.json({ email }); // no user id / no secrets: the browser then signs in normally })`

Returns:

- L7: `runController(async () => { const { pendingId, code } = await readJsonBody<{ pendingId: string; code: string }>(request); const { email } = await verifyStudentSignup(pendingId, code); return NextResponse.json({ email }); // no user id / no secrets: the browser then signs in normally })`

### anonymous@7:24

Source lines 7–11; nested in `POST`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L8: `readJsonBody<{ pendingId: string; code: string }>(request)`
- L9: `verifyStudentSignup(pendingId, code)`
- L10: `NextResponse.json({ email })`

Returns:

- L10: `NextResponse.json({ email })`

## src/app/api/speech/token/route.ts

[Open source](../../../../src/app/api/speech/token/route.ts) · 18 lines · server or shared module

Dependencies: `@/services/productivity-layer/auth`, `@/services/productivity-layer/validation`, `@/services/productivity-layer/assistant/http`, `@/services/speech/assemblyai`, `@/services/e-learning/student/stewart/rate-limit`, `@/lib/service-error`.

### POST

Source lines 8–17. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `respond(async () => { checkOrigin(request); const user = await requireProductivityUser(); const input = await body(request, 1024); if (Object.keys(input).length) throw badRequest("Voice sessions do not accept client configuration or audio."); enforceRateLimit(`speech-token:${user.id}`, { limit: 4, windowMs: 600000 }); return createSpeechToken(); })`

Returns:

- L9: `respond(async () => { checkOrigin(request); const user = await requireProductivityUser(); const input = await body(request, 1024); if (Object.keys(input).length) throw badRequest("Voice sessions do not accept client configuration or audio."); enforceRateLimit(`speech-token:${user.id}`, { limit: 4, windowMs: 600000 }); return createSpeechToken(); })`

### anonymous@9:18

Source lines 9–16; nested in `POST`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L13: `Object.keys(input).length` → `throw badRequest("Voice sessions do not accept client configuration or audio.");`
- L13: throws `badRequest("Voice sessions do not accept client configuration or audio.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `checkOrigin(request)`
- L11: `requireProductivityUser()`
- L12: `body(request, 1024)`
- L13: `Object.keys(input)`
- L13: `badRequest("Voice sessions do not accept client configuration or audio.")`
- L14: `enforceRateLimit(`speech-token:${user.id}`, { limit: 4, windowMs: 600000 })`
- L15: `createSpeechToken()`

Returns:

- L15: `createSpeechToken()`

## src/app/api/speech/usage/route.ts

[Open source](../../../../src/app/api/speech/usage/route.ts) · 18 lines · server or shared module

Dependencies: `@/services/productivity-layer/auth`, `@/services/productivity-layer/validation`, `@/services/productivity-layer/assistant/http`, `@/services/e-learning/student/stewart/rate-limit`, `@/lib/service-error`.

### POST

Source lines 7–17. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L8: `respond(async () => { checkOrigin(request); const user = await requireProductivityUser(), input = await body(request, 1024); enforceRateLimit(`speech-usage:${user.id}`, { limit: 20, windowMs: 600000 }); if (typeof input.sessionId !== "string" \|\| !/^[a-f0-9-]{36}$/i.test(input.sessionId) \|\| !["completed", "cancelled", "error"].includes(String(input.status)) \|\| !Number.isInteger(input.durationSecond`

Returns:

- L8: `respond(async () => { checkOrigin(request); const user = await requireProductivityUser(), input = await body(request, 1024); enforceRateLimit(`speech-usage:${user.id}`, { limit: 20, windowMs: 600000 }); if (typeof input.sessionId !== "string" \|\| !/^[a-f0-9-]{36}$/i.test(input.sessionId) \|\| !["completed", "cancelled", "error"].includes(String(input.status)) \|\| !Number.isInteger(input.durationSeconds) \|\| Number(input.durationSeconds) < 0 \|\| Number(input.durationSeconds) > 360) throw badRequest("In`

### anonymous@8:18

Source lines 8–16; nested in `POST`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L12: `typeof input.sessionId !== "string" || !/^[a-f0-9-]{36}$/i.test(input.sessionId) || !["completed", "cancelled", "error"].includes(String(input.status)) || !Number.isInteger(input.durationSeconds) || Number(input.durationSeconds) < 0 || Number(input.durationSeconds) > 360` → `throw badRequest("Invalid voice session usage.");`
- L12: throws `badRequest("Invalid voice session usage.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `checkOrigin(request)`
- L10: `requireProductivityUser()`
- L10: `body(request, 1024)`
- L11: `enforceRateLimit(`speech-usage:${user.id}`, { limit: 20, windowMs: 600000 })`
- L12: `/^[a-f0-9-]{36}$/i.test(input.sessionId)`
- L12: `["completed", "cancelled", "error"].includes(String(input.status))`
- L12: `String(input.status)`
- L12: `Number.isInteger(input.durationSeconds)`
- L12: `Number(input.durationSeconds)`
- L12: `Number(input.durationSeconds)`
- L12: `badRequest("Invalid voice session usage.")`
- L14: `console.info("[speech] Session ended", { userId: user.id, sessionId: input.sessionId, durationSeconds: input.durationSeconds, status: input.status })`

Returns:

- L15: `{ recorded: true }`

## src/app/api/webhooks/ai-ingest/route.ts

[Open source](../../../../src/app/api/webhooks/ai-ingest/route.ts) · 42 lines · server or shared module

Dependencies: `node:crypto`, `next/server`, `@/services/e-learning/ai-ingest/ingest-material`.

### digest

Source lines 16–16. Synchronous function; may return a Promise.

Inputs: `s: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `createHash("sha256").update(s).digest()`
- L16: `createHash("sha256").update(s)`
- L16: `createHash("sha256")`

Returns:

- L16: `createHash("sha256").update(s).digest()`

### authorized

Source lines 18–23. Synchronous function; may return a Promise.

Inputs: `req: Request`, `secret: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `req.headers.get("authorization")`
- L20: `header.startsWith("Bearer ")`
- L20: `header.slice(7).trim()`
- L20: `header.slice(7)`
- L22: `timingSafeEqual(digest(token), digest(secret))`
- L22: `digest(token)`
- L22: `digest(secret)`

Returns:

- L22: `token.length > 0 && timingSafeEqual(digest(token), digest(secret))`

### POST

Source lines 25–41. Async function.

Inputs: `req: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L27: `!secret` → `return NextResponse.json({ error: "AI ingestion callbacks aren't configured." }, { status: 503, headers: noStore });`
- L28: `!authorized(req, secret)` → `return NextResponse.json({ error: "Unauthorized." }, { status: 401, headers: noStore });`
- L31: `!body` → `return NextResponse.json({ error: "Expected { document_id, status: \"ingested\" | \"failed\", chunk_count?, error? }." }, { status: 400, headers: noStore });`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `process.env.AI_SERVICE_CALLBACK_SECRET?.trim()`
- L27: `NextResponse.json({ error: "AI ingestion callbacks aren't configured." }, { status: 503, headers: noStore })`
- L28: `authorized(req, secret)`
- L28: `NextResponse.json({ error: "Unauthorized." }, { status: 401, headers: noStore })`
- L30: `parseIngestCallback(await req.json().catch(() => null))`
- L30: `req.json().catch(() => null)`
- L30: `req.json()`
- L31: `NextResponse.json({ error: "Expected { document_id, status: \"ingested\" \| \"failed\", chunk_count?, error? }." }, { status: 400, headers: noStore })`
- L34: `recordIngestCallback(body)`
- L36: `NextResponse.json({ ok: true, ...(found ? {} : { ignored: "unknown document_id" }) }, { headers: noStore })`
- L38: `console.error("[ai-ingest callback] database update failed", { documentId: body.document_id })`
- L39: `NextResponse.json({ error: "Couldn't record the status. Please retry." }, { status: 500, headers: noStore })`

Returns:

- L27: `NextResponse.json({ error: "AI ingestion callbacks aren't configured." }, { status: 503, headers: noStore })`
- L28: `NextResponse.json({ error: "Unauthorized." }, { status: 401, headers: noStore })`
- L31: `NextResponse.json({ error: "Expected { document_id, status: \"ingested\" \| \"failed\", chunk_count?, error? }." }, { status: 400, headers: noStore })`
- L36: `NextResponse.json({ ok: true, ...(found ? {} : { ignored: "unknown document_id" }) }, { headers: noStore })`
- L39: `NextResponse.json({ error: "Couldn't record the status. Please retry." }, { status: 500, headers: noStore })`

### anonymous@30:59

Source lines 30–30; nested in `POST`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L30: `null`

## src/app/api/webhooks/tutor/questions/route.ts

[Open source](../../../../src/app/api/webhooks/tutor/questions/route.ts) · 6 lines · server or shared module

Dependencies: `@/services/e-learning/revision-questions/handler`.

### POST

Source lines 5–5. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L5: `handleRevisionWebhook(request)`

Returns:

- L5: `handleRevisionWebhook(request)`

## src/components/scroll/JumpToLatest.tsx

[Open source](../../../../../src/components/scroll/JumpToLatest.tsx) · 6 lines · client component module

Dependencies: `lucide-react`.

### JumpToLatest

Source lines 3–5. Synchronous function; may return a Promise.

Inputs: `{ onClick, label = "Jump to latest transcription", className = "" }: { onClick: () => void; label?: string; className?: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L4: `<button type="button" onClick={onClick} aria-label={label} title={label} className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-white text-blue-700 shadow-sm transition hover:bg-blue-50 active:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${className}`}><ArrowDown size={16} aria-hidden /></button>`

## src/components/scroll/useFollowLatest.ts

[Open source](../../../../../src/components/scroll/useFollowLatest.ts) · 47 lines · client component module

Dependencies: `react`.

### useFollowLatest

Source lines 5–46. Synchronous function; may return a Promise.

Inputs: `contextKey:string`, `threshold=32`.

Source comment: * Follow growing content without stealing the reader's position. Works with textareas and logs.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L6: `useRef<T>(null)`
- L7: `useRef(true)`
- L7: `useRef(0)`
- L7: `useRef<number\|null>(null)`
- L8: `useState(false)`
- L9: `useCallback(()=>{following.current=false;setPaused(true);if(frame.current!==null){cancelAnimationFrame(frame.current);frame.current=null;}},[])`
- L10: `useCallback((smooth=false)=>{ following.current=true;setPaused(false); const node=ref.current;if(!node)return; const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches; node.scrollTo({top:node.scrollHeight,behavior:smooth&&!reduced?"smooth":"instant"}); lastTop.current=node.scrollTop; },[])`
- L17: `useCallback(()=>{ if(!following.current\|\|frame.current!==null)return; frame.current=requestAnimationFrame(()=>{frame.current=null;if(following.current)follow();}); },[follow])`
- L21: `useLayoutEffect(()=>{following.current=true;schedule();},[contextKey,schedule])`
- L23: `useLayoutEffect(()=>{schedule();})`
- L24: `useEffect(()=>{ const node=ref.current;if(!node)return; const onScroll=()=>{ const nearBottom=node.scrollHeight-node.clientHeight-node.scrollTop<=threshold; if(nearBottom){following.current=true;setPaused(false);} else if(node.scrollTop<lastTop.current-1)pause(); lastTop.current=node.scrollTop; }; const wheel=(event:WheelEvent)=>{if(event.deltaY<0)pause();}; let touchY:number\|null=null; const touc`

Returns:

- L45: `{ref,paused,pause,follow}`

### anonymous@9:26

Source lines 9–9; nested in `useFollowLatest`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L9: `frame.current!==null` → `{cancelAnimationFrame(frame.current);frame.current=null;}`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `setPaused(true)`
- L9: `cancelAnimationFrame(frame.current)`

### anonymous@10:27

Source lines 10–16; nested in `useFollowLatest`. Synchronous function; may return a Promise.

Inputs: `smooth=false`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L12: `!node` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `setPaused(false)`
- L13: `window.matchMedia?.("(prefers-reduced-motion: reduce)")`
- L14: `node.scrollTo({top:node.scrollHeight,behavior:smooth&&!reduced?"smooth":"instant"})`

Returns:

- L12: `(void)`

### anonymous@17:29

Source lines 17–20; nested in `useFollowLatest`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L18: `!following.current||frame.current!==null` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `requestAnimationFrame(()=>{frame.current=null;if(following.current)follow();})`

Returns:

- L18: `(void)`

### anonymous@19:39

Source lines 19–19; nested in `anonymous@17:29`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L19: `following.current` → `follow();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `follow()`

### anonymous@21:18

Source lines 21–21; nested in `useFollowLatest`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L21: `schedule()`

### anonymous@23:18

Source lines 23–23; nested in `useFollowLatest`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `schedule()`

### anonymous@24:12

Source lines 24–44; nested in `useFollowLatest`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L25: `!node` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L37: `node.addEventListener("scroll",onScroll,{passive:true})`
- L37: `node.addEventListener("wheel",wheel,{passive:true})`
- L37: `node.addEventListener("touchstart",touchStart,{passive:true})`
- L37: `node.addEventListener("touchmove",touchMove,{passive:true})`
- L37: `node.addEventListener("keydown",keydown)`
- L38: `mutation.observe(node,{childList:true,subtree:true,characterData:true})`
- L39: `resize.observe(node)`
- L41: `observeChildren()`
- L42: `children.observe(node,{childList:true})`

Returns:

- L25: `(void)`
- L43: `()=>{mutation.disconnect();children.disconnect();resize.disconnect();node.removeEventListener("scroll",onScroll);node.removeEventListener("wheel",wheel);node.removeEventListener("touchstart",touchStart);node.removeEventListener("touchmove",touchMove);node.removeEventListener("keydown",keydown);if(frame.current!==null){cancelAnimationFrame(frame.current);frame.current=null;}}`

### onScroll

Source lines 26–31; nested in `anonymous@24:12`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L28: `nearBottom` → `{following.current=true;setPaused(false);}`
- L29: `node.scrollTop<lastTop.current-1` → `pause();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L28: `setPaused(false)`
- L29: `pause()`

### wheel

Source lines 32–32; nested in `anonymous@24:12`. Synchronous function; may return a Promise.

Inputs: `event:WheelEvent`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L32: `event.deltaY<0` → `pause();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `pause()`

### touchStart

Source lines 34–34; nested in `anonymous@24:12`. Synchronous function; may return a Promise.

Inputs: `event:TouchEvent`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### touchMove

Source lines 35–35; nested in `anonymous@24:12`. Synchronous function; may return a Promise.

Inputs: `event:TouchEvent`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L35: `y!==undefined&&touchY!==null&&y>touchY+2` → `pause();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `pause()`

### keydown

Source lines 36–36; nested in `anonymous@24:12`. Synchronous function; may return a Promise.

Inputs: `event:KeyboardEvent`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L36: `["ArrowUp","PageUp","Home"].includes(event.key)` → `pause();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L36: `["ArrowUp","PageUp","Home"].includes(event.key)`
- L36: `pause()`

### observeChildren

Source lines 41–41; nested in `anonymous@24:12`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `resize.disconnect()`
- L41: `resize.observe(node)`
- L41: `resize.observe(child)`

### anonymous@43:9

Source lines 43–43; nested in `anonymous@24:12`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L43: `frame.current!==null` → `{cancelAnimationFrame(frame.current);frame.current=null;}`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L43: `mutation.disconnect()`
- L43: `children.disconnect()`
- L43: `resize.disconnect()`
- L43: `node.removeEventListener("scroll",onScroll)`
- L43: `node.removeEventListener("wheel",wheel)`
- L43: `node.removeEventListener("touchstart",touchStart)`
- L43: `node.removeEventListener("touchmove",touchMove)`
- L43: `node.removeEventListener("keydown",keydown)`
- L43: `cancelAnimationFrame(frame.current)`

## src/components/voice/VoiceInputControls.tsx

[Open source](../../../../../src/components/voice/VoiceInputControls.tsx) · 17 lines · client component module

Dependencies: `lucide-react`, `./useSpeechToText`.

### VoiceInputControls

Source lines 4–10. Synchronous function; may return a Promise.

Inputs: `{speech,disabled}:{speech:SpeechInput;disabled:boolean}`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L7: `<><button type="button" aria-label={label} title={label} aria-pressed={recording} disabled={disabled\|\|busy} onClick={recording?speech.stop:speech.start} className={`flex h-10 w-9 shrink-0 items-center justify-center rounded-xl border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50 ${recording?"border-red-300 bg-red-50 text-red-700":"border-gray-300 bg-white text-gray-700 hover:border-blue-400 hover:text-blue-800"}`}> {busy?<Loader2 size={`

### VoiceInputStatus

Source lines 11–16. Synchronous function; may return a Promise.

Inputs: `{speech,recipient="the assistant"}:{speech:SpeechInput;recipient?:string}`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L12: `<div className="mt-1 text-[11px] text-gray-600" aria-live="polite"> {speech.phase==="recording"?<span className="text-red-700">● Listening · {speech.seconds}s · Stop to review and send.</span>:speech.phase==="connecting"?"Connecting microphone…":speech.phase==="transcribing"?"Finalizing your words…":speech.error?<span role="alert" className="text-red-800">{speech.error} Press the microphone to retry.</span>:speech.notice\|\|`Review your words before sending to ${recipient}.`} {speech.active&&<butt`

## src/components/voice/useSpeechToText.ts

[Open source](../../../../../src/components/voice/useSpeechToText.ts) · 24 lines · client component module

Dependencies: `react`, `@/lib/speech/session`.

### useSpeechToText

Source lines 4–22. Synchronous function; may return a Promise.

Inputs: `{value,onChange,contextKey,disabled,maxChars}:{value:string;onChange:(value:string)=>void;contextKey:string;disabled:boolean;maxChars:number}`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L5: `useState<VoicePhase>("idle")`
- L5: `useState<string\|null>(null)`
- L5: `useState<string\|null>(null)`
- L5: `useState(0)`
- L6: `useState(contextKey)`
- L7: `useRef<VoiceSession\|null>(null)`
- L7: `useRef({value,onChange,contextKey})`
- L8: `useEffect(()=>{latest.current={value,onChange,contextKey};},[value,onChange,contextKey])`
- L9: `useEffect(()=>()=>{const old=session.current;session.current=null;old?.dispose();},[contextKey])`
- L10: `useEffect(()=>{if(disabled)session.current?.cancel();},[disabled])`
- L11: `useCallback((next:string)=>{latest.current.value=next;session.current?.edit(next);latest.current.onChange(next);},[])`
- L12: `useCallback(()=>{ if(disabled\|\|session.current?.active)return; session.current?.dispose();setVoiceKey(latest.current.contextKey);setError(null);setNotice(null);setSeconds(0); const view=latest.current.contextKey; const current=new VoiceSession(latest.current.value,{onPhase:p=>{if(session.current===current)setPhase(p);},onText:text=>{if(session.current===current&&latest.current.contextKey===view){l`
- L19: `useCallback(()=>session.current?.stop(),[])`
- L19: `useCallback(()=>session.current?.cancel(),[])`

Returns:

- L21: `{phase:visiblePhase,error:voiceKey===contextKey?error:null,notice:voiceKey===contextKey?notice:null,seconds:voiceKey===contextKey?seconds:0,active:visiblePhase==="connecting"\|\|visiblePhase==="recording"\|\|visiblePhase==="transcribing",start,stop,cancel,edit}`

### anonymous@8:12

Source lines 8–8; nested in `useSpeechToText`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@9:12

Source lines 9–9; nested in `useSpeechToText`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L9: `()=>{const old=session.current;session.current=null;old?.dispose();}`

### anonymous@9:16

Source lines 9–9; nested in `anonymous@9:12`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `old?.dispose()`

### anonymous@10:12

Source lines 10–10; nested in `useSpeechToText`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L10: `disabled` → `session.current?.cancel();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `session.current?.cancel()`

### anonymous@11:25

Source lines 11–11; nested in `useSpeechToText`. Synchronous function; may return a Promise.

Inputs: `next:string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `session.current?.edit(next)`
- L11: `latest.current.onChange(next)`

### anonymous@12:26

Source lines 12–18; nested in `useSpeechToText`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L13: `disabled||session.current?.active` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `session.current?.dispose()`
- L14: `setVoiceKey(latest.current.contextKey)`
- L14: `setError(null)`
- L14: `setNotice(null)`
- L14: `setSeconds(0)`
- L17: `current.start()`

Returns:

- L13: `(void)`

### onPhase

Source lines 16–16; nested in `anonymous@12:26`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L16: `session.current===current` → `setPhase(p);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `setPhase(p)`

### onText

Source lines 16–16; nested in `anonymous@12:26`. Synchronous function; may return a Promise.

Inputs: `text`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L16: `session.current===current&&latest.current.contextKey===view` → `{latest.current.value=text;latest.current.onChange(text);}`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `latest.current.onChange(text)`

### anonymous@19:25

Source lines 19–19; nested in `useSpeechToText`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `session.current?.stop()`

Returns:

- L19: `session.current?.stop()`

### anonymous@19:82

Source lines 19–19; nested in `useSpeechToText`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `session.current?.cancel()`

Returns:

- L19: `session.current?.cancel()`

## src/lib/account-domains.ts

[Open source](../../../../src/lib/account-domains.ts) · 80 lines · server or shared module

### getAccountType

Source lines 37–39. Synchronous function; may return a Promise.

Inputs: `role: AccountTypeRole`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `ACCOUNT_TYPES.find((accountType) => accountType.role === role)`

Returns:

- L38: `ACCOUNT_TYPES.find((accountType) => accountType.role === role)!`

### anonymous@38:29

Source lines 38–38; nested in `getAccountType`. Synchronous function; may return a Promise.

Inputs: `accountType`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L38: `accountType.role === role`

### buildEmail

Source lines 46–48. Synchronous function; may return a Promise.

Inputs: `localPart: string`, `role: AccountTypeRole`.

Source comment: Builds the full email address from a local part + selected account type,
e.g. buildEmail("marvelousifezue31", "student") ->
"marvelousifezue31@stu.cu.edu.ng". Lower-cased, matching how every email
is stored/compared elsewhere in this app (see src/auth.ts,
src/app/api/register/route.ts).

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L47: ``${localPart.trim()}@${getAccountType(role).domain}`.toLowerCase()`
- L47: `localPart.trim()`
- L47: `getAccountType(role)`

Returns:

- L47: ``${localPart.trim()}@${getAccountType(role).domain}`.toLowerCase()`

### accountTypeForEmail

Source lines 54–58. Synchronous function; may return a Promise.

Inputs: `email: string`.

Source comment: The reverse lookup used server-side (src/app/api/register/route.ts) to
figure out which account type an already-built email's domain matches,
if any — an arbitrary email (e.g. a Gmail address used for Google
sign-up) simply won't match anything here, which is fine.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L55: `email.trim().toLowerCase()`
- L55: `email.trim()`
- L56: `ACCOUNT_TYPES.find((accountType) => lower.endsWith(`@${accountType.domain.toLowerCase()}`))`

Returns:

- L57: `match?.role ?? null`

### anonymous@56:36

Source lines 56–56; nested in `accountTypeForEmail`. Synchronous function; may return a Promise.

Inputs: `accountType`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L56: `lower.endsWith(`@${accountType.domain.toLowerCase()}`)`
- L56: `accountType.domain.toLowerCase()`

Returns:

- L56: `lower.endsWith(`@${accountType.domain.toLowerCase()}`)`

### isValidLocalPart

Source lines 69–71. Synchronous function; may return a Promise.

Inputs: `localPart: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L70: `LOCAL_PART_RE.test(localPart.trim())`
- L70: `localPart.trim()`

Returns:

- L70: `LOCAL_PART_RE.test(localPart.trim())`

### isEmailForRole

Source lines 74–79. Synchronous function; may return a Promise.

Inputs: `email: string`, `role: AccountTypeRole`.

Source comment: True only when `email` is exactly "<local>@<the domain of that role>" (case-insensitive).

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L77: `at <= 0` → `return false;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L75: `email.trim().toLowerCase()`
- L75: `email.trim()`
- L76: `lower.lastIndexOf("@")`
- L78: `lower.slice(at + 1)`
- L78: `getAccountType(role).domain.toLowerCase()`
- L78: `getAccountType(role)`
- L78: `isValidLocalPart(lower.slice(0, at))`
- L78: `lower.slice(0, at)`

Returns:

- L77: `false`
- L78: `lower.slice(at + 1) === getAccountType(role).domain.toLowerCase() && isValidLocalPart(lower.slice(0, at))`

## src/auth.ts

[Open source](../../../../../src/auth.ts) · 240 lines · server or shared module

Dependencies: `next-auth`, `next-auth/providers/credentials`, `next-auth/providers/google`, `bcryptjs`, `@/lib/database/prisma`, `@/lib/admin-identity`, `@/lib/account-domains`, `@/services/auth/student-signup/google-signup-token`, `@/lib/dev-login`, `@/lib/dev-login-policy`.

### authorize

Source lines 68–110. Async function.

Inputs: `credentials`.

Source comment: Called by NextAuth whenever someone submits the credentials form
(from our /login page, via signIn("credentials", {...})).
Return the user object to log them in, or `null` to reject.

Direct database API call sites: **1** (`prisma.user.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L70: `!credentials?.email || !credentials?.password` → `{ return null; }`
- L84: `!user` → `{ return null; }`
- L91: `!user.password` → `{ return null; }`
- L99: `!passwordMatch` → `{ return null; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L75: `(credentials.email as string).trim().toLowerCase()`
- L75: `(credentials.email as string).trim()`
- L79: `prisma.user.findUnique({ where: { email }, })`
- L97: `bcrypt.compare(password, user.password)`

Returns:

- L71: `null`
- L85: `null`
- L92: `null`
- L100: `null`
- L105: `{ id: user.id, email: user.email, name: `${user.firstName} ${user.lastName}`, }`

### jwt

Source lines 139–193. Async function.

Inputs: `{ token, user, account }`.

Source comment: Runs whenever a JWT is created or updated (on sign in, and on every
subsequent request that reads the session). We use it to load fresh
user data from the database and stash it on the token, so the token
carries the *current* name/email/role rather than a stale snapshot
from sign-in time.
Note: this only re-queries the database on the initial sign-in call
(when `user` is defined) — not on every single request — so a role
change made directly in the database won't take effect for an
already-signed-in user until their session JWT is re-issued (next
sign-in, or after maxAge expires). That's an intentional trade-off:
re-querying Prisma on every request that touches the session would
add a database round trip to pages that don't need one.

Direct database API call sites: **3** (`prisma.user.findUnique`, `prisma.user.findUnique`, `prisma.user.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L140: `account?.provider === DEV_LOGIN_PROVIDER_ID` → `token.devLogin = true;`
- L141: `token.devLogin` → `{ // Recheck on every session read, not only at login. NextAuth invalidates // a JWT session when this callback throws. The proxy also checks the // marker, so a dev cookie cannot open protected pages in production. requireDevLoginSetup(); if (!corePrismaMatchesCurrentEnvironment()) throw new Error("DevLoginRestart"); const student = await prisma.user.findUnique({ where: { id: user?.id || token.id`
- L146: `!corePrismaMatchesCurrentEnvironment()` → `throw new Error("DevLoginRestart");`
- L146: throws `new Error("DevLoginRestart")`
- L148: `!isDedicatedTestStudent(student)` → `throw new Error("DevLoginStudentInvalid");`
- L148: throws `new Error("DevLoginStudentInvalid")`
- L156: `user?.email` → `{ const dbUser = await prisma.user.findUnique({ where: { email: user.email.toLowerCase(), }, select: { id: true, email: true, firstName: true, lastName: true, role: true, isAdmin: true, }, }); if (dbUser) { token.id = dbUser.id; token.email = dbUser.email; token.name = `${dbUser.firstName} ${dbUser.lastName}`; // Kept separately from `name` (which is "First Last") so the UI // can greet someone by`
- L171: `dbUser` → `{ token.id = dbUser.id; token.email = dbUser.email; token.name = `${dbUser.firstName} ${dbUser.lastName}`; // Kept separately from `name` (which is "First Last") so the UI // can greet someone by first name alone without string-splitting. token.firstName = dbUser.firstName; // Drives the role-based home-route redirect in src/proxy.ts. token.role = dbUser.role; // Marketplace admin access — indepen`
- L187: `isAdminEmail(dbUser.email) && !dbUser.isAdmin` → `{ await prisma.user.update({ where: { id: dbUser.id }, data: { isAdmin: true } }); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L145: `requireDevLoginSetup()`
- L146: `corePrismaMatchesCurrentEnvironment()`
- L147: `prisma.user.findUnique({ where: { id: user?.id \|\| token.id } })`
- L148: `isDedicatedTestStudent(student)`
- L157: `prisma.user.findUnique({ where: { email: user.email.toLowerCase(), }, select: { id: true, email: true, firstName: true, lastName: true, role: true, isAdmin: true, }, })`
- L159: `user.email.toLowerCase()`
- L184: `isAdminEmail(dbUser.email)`
- L187: `isAdminEmail(dbUser.email)`
- L188: `prisma.user.update({ where: { id: dbUser.id }, data: { isAdmin: true } })`

Returns:

- L152: `token`
- L192: `token`

### session

Source lines 199–211. Async function.

Inputs: `{ session, token }`.

Source comment: Runs whenever the session is checked (e.g. useSession() on the
client, or getServerSession() on the server). Copies the fields we
stored on the JWT into the `session.user` object so the rest of the
app can read them.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L200: `session.user` → `{ session.user.id = token.id as string; session.user.email = token.email as string; session.user.name = token.name as string; session.user.firstName = token.firstName as string; session.user.role = token.role; // Derived from the server-signed token's email as well, so sessions that // pre-date this rule pick it up without a fresh sign-in. session.user.isAdmin = token.devLogin ? false : (token.isA`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L208: `isAdminEmail(token.email)`

Returns:

- L210: `session`

### signIn

Source lines 216–237. Async function.

Inputs: `{ user, account, profile }`.

Source comment: Runs right before a sign-in is completed. We use it to auto-create a
`User` row the first time someone signs in with Google, since Google
accounts never go through our /api/register endpoint.

Direct database API call sites: **1** (`prisma.user.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L217: `account?.provider === "google"` → `{ const email = user.email?.trim().toLowerCase(); if (!email) return false; // reject sign-in if Google didn't give us an email // Only an email Google itself has verified counts as an identity. if ((profile as { email_verified?: boolean } | undefined)?.email_verified === false) return "/signup?error=google_unverified"; const existingUser = await prisma.user.findUnique({ where: { email }, select: `
- L219: `!email` → `return false;`
- L221: `(profile as { email_verified?: boolean } | undefined)?.email_verified === false` → `return "/signup?error=google_unverified";`
- L224: `existingUser` → `return true;`
- L229: `!isEmailForRole(email, "student")` → `return "/signup?error=google_domain";`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L218: `user.email?.trim().toLowerCase()`
- L218: `user.email?.trim()`
- L223: `prisma.user.findUnique({ where: { email }, select: { id: true } })`
- L229: `isEmailForRole(email, "student")`
- L230: `user.name?.trim().split(/\s+/)`
- L230: `user.name?.trim()`
- L231: `createGoogleSignupToken({ email, firstName: nameParts[0] ?? "", lastName: nameParts.slice(1).join(" ") })`
- L231: `nameParts.slice(1).join(" ")`
- L231: `nameParts.slice(1)`
- L232: `encodeURIComponent(token)`

Returns:

- L219: `false`
- L221: `"/signup?error=google_unverified"`
- L224: `true`
- L229: `"/signup?error=google_domain"`
- L232: ``/signup?google=${encodeURIComponent(token)}``
- L236: `true`

## src/lib/course-materials/config.ts

[Open source](../../../../src/lib/course-materials/config.ts) · 55 lines · server or shared module

### extensionOf

Source lines 30–30. Synchronous function; may return a Promise.

Inputs: `name: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L30: `name.split(".")`
- L30: `name.split(".").pop()!.toLowerCase()`
- L30: `name.split(".").pop()`
- L30: `name.split(".")`

Returns:

- L30: `(name.split(".").length > 1 ? name.split(".").pop()!.toLowerCase() : "")`

### checkFileMeta

Source lines 33–40. Synchronous function; may return a Promise.

Inputs: `name: string`, `size: number`, `mimeType?: string`.

Source comment: Returns an error message, or null when the file's metadata is acceptable.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L34: `!name.trim()` → `return "Choose a file to upload.";`
- L35: `!Number.isFinite(size) || size <= 0` → `return "That file is empty.";`
- L36: `size > MAX_MATERIAL_BYTES` → `return `That file is too large. The maximum is ${MAX_MATERIAL_MB} MB per file.`;`
- L37: `!(ALLOWED_EXTENSIONS as readonly string[]).includes(extensionOf(name))` → `return `That file type isn't supported. Allowed: PDF, DOCX, PPTX, ZIP.`;`
- L38: `mimeType !== undefined && !ALLOWED_TYPES[extensionOf(name)].includes(mimeType)` → `return "That file's type doesn't match its extension. Allowed: PDF, DOCX, PPTX, ZIP.";`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `name.trim()`
- L35: `Number.isFinite(size)`
- L37: `(ALLOWED_EXTENSIONS as readonly string[]).includes(extensionOf(name))`
- L37: `extensionOf(name)`
- L38: `ALLOWED_TYPES[extensionOf(name)].includes(mimeType)`
- L38: `extensionOf(name)`

Returns:

- L34: `"Choose a file to upload."`
- L35: `"That file is empty."`
- L36: ``That file is too large. The maximum is ${MAX_MATERIAL_MB} MB per file.``
- L37: ``That file type isn't supported. Allowed: PDF, DOCX, PPTX, ZIP.``
- L38: `"That file's type doesn't match its extension. Allowed: PDF, DOCX, PPTX, ZIP."`
- L39: `null`

### safeFileName

Source lines 42–46. Synchronous function; may return a Promise.

Inputs: `name: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L43: `extensionOf(name)`
- L44: `name.slice(0, name.length - (ext ? ext.length + 1 : 0)).normalize("NFKD").replace(/[^\w.\- ]+/g, "").trim().replace(/\s+/g, "-").slice(0, 80)`
- L44: `name.slice(0, name.length - (ext ? ext.length + 1 : 0)).normalize("NFKD").replace(/[^\w.\- ]+/g, "").trim().replace(/\s+/g, "-")`
- L44: `name.slice(0, name.length - (ext ? ext.length + 1 : 0)).normalize("NFKD").replace(/[^\w.\- ]+/g, "").trim()`
- L44: `name.slice(0, name.length - (ext ? ext.length + 1 : 0)).normalize("NFKD").replace(/[^\w.\- ]+/g, "")`
- L44: `name.slice(0, name.length - (ext ? ext.length + 1 : 0)).normalize("NFKD")`
- L44: `name.slice(0, name.length - (ext ? ext.length + 1 : 0))`

Returns:

- L45: `ext ? `${base}.${ext}` : base`

### weeksInSemester

Source lines 49–52. Synchronous function; may return a Promise.

Inputs: `start: Date`, `end: Date`.

Source comment: Weeks in a semester, from its own start/end dates — never a hard-coded "14 weeks".

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L50: `Math.max(1, Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1)`
- L50: `Math.round((end.getTime() - start.getTime()) / 86_400_000)`
- L50: `end.getTime()`
- L50: `start.getTime()`
- L51: `Math.ceil(days / 7)`

Returns:

- L51: `Math.ceil(days / 7)`

### weekRangeLabel

Source lines 54–54. Synchronous function; may return a Promise.

Inputs: `start: number`, `end: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L54: `(start === end ? `Week ${start}` : `Weeks ${start}–${end}`)`

## src/lib/cron-auth.ts

[Open source](../../../../src/lib/cron-auth.ts) · 30 lines · server or shared module

Dependencies: `next/server`.

### requireCronSecret

Source lines 14–29. Synchronous function; may return a Promise.

Inputs: `request: NextRequest`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L16: `!expected` → `{ // Refuse to run rather than silently allow every caller through if the // secret was never configured — a misconfigured deploy should fail // loudly here, not quietly skip auth. return NextResponse.json({ error: "CRON_SECRET is not configured." }, { status: 500 }); }`
- L24: `authHeader !== `Bearer ${expected}`` → `{ return NextResponse.json({ error: "Unauthorized." }, { status: 401 }); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `NextResponse.json({ error: "CRON_SECRET is not configured." }, { status: 500 })`
- L23: `request.headers.get("authorization")`
- L25: `NextResponse.json({ error: "Unauthorized." }, { status: 401 })`

Returns:

- L20: `NextResponse.json({ error: "CRON_SECRET is not configured." }, { status: 500 })`
- L25: `NextResponse.json({ error: "Unauthorized." }, { status: 401 })`
- L28: `null`

## src/lib/database/availability.ts

[Open source](../../../../../src/lib/database/availability.ts) · 9 lines · server or shared module

### isDatabaseUnavailable

Source lines 3–8. Synchronous function; may return a Promise.

Inputs: `error: unknown`.

Source comment: Recognize connectivity/connection-pool failures from either generated Prisma client.
Keep authorization, missing tables and other query errors out of this classification.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L4: `!error || typeof error !== "object"` → `return false;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `["P1001", "P1002", "P1008", "P1017", "P2024"].includes(code)`

Returns:

- L4: `false`
- L7: `typeof code === "string" && ["P1001", "P1002", "P1008", "P1017", "P2024"].includes(code)`

## src/lib/database/elearning-url.ts

[Open source](../../../../../src/lib/database/elearning-url.ts) · 16 lines · server or shared module

### elearningRuntimeUrl

Source lines 4–15. Synchronous function; may return a Promise.

Inputs: `value: string | undefined`.

Source comment: Runtime queries use Supabase's transaction pool so idle application instances
do not reserve the session pool's limited connections. Migration tools still
use ELEARNING_DIRECT_URL directly from the Prisma schema.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L5: `!value` → `return value;`
- L7: `url.hostname.endsWith(".pooler.supabase.com")` → `{ if (!url.port || url.port === "5432") url.port = "6543"; if (url.port === "6543") { url.searchParams.set("pgbouncer", "true"); if (!url.searchParams.has("connection_limit")) url.searchParams.set("connection_limit", "2"); } }`
- L8: `!url.port || url.port === "5432"` → `url.port = "6543";`
- L9: `url.port === "6543"` → `{ url.searchParams.set("pgbouncer", "true"); if (!url.searchParams.has("connection_limit")) url.searchParams.set("connection_limit", "2"); }`
- L11: `!url.searchParams.has("connection_limit")` → `url.searchParams.set("connection_limit", "2");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `url.hostname.endsWith(".pooler.supabase.com")`
- L10: `url.searchParams.set("pgbouncer", "true")`
- L11: `url.searchParams.has("connection_limit")`
- L11: `url.searchParams.set("connection_limit", "2")`
- L14: `url.toString()`

Returns:

- L5: `value`
- L14: `url.toString()`

## src/lib/database/elearning.ts

[Open source](../../../../../src/lib/database/elearning.ts) · 70 lines · server or shared module

Dependencies: `node:module`, `node:path`, `./elearning-url`, `@/generated/prisma-elearning`.

### anonymous@59:41

Source lines 59–59. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

## src/lib/dev-login-policy.ts

[Open source](../../../../src/lib/dev-login-policy.ts) · 43 lines · server or shared module

### isDevLoginEnabled

Source lines 8–10. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L9: `process.env.NODE_ENV === "development" && process.env.ENABLE_DEV_LOGIN === "true"`

### hasLocalDevDatabase

Source lines 12–22. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `[process.env.DATABASE_URL, process.env.DIRECT_URL].every(value => { if (!value) return false; try { const url = new URL(value); const loopback = (host: string) => ["localhost", "127.0.0.1", "[::1]", "::1"].includes(host.toLowerCase()); return ["postgres:", "postgresql:"].includes(url.protocol) && loopback(url.hostname) && ["host", "hostaddr"].every(key => !url.searchParams.has(key) \|\| loopback(url`

Returns:

- L13: `[process.env.DATABASE_URL, process.env.DIRECT_URL].every(value => { if (!value) return false; try { const url = new URL(value); const loopback = (host: string) => ["localhost", "127.0.0.1", "[::1]", "::1"].includes(host.toLowerCase()); return ["postgres:", "postgresql:"].includes(url.protocol) && loopback(url.hostname) && ["host", "hostaddr"].every(key => !url.searchParams.has(key) \|\| loopback(url.searchParams.get(key)!)); } catch { return false; } })`

### anonymous@13:67

Source lines 13–21; nested in `hasLocalDevDatabase`. Synchronous function; may return a Promise.

Inputs: `value`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L14: `!value` → `return false;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `["postgres:", "postgresql:"].includes(url.protocol)`
- L18: `loopback(url.hostname)`
- L19: `["host", "hostaddr"].every(key => !url.searchParams.has(key) \|\| loopback(url.searchParams.get(key)!))`

Returns:

- L14: `false`
- L18: `["postgres:", "postgresql:"].includes(url.protocol) && loopback(url.hostname) && ["host", "hostaddr"].every(key => !url.searchParams.has(key) \|\| loopback(url.searchParams.get(key)!))`
- L20: `false`

### loopback

Source lines 17–17; nested in `anonymous@13:67`. Synchronous function; may return a Promise.

Inputs: `host: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `["localhost", "127.0.0.1", "[::1]", "::1"].includes(host.toLowerCase())`
- L17: `host.toLowerCase()`

Returns:

- L17: `["localhost", "127.0.0.1", "[::1]", "::1"].includes(host.toLowerCase())`

### anonymous@19:39

Source lines 19–19; nested in `anonymous@13:67`. Synchronous function; may return a Promise.

Inputs: `key`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `url.searchParams.has(key)`
- L19: `loopback(url.searchParams.get(key)!)`
- L19: `url.searchParams.get(key)`

Returns:

- L19: `!url.searchParams.has(key) \|\| loopback(url.searchParams.get(key)!)`

### canUseDevSession

Source lines 24–26. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `isDevLoginEnabled()`
- L25: `hasLocalDevDatabase()`
- L25: `process.env.NEXTAUTH_SECRET?.trim()`

Returns:

- L25: `isDevLoginEnabled() && hasLocalDevDatabase() && !!process.env.NEXTAUTH_SECRET?.trim()`

### requireDevLoginSetup

Source lines 28–32. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L29: `!isDevLoginEnabled()` → `throw new Error("DevLoginDisabled");`
- L29: throws `new Error("DevLoginDisabled")`
- L30: `!hasLocalDevDatabase()` → `throw new Error("DevLoginDatabase");`
- L30: throws `new Error("DevLoginDatabase")`
- L31: `!process.env.NEXTAUTH_SECRET?.trim()` → `throw new Error("DevLoginSecret");`
- L31: throws `new Error("DevLoginSecret")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `isDevLoginEnabled()`
- L30: `hasLocalDevDatabase()`
- L31: `process.env.NEXTAUTH_SECRET?.trim()`

### isDedicatedTestStudent

Source lines 34–38. Synchronous function; may return a Promise.

Inputs: `user: { email: string; firstName: string; lastName: string; role: string; isAdmin: boolean; password?: string } | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L35: `!!user && user.email === DEV_STUDENT_EMAIL && user.firstName === DEV_STUDENT_FIRST_NAME && user.lastName === DEV_STUDENT_LAST_NAME && user.role === "student" && user.isAdmin === false && user.password === ""`

### hasGoogleCredentials

Source lines 40–42. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `process.env.GOOGLE_CLIENT_ID?.trim()`
- L41: `process.env.GOOGLE_CLIENT_SECRET?.trim()`

Returns:

- L41: `!!process.env.GOOGLE_CLIENT_ID?.trim() && !!process.env.GOOGLE_CLIENT_SECRET?.trim()`

## src/lib/dev-login.ts

[Open source](../../../../src/lib/dev-login.ts) · 37 lines · server or shared module

Dependencies: `next-auth/providers/credentials`, `@/lib/database/prisma`, `./dev-login-policy`.

### createDevelopmentLoginProvider

Source lines 5–36. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L6: `!isDevLoginEnabled()` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L6: `isDevLoginEnabled()`
- L7: `CredentialsProvider({ id: DEV_LOGIN_PROVIDER_ID, name: "Development Test Student", credentials: {}, async authorize() { // Ignore the entire request's credentials. No submitted user, email, ID, // role or admin flag participates in selecting this dedicated identity. if (!isDevLoginEnabled()) return null; requireDevLoginSetup(); if (!corePrismaMatchesCurrentEnvironment()) throw new Error("DevLoginR`

Returns:

- L6: `null`
- L7: `CredentialsProvider({ id: DEV_LOGIN_PROVIDER_ID, name: "Development Test Student", credentials: {}, async authorize() { // Ignore the entire request's credentials. No submitted user, email, ID, // role or admin flag participates in selecting this dedicated identity. if (!isDevLoginEnabled()) return null; requireDevLoginSetup(); if (!corePrismaMatchesCurrentEnvironment()) throw new Error("DevLoginRestart"); let user; try { user = await prisma.user.upsert({ where: { email: DEV_STUDENT_EMAIL }, upd`

### authorize

Source lines 11–34; nested in `createDevelopmentLoginProvider`. Async function.

Inputs: none.

Direct database API call sites: **1** (`prisma.user.upsert`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L14: `!isDevLoginEnabled()` → `return null;`
- L16: `!corePrismaMatchesCurrentEnvironment()` → `throw new Error("DevLoginRestart");`
- L16: throws `new Error("DevLoginRestart")`
- L28: throws `new Error("DevLoginDatabaseUnavailable")`
- L32: `!isDedicatedTestStudent(user)` → `throw new Error("DevLoginStudentInvalid");`
- L32: throws `new Error("DevLoginStudentInvalid")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `isDevLoginEnabled()`
- L15: `requireDevLoginSetup()`
- L16: `corePrismaMatchesCurrentEnvironment()`
- L19: `prisma.user.upsert({ where: { email: DEV_STUDENT_EMAIL }, update: {}, create: { email: DEV_STUDENT_EMAIL, firstName: DEV_STUDENT_FIRST_NAME, lastName: DEV_STUDENT_LAST_NAME, role: "student", isAdmin: false, password: "" }, })`
- L32: `isDedicatedTestStudent(user)`

Returns:

- L14: `null`
- L33: `{ id: user.id, email: user.email, name: `${user.firstName} ${user.lastName}` }`

## src/lib/database/prisma.ts

[Open source](../../../../../src/lib/database/prisma.ts) · 63 lines · server or shared module

Dependencies: `@prisma/client`.

### corePrismaMatchesCurrentEnvironment

Source lines 27–29. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L28: `!!prismaDatabaseUrl && prismaDatabaseUrl === process.env.DATABASE_URL`

### anonymous@52:32

Source lines 52–54. Synchronous function; may return a Promise.

Inputs: `e: { query: string; duration: number }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L53: `console.log(`[db-timing] ${e.duration}ms :: ${e.query.slice(0, 120)}`)`
- L53: `e.query.slice(0, 120)`

## src/hooks/sequential-poll.ts

[Open source](../../../../../src/hooks/sequential-poll.ts) · 14 lines · server or shared module

### sequentialPoll

Source lines 4–13. Synchronous function; may return a Promise.

Inputs: `read: () => Promise<unknown>`, `delayMs: number`.

Source comment: * Fixed delay after settlement, so a slow read never overlaps the next poll.
 * Stop prevents future work; callers must also ignore an in-flight result after unmount.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `setTimeout(() => { void tick(); }, delayMs)`

Returns:

- L12: `() => { stopped = true; clearTimeout(timer); }`

### tick

Source lines 7–10; nested in `sequentialPoll`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L9: `!stopped` → `timer = setTimeout(() => { void tick(); }, delayMs);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L8: `read()`
- L9: `setTimeout(() => { void tick(); }, delayMs)`

### anonymous@9:48

Source lines 9–9; nested in `tick`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `tick()`

### anonymous@11:22

Source lines 11–11; nested in `sequentialPoll`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `tick()`

### anonymous@12:10

Source lines 12–12; nested in `sequentialPoll`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `clearTimeout(timer)`

## src/lib/service-error.ts

[Open source](../../../../src/lib/service-error.ts) · 29 lines · server or shared module

### constructor

Source lines 13–17. Synchronous function; may return a Promise.

Inputs: `status: number`, `message: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `super(message)`

### unauthorized

Source lines 20–20. Synchronous function; may return a Promise.

Inputs: `message = "Not signed in."`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L20: `new ServiceError(401, message)`

### forbidden

Source lines 21–21. Synchronous function; may return a Promise.

Inputs: `message = "You don't have access to this."`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L21: `new ServiceError(403, message)`

### notFound

Source lines 22–22. Synchronous function; may return a Promise.

Inputs: `message = "Not found."`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L22: `new ServiceError(404, message)`

### badRequest

Source lines 23–23. Synchronous function; may return a Promise.

Inputs: `message = "Bad request."`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L23: `new ServiceError(400, message)`

### conflict

Source lines 24–24. Synchronous function; may return a Promise.

Inputs: `message = "Conflict."`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L24: `new ServiceError(409, message)`

### paymentRequired

Source lines 25–25. Synchronous function; may return a Promise.

Inputs: `message = "Payment required."`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L25: `new ServiceError(402, message)`

### unprocessable

Source lines 26–26. Synchronous function; may return a Promise.

Inputs: `message = "Couldn't process that request."`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L26: `new ServiceError(422, message)`

### badGateway

Source lines 27–27. Synchronous function; may return a Promise.

Inputs: `message = "Upstream request failed."`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L27: `new ServiceError(502, message)`

### tooManyRequests

Source lines 28–28. Synchronous function; may return a Promise.

Inputs: `message = "Too many requests. Please try again shortly."`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L28: `new ServiceError(429, message)`

## src/lib/speech/draft.ts

[Open source](../../../../src/lib/speech/draft.ts) · 33 lines · server or shared module

### words

Source lines 3–3. Synchronous function; may return a Promise.

Inputs: `text:string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L3: `text.trim()`
- L3: `text.trim().split(/\s+/)`
- L3: `text.trim()`

Returns:

- L3: `text.trim()?text.trim().split(/\s+/):[]`

### constructor

Source lines 8–8. Synchronous function; may return a Promise.

Inputs: `initial:string`, `private limit=12000`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### edit

Source lines 9–15. Synchronous function; may return a Promise.

Inputs: `next:string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L13: `t&&!t.edited` → `{if(end<=t.start){t.start+=delta;t.end+=delta;}else if(start>=t.end){/* typed suffix is outside voice ownership */}else t.edited=true;}`
- L13: `end<=t.start` → `{t.start+=delta;t.end+=delta;}`
- L13: `start>=t.end` → `{/* typed suffix is outside voice ownership */}`

### accept

Source lines 16–30. Synchronous function; may return a Promise.

Inputs: `event:SpeechTurn`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L17: `!Number.isInteger(event.turn_order)||event.turn_order<0||event.turn_order>1000000||typeof event.transcript!=="string"||event.transcript.length>24000||this.completed.has(event.turn_order)` → `return this.value;`
- L18: `this.turn&&event.turn_order<this.turn.order` → `return this.value;`
- L19: `!event.transcript.trim()` → `return this.value;`
- L20: `!this.turn||this.turn.order!==event.turn_order` → `{ if(this.turn)this.completed.add(this.turn.order); this.turn={order:event.turn_order,start:this.value.length,end:this.value.length,separator:this.value&&!/\s$/.test(this.value)?" ":"",edited:false,seenWords:0}; }`
- L21: `this.turn` → `this.completed.add(this.turn.order);`
- L25: `t.edited` → `{const extra=tokens.slice(t.seenWords).join(" ");if(extra)this.value+=(this.value&&!/\s$/.test(this.value)?" ":"")+extra.slice(0,Math.max(0,this.limit-this.value.length-1));}`
- L25: `extra` → `this.value+=(this.value&&!/\s$/.test(this.value)?" ":"")+extra.slice(0,Math.max(0,this.limit-this.value.length-1));`
- L28: `event.end_of_turn&&event.turn_is_formatted!==false` → `{this.completed.add(t.order);this.turn=null;}`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `Number.isInteger(event.turn_order)`
- L17: `this.completed.has(event.turn_order)`
- L19: `event.transcript.trim()`
- L21: `this.completed.add(this.turn.order)`
- L22: `/\s$/.test(this.value)`
- L24: `words(event.transcript)`
- L25: `tokens.slice(t.seenWords).join(" ")`
- L25: `tokens.slice(t.seenWords)`
- L25: `/\s$/.test(this.value)`
- L25: `extra.slice(0,Math.max(0,this.limit-this.value.length-1))`
- L25: `Math.max(0,this.limit-this.value.length-1)`
- L26: `Math.max(0,this.limit-(this.value.length-(t.end-t.start)))`
- L26: `(t.separator+event.transcript).slice(0,room)`
- L26: `this.value.slice(0,t.start)`
- L26: `this.value.slice(t.end)`
- L27: `Math.max(t.seenWords,tokens.length)`
- L28: `this.completed.add(t.order)`

Returns:

- L17: `this.value`
- L18: `this.value`
- L19: `this.value`
- L29: `this.value`

### finish

Source lines 31–31. Synchronous function; may return a Promise.

Inputs: `cancel=false`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L31: `cancel&&t&&!t.edited` → `this.value=this.value.slice(0,t.start)+this.value.slice(t.end);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `this.value.slice(0,t.start)`
- L31: `this.value.slice(t.end)`

Returns:

- L31: `this.value`

## src/lib/speech/session.ts

[Open source](../../../../src/lib/speech/session.ts) · 116 lines · server or shared module

Dependencies: `./draft`.

### anonymous@12:21

Source lines 12–12. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L12: `document.visibilityState==="hidden"` → `this.stop("Voice input stopped while the page was in the background.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `this.stop("Voice input stopped while the page was in the background.")`

### anonymous@13:18

Source lines 13–13. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `this.fail("Your connection was lost. Your draft is safe; type your question or try voice input again.")`

Returns:

- L13: `this.fail("Your connection was lost. Your draft is safe; type your question or try voice input again.")`

### anonymous@14:19

Source lines 14–14. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `this.dispose()`

Returns:

- L14: `this.dispose()`

### constructor

Source lines 15–15. Synchronous function; may return a Promise.

Inputs: `initial:string`, `private callbacks:VoiceCallbacks`, `private maxChars=12000`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### active

Source lines 16–16. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L16: `!this.closed&&this.phase!=="idle"&&this.phase!=="error"`

### edit

Source lines 17–17. Synchronous function; may return a Promise.

Inputs: `value:string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `this.draft.edit(value)`

### state

Source lines 18–18. Synchronous function; may return a Promise.

Inputs: `phase:VoicePhase`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L18: `!this.cancelled` → `this.callbacks.onPhase(phase);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `this.callbacks.onPhase(phase)`

### live

Source lines 19–19. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L19: `!this.closed&&!this.cancelled`

### start

Source lines 20–81. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L21: `this.phase!=="idle"||this.closed` → `return;`
- L24: `!globalThis.isSecureContext||!navigator.mediaDevices?.getUserMedia||typeof AudioContext==="undefined"||typeof AudioWorkletNode==="undefined"||typeof WebSocket==="undefined"` → `throw new Error("unsupported");`
- L24: throws `new Error("unsupported")`
- L27: `!this.audio.audioWorklet` → `throw new Error("unsupported");`
- L27: throws `new Error("unsupported")`
- L33: `!this.live()` → `return;`
- L35: `!this.live()` → `return;`
- L36: `!this.live()` → `return;`
- L44: `!this.live()` → `return;`
- L45: `!response.ok` → `throw new Error(response.status===429?"rate-limit":"token");`
- L45: throws `new Error(response.status===429?"rate-limit":"token")`
- L46: `typeof config?.token!=="string"||!config.token||config.webSocketUrl!=="wss://streaming.assemblyai.com/v3/ws"||config.sampleRate!==16000||config.speechModel!=="universal-3-6-pro"||!Number.isFinite(config.maxDurationSeconds)||config.maxDurationSeconds<60||config.maxDurationSeconds>300||!Number.isFinite(config.silenceTimeoutSeconds)||config.silenceTimeoutSeconds<15||config.silenceTimeoutSeconds>120` → `throw new Error("token");`
- L46: throws `new Error("token")`
- L78: `!this.live()` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `this.state("connecting")`
- L26: `this.audio.resume()`
- L26: `resumed.catch(()=>{})`
- L28: `setTimeout(()=>this.fail("Voice input took too long to connect. Please try again."),30000)`
- L29: `document.addEventListener("visibilitychange",this.visibility)`
- L29: `window.addEventListener("offline",this.offline)`
- L29: `window.addEventListener("pagehide",this.pagehide)`
- L30: `navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false})`
- L32: `permission.then(stream=>{if(!this.live())stream.getTracks().forEach(track=>track.stop());}).catch(()=>{})`
- L32: `permission.then(stream=>{if(!this.live())stream.getTracks().forEach(track=>track.stop());})`
- L33: `this.live()`
- L34: `stream.getTracks()`
- L35: `this.live()`
- L36: `this.audio.audioWorklet.addModule("/audio/pcm-processor.js")`
- L36: `this.live()`
- L39: `this.audio.createMediaStreamSource(stream)`
- L39: `this.audio.createGain()`
- L40: `this.worklet.connect(this.gain)`
- L40: `this.gain.connect(this.audio.destination)`
- L42: `fetch("/api/speech/token",{method:"POST",credentials:"same-origin",cache:"no-store",signal:this.abort.signal,headers:{"Content-Type":"application/json"},body:"{}"})`
- L43: `response.json().catch(()=>null)`
- L43: `response.json()`
- L44: `this.live()`
- L46: `Number.isFinite(config.maxDurationSeconds)`
- L46: `Number.isFinite(config.silenceTimeoutSeconds)`
- L48: `url.searchParams.set("token",config.token)`
- L48: `url.searchParams.set("sample_rate","16000")`
- L48: `url.searchParams.set("encoding","pcm_s16le")`
- L48: `url.searchParams.set("speech_model",config.speechModel)`
- L48: `url.searchParams.set("inactivity_timeout","15")`
- L78: `this.live()`
- L79: `this.fail(name==="NotAllowedError"?"Microphone permission was denied. Allow microphone access in your browser, or type your question.":name==="NotFoundError"?"No microphone was found. Connect a microphone or type your question.":name==="NotReadableError"?"The microphone is unavailable or in use. Check your device and try again.":message==="unsupported"?"Voice input needs a supported browser with m`

Returns:

- L21: `(void)`
- L33: `(void)`
- L35: `(void)`
- L36: `(void)`
- L44: `(void)`
- L78: `(void)`

### anonymous@26:105

Source lines 26–26; nested in `start`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@28:29

Source lines 28–28; nested in `start`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L28: `this.fail("Voice input took too long to connect. Please try again.")`

Returns:

- L28: `this.fail("Voice input took too long to connect. Please try again.")`

### anonymous@32:20

Source lines 32–32; nested in `start`. Synchronous function; may return a Promise.

Inputs: `stream`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L32: `!this.live()` → `stream.getTracks().forEach(track=>track.stop());`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `this.live()`
- L32: `stream.getTracks().forEach(track=>track.stop())`
- L32: `stream.getTracks()`

### anonymous@32:72

Source lines 32–32; nested in `anonymous@32:20`. Synchronous function; may return a Promise.

Inputs: `track`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `track.stop()`

Returns:

- L32: `track.stop()`

### anonymous@32:102

Source lines 32–32; nested in `start`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@34:56

Source lines 34–34; nested in `start`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L34: `this.phase==="recording"||this.phase==="connecting"` → `this.fail("The microphone stopped. Your draft is safe; reconnect it and try again.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `this.fail("The microphone stopped. Your draft is safe; reconnect it and try again.")`

### anonymous@38:34

Source lines 38–38; nested in `start`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `this.fail("Microphone audio processing stopped. You can still type your question.")`

Returns:

- L38: `this.fail("Microphone audio processing stopped. You can still type your question.")`

### anonymous@41:29

Source lines 41–41; nested in `start`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L41: `this.phase==="recording"&&this.audio?.state!=="running"` → `this.fail("Microphone audio was interrupted. Your draft is safe; start voice input again.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `this.fail("Microphone audio was interrupted. Your draft is safe; start voice input again.")`

### anonymous@43:46

Source lines 43–43; nested in `start`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L43: `null`

### anonymous@50:32

Source lines 50–57; nested in `start`. Synchronous function; may return a Promise.

Inputs: `event`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L51: `!this.live()` → `return;`
- L52: `event.data?.type==="flushed"` → `{this.flushed=true;clearTimeout(this.flushDeadline);this.terminate();return;}`
- L53: `event.data?.type!=="audio"||!(event.data.buffer instanceof ArrayBuffer)||!this.began||socket.readyState!==WebSocket.OPEN` → `return;`
- L54: `bytes<640||bytes>32000||bytes%2` → `{this.fail("The microphone produced an unsupported audio format. Please try again.");return;}`
- L55: `socket.bufferedAmount>64000` → `{this.fail("Your connection is too slow for voice input. Your draft is safe; try typing instead.");return;}`
- L56: `Number(event.data.rms)>.0075` → `this.lastSound=Date.now();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L51: `this.live()`
- L52: `clearTimeout(this.flushDeadline)`
- L52: `this.terminate()`
- L54: `this.fail("The microphone produced an unsupported audio format. Please try again.")`
- L55: `this.fail("Your connection is too slow for voice input. Your draft is safe; try typing instead.")`
- L56: `Number(event.data.rms)`
- L56: `Date.now()`
- L56: `socket.send(event.data.buffer)`

Returns:

- L51: `(void)`
- L52: `(void)`
- L53: `(void)`
- L54: `(void)`
- L55: `(void)`

### anonymous@58:18

Source lines 58–58; nested in `start`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L58: `!this.live()` → `{this.terminate();return;}`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L58: `this.live()`
- L58: `this.terminate()`

Returns:

- L58: `(void)`

### anonymous@59:21

Source lines 59–75; nested in `start`. Synchronous function; may return a Promise.

Inputs: `event`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L60: `!this.live()||typeof event.data!=="string"||event.data.length>200000` → `return;`
- L62: `message.type==="Begin"` → `{ if(this.began)return; const applied=message.configuration as {model?:unknown}|undefined;if(applied?.model!==config.speechModel){this.fail("The requested speech model is unavailable. Please try again later.");return;} this.began=true;clearTimeout(this.deadline);this.started=Date.now();this.lastSound=this.started;this.state("recording");this.source?.connect(this.worklet!); this.interval=setInterva`
- L63: `this.began` → `return;`
- L64: `applied?.model!==config.speechModel` → `{this.fail("The requested speech model is unavailable. Please try again later.");return;}`
- L67: `message.type==="SpeechStarted"` → `{this.lastSound=Date.now();}`
- L68: `message.type==="Turn"` → `{ if(typeof message.transcript!=="string"||!Number.isInteger(message.turn_order)||typeof message.end_of_turn!=="boolean")return; if(message.transcript.trim())this.lastSound=Date.now();this.callbacks.onText(this.draft.accept(message as unknown as SpeechTurn)); if(this.draft.value.length>=this.maxChars)this.stop("Your message has reached its length limit. Review it before sending."); }`
- L69: `typeof message.transcript!=="string"||!Number.isInteger(message.turn_order)||typeof message.end_of_turn!=="boolean"` → `return;`
- L70: `message.transcript.trim()` → `this.lastSound=Date.now();`
- L71: `this.draft.value.length>=this.maxChars` → `this.stop("Your message has reached its length limit. Review it before sending.");`
- L72: `message.type==="Termination"` → `{ this.report("completed");this.terminated=true;this.callbacks.onText(this.draft.finish());this.cleanup();this.state("idle"); }`
- L74: `message.type==="Error"` → `{this.fail("The speech service ended this session. Your draft is safe; start voice input again.");}`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L60: `this.live()`
- L61: `JSON.parse(event.data)`
- L61: `this.fail("Voice input received an invalid response. Please try again.")`
- L64: `this.fail("The requested speech model is unavailable. Please try again later.")`
- L65: `clearTimeout(this.deadline)`
- L65: `Date.now()`
- L65: `this.state("recording")`
- L65: `this.source?.connect(this.worklet!)`
- L66: `setInterval(()=>{if(this.phase!=="recording")return;const seconds=Math.floor((Date.now()-this.started)/1000);this.callbacks.onDuration(seconds);if(seconds>=config.maxDurationSeconds)this.stop("Recording limit reached. Review your text or start another recording.");else if(Date.now()-this.lastSound>=config.silenceTimeoutSeconds*1000)this.stop("Voice input stopped after a quiet microphone. You can s`
- L67: `Date.now()`
- L69: `Number.isInteger(message.turn_order)`
- L70: `message.transcript.trim()`
- L70: `Date.now()`
- L70: `this.callbacks.onText(this.draft.accept(message as unknown as SpeechTurn))`
- L70: `this.draft.accept(message as unknown as SpeechTurn)`
- L71: `this.stop("Your message has reached its length limit. Review it before sending.")`
- L73: `this.report("completed")`
- L73: `this.callbacks.onText(this.draft.finish())`
- L73: `this.draft.finish()`
- L73: `this.cleanup()`
- L73: `this.state("idle")`
- L74: `this.fail("The speech service ended this session. Your draft is safe; start voice input again.")`

Returns:

- L60: `(void)`
- L61: `(void)`
- L63: `(void)`
- L64: `(void)`
- L69: `(void)`

### anonymous@66:32

Source lines 66–66; nested in `anonymous@59:21`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L66: `this.phase!=="recording"` → `return;`
- L66: `seconds>=config.maxDurationSeconds` → `this.stop("Recording limit reached. Review your text or start another recording.");`
- L66: `Date.now()-this.lastSound>=config.silenceTimeoutSeconds*1000` → `this.stop("Voice input stopped after a quiet microphone. You can start again when ready.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L66: `Math.floor((Date.now()-this.started)/1000)`
- L66: `Date.now()`
- L66: `this.callbacks.onDuration(seconds)`
- L66: `this.stop("Recording limit reached. Review your text or start another recording.")`
- L66: `Date.now()`
- L66: `this.stop("Voice input stopped after a quiet microphone. You can start again when ready.")`

Returns:

- L66: `(void)`

### anonymous@76:19

Source lines 76–76; nested in `start`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L76: `this.fail("Voice input could not connect. Please try again, or type your question.")`

Returns:

- L76: `this.fail("Voice input could not connect. Please try again, or type your question.")`

### anonymous@77:19

Source lines 77–77; nested in `start`. Synchronous function; may return a Promise.

Inputs: `event`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L77: `!this.live()` → `return;`
- L77: `this.terminated` → `{this.cleanup();this.state("idle");}`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L77: `this.live()`
- L77: `this.cleanup()`
- L77: `this.state("idle")`
- L77: `this.fail(event.code===1008?"Your voice session expired or was refused. Please start again.":"Voice input disconnected. The text received so far is preserved; review it before sending.")`

Returns:

- L77: `(void)`

### stop

Source lines 82–88. Synchronous function; may return a Promise.

Inputs: `notice?:string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L83: `!this.live()||this.phase==="transcribing"` → `return;`
- L84: `notice` → `this.callbacks.onNotice(notice);`
- L85: `!this.began` → `{this.dispose();return;}`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L83: `this.live()`
- L84: `this.callbacks.onNotice(notice)`
- L85: `this.dispose()`
- L86: `this.state("transcribing")`
- L86: `clearInterval(this.interval)`
- L86: `this.source?.disconnect()`
- L86: `this.stream?.getTracks().forEach(track=>track.stop())`
- L86: `this.stream?.getTracks()`
- L87: `this.worklet?.port.postMessage({type:"flush"})`
- L87: `setTimeout(()=>{if(!this.flushed)this.terminate();},300)`

Returns:

- L83: `(void)`
- L85: `(void)`

### anonymous@86:118

Source lines 86–86; nested in `stop`. Synchronous function; may return a Promise.

Inputs: `track`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L86: `track.stop()`

Returns:

- L86: `track.stop()`

### anonymous@87:80

Source lines 87–87; nested in `stop`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L87: `!this.flushed` → `this.terminate();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L87: `this.terminate()`

### terminate

Source lines 89–93. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L90: `this.endingSent` → `return;`
- L91: `socket?.readyState===WebSocket.OPEN` → `{socket.send(JSON.stringify({type:"ForceEndpoint"}));socket.send(JSON.stringify({type:"Terminate"}));}`
- L92: `!this.finalDeadline` → `this.finalDeadline=setTimeout(()=>{if(this.live())this.fail("Voice input stopped before its final response. The text received so far is preserved; review it before sending.");else socket?.close();},5000);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L91: `socket.send(JSON.stringify({type:"ForceEndpoint"}))`
- L91: `JSON.stringify({type:"ForceEndpoint"})`
- L91: `socket.send(JSON.stringify({type:"Terminate"}))`
- L91: `JSON.stringify({type:"Terminate"})`
- L92: `setTimeout(()=>{if(this.live())this.fail("Voice input stopped before its final response. The text received so far is preserved; review it before sending.");else socket?.close();},5000)`

Returns:

- L90: `(void)`

### anonymous@92:56

Source lines 92–92; nested in `terminate`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L92: `this.live()` → `this.fail("Voice input stopped before its final response. The text received so far is preserved; review it before sending.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L92: `this.live()`
- L92: `this.fail("Voice input stopped before its final response. The text received so far is preserved; review it before sending.")`
- L92: `socket?.close()`

### cancel

Source lines 94–94. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L94: `this.closed` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L94: `this.callbacks.onText(this.draft.finish(true))`
- L94: `this.draft.finish(true)`
- L94: `this.dispose()`

Returns:

- L94: `(void)`

### dispose

Source lines 95–102. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L96: `this.closed` → `return;`
- L98: `socket?.readyState===WebSocket.OPEN` → `{try{socket.send(JSON.stringify({type:"Terminate"}));}catch{/* transport already failed */}}`
- L100: `socket&&socket.readyState!==WebSocket.CLOSED` → `{const close=()=>{try{socket.close();}catch{/* already closed */}};socket.onmessage=event=>{try{if(JSON.parse(String(event.data)).type==="Termination")close();}catch{/* ignore on cancellation */}};socket.onopen=()=>{try{socket.send(JSON.stringify({type:"Terminate"}));}finally{close();}};setTimeout(close,1500);}`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L96: `this.report("cancelled")`
- L98: `socket.send(JSON.stringify({type:"Terminate"}))`
- L98: `JSON.stringify({type:"Terminate"})`
- L100: `this.cleanup(false)`
- L100: `setTimeout(close,1500)`
- L101: `this.callbacks.onPhase("idle")`

Returns:

- L96: `(void)`

### close

Source lines 100–100; nested in `dispose`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L100: `socket.close()`

### anonymous@100:155

Source lines 100–100; nested in `dispose`. Synchronous function; may return a Promise.

Inputs: `event`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L100: `JSON.parse(String(event.data)).type==="Termination"` → `close();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L100: `JSON.parse(String(event.data))`
- L100: `String(event.data)`
- L100: `close()`

### anonymous@100:282

Source lines 100–100; nested in `dispose`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L100: `socket.send(JSON.stringify({type:"Terminate"}))`
- L100: `JSON.stringify({type:"Terminate"})`
- L100: `close()`

### fail

Source lines 103–103. Synchronous function; may return a Promise.

Inputs: `message:string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L103: `!this.live()` → `return;`
- L103: `socket?.readyState===WebSocket.OPEN` → `try{socket.send(JSON.stringify({type:"Terminate"}));}catch{/* broken socket */}`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `this.live()`
- L103: `this.report("error")`
- L103: `this.callbacks.onText(this.draft.finish())`
- L103: `this.draft.finish()`
- L103: `this.callbacks.onError(message)`
- L103: `socket.send(JSON.stringify({type:"Terminate"}))`
- L103: `JSON.stringify({type:"Terminate"})`
- L103: `this.cleanup()`
- L103: `this.state("error")`

Returns:

- L103: `(void)`

### report

Source lines 104–107. Synchronous function; may return a Promise.

Inputs: `status:"completed"|"cancelled"|"error"`.

Direct database API call sites: **0**. Recognized external service call sites: **2**. These are syntactic counts, not runtime totals.

Branches and failures:

- L105: `!this.usageId||this.usageSent` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L106: `fetch("/api/speech/usage",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({sessionId:this.usageId,startedAt:this.started?new Date(this.started).toISOString():null,endedAt:new Date().toISOString(),durationSeconds:this.started?Math.max(0,Math.round((Date.now()-this.started)/1000)):0,status}),keepalive:true}).catch(()=>{})`
- L106: `fetch("/api/speech/usage",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({sessionId:this.usageId,startedAt:this.started?new Date(this.started).toISOString():null,endedAt:new Date().toISOString(),durationSeconds:this.started?Math.max(0,Math.round((Date.now()-this.started)/1000)):0,status}),keepalive:true})`
- L106: `JSON.stringify({sessionId:this.usageId,startedAt:this.started?new Date(this.started).toISOString():null,endedAt:new Date().toISOString(),durationSeconds:this.started?Math.max(0,Math.round((Date.now()-this.started)/1000)):0,status})`
- L106: `new Date(this.started).toISOString()`
- L106: `new Date().toISOString()`
- L106: `Math.max(0,Math.round((Date.now()-this.started)/1000))`
- L106: `Math.round((Date.now()-this.started)/1000)`
- L106: `Date.now()`

Returns:

- L105: `(void)`

### anonymous@106:379

Source lines 106–106; nested in `report`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### cleanup

Source lines 108–114. Synchronous function; may return a Promise.

Inputs: `closeSocket=true`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L111: `this.worklet` → `{this.worklet.port.onmessage=null;this.worklet.onprocessorerror=null;this.worklet.port.close();}`
- L112: `this.audio` → `{this.audio.onstatechange=null;void this.audio.close().catch(()=>{});}`
- L113: `this.socket` → `{this.socket.onerror=null;this.socket.onclose=null;if(closeSocket){this.socket.onmessage=null;this.socket.onopen=null;try{this.socket.close();}catch{/* already closed */}}}`
- L113: `closeSocket` → `{this.socket.onmessage=null;this.socket.onopen=null;try{this.socket.close();}catch{/* already closed */}}`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L109: `this.abort.abort()`
- L109: `clearTimeout(this.deadline)`
- L109: `clearTimeout(this.finalDeadline)`
- L109: `clearTimeout(this.flushDeadline)`
- L109: `clearInterval(this.interval)`
- L110: `document.removeEventListener("visibilitychange",this.visibility)`
- L110: `window.removeEventListener("offline",this.offline)`
- L110: `window.removeEventListener("pagehide",this.pagehide)`
- L111: `this.source?.disconnect()`
- L111: `this.worklet?.disconnect()`
- L111: `this.gain?.disconnect()`
- L111: `this.worklet.port.close()`
- L112: `this.stream?.getTracks().forEach(track=>{track.onended=null;track.stop();})`
- L112: `this.stream?.getTracks()`
- L112: `this.audio.close().catch(()=>{})`
- L112: `this.audio.close()`
- L113: `this.socket.close()`

### anonymous@112:36

Source lines 112–112; nested in `cleanup`. Synchronous function; may return a Promise.

Inputs: `track`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L112: `track.stop()`

### anonymous@112:154

Source lines 112–112; nested in `cleanup`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

## src/lib/stewart/config.ts

[Open source](../../../../src/lib/stewart/config.ts) · 49 lines · server or shared module

### anonymous@19:84

Source lines 19–19. Synchronous function; may return a Promise.

Inputs: `ext`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L19: ``.${ext}``

### isStewartImage

Source lines 24–24. Synchronous function; may return a Promise.

Inputs: `kind: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `["png", "jpg", "jpeg", "webp"].includes(kind)`

Returns:

- L24: `["png", "jpg", "jpeg", "webp"].includes(kind)`

### extensionOfFile

Source lines 39–39. Synchronous function; may return a Promise.

Inputs: `name: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `name.includes(".")`
- L39: `name.split(".").pop()!.toLowerCase()`
- L39: `name.split(".").pop()`
- L39: `name.split(".")`

Returns:

- L39: `(name.includes(".") ? name.split(".").pop()!.toLowerCase() : "")`

### checkStewartAttachment

Source lines 42–48. Synchronous function; may return a Promise.

Inputs: `name: string`, `size: number`.

Source comment: Returns a message for the student, or null when the file is acceptable. Used on both sides.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L44: `!Object.hasOwn(STEWART_ATTACHMENT_TYPES, ext)` → `return "That file type isn't supported. Attach a PDF, Word, PowerPoint, text, PNG, JPEG, or WebP file.";`
- L45: `size <= 0` → `return "That file is empty.";`
- L46: `size > STEWART_MAX_ATTACHMENT_BYTES` → `return `That file is too large. The maximum is ${STEWART_MAX_ATTACHMENT_MB} MB.`;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L43: `extensionOfFile(name)`
- L44: `Object.hasOwn(STEWART_ATTACHMENT_TYPES, ext)`

Returns:

- L44: `"That file type isn't supported. Attach a PDF, Word, PowerPoint, text, PNG, JPEG, or WebP file."`
- L45: `"That file is empty."`
- L46: ``That file is too large. The maximum is ${STEWART_MAX_ATTACHMENT_MB} MB.``
- L47: `null`

## src/lib/stewart/learning-sources.ts

[Open source](../../../../src/lib/stewart/learning-sources.ts) · 42 lines · server or shared module

Dependencies: `@/services/e-learning/ai-ingest/client`.

### safeLearningUrl

Source lines 12–18. Synchronous function; may return a Promise.

Inputs: `value?: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L13: `!value` → `return;`
- L16: `["http:", "https:"].includes(url.protocol) && !url.username && !url.password` → `return url.href;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `["http:", "https:"].includes(url.protocol)`

Returns:

- L13: `(void)`
- L16: `url.href`

### groupLearningSources

Source lines 19–35. Synchronous function; may return a Promise.

Inputs: `sources: ExplanationSource[] = []`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L23: `!source || typeof source.title !== "string"` → `continue;`
- L24: `source.source_type === "ai_generated" || source.material_type === "AI_GENERATED"` → `{ generatedExamples = true; continue; }`
- L31: `current` → `current.entries.push(source);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `Array.isArray(sources)`
- L26: `safeLearningUrl(source.url)`
- L30: `grouped.get(key)`
- L31: `current.entries.push(source)`
- L32: `grouped.set(key, { key, title, kind, ...(url ? { url } : {}), ...(source.attachment_id ? { attachmentId: source.attachment_id } : {}), entries: [source] })`
- L34: `grouped.values()`

Returns:

- L34: `{ references: [...grouped.values()], generatedExamples }`

### learningCitations

Source lines 38–41. Synchronous function; may return a Promise.

Inputs: `references: LearningSource[]`.

Source comment: Identical filenames on different documents are ambiguous; leave those prose citations untouched.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `references.map((source) => [...new Set(source.entries.flatMap((s) => [s.title, ...(s.filename ? [s.filename] : [])]))])`
- L40: `groups.map((names, index) => ({ names: names.filter((name) => groups.filter((group) => group.includes(name)).length === 1), number: index + 1 }))`

Returns:

- L40: `groups.map((names, index) => ({ names: names.filter((name) => groups.filter((group) => group.includes(name)).length === 1), number: index + 1 }))`

### anonymous@39:33

Source lines 39–39; nested in `learningCitations`. Synchronous function; may return a Promise.

Inputs: `source`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `source.entries.flatMap((s) => [s.title, ...(s.filename ? [s.filename] : [])])`

Returns:

- L39: `[...new Set(source.entries.flatMap((s) => [s.title, ...(s.filename ? [s.filename] : [])]))]`

### anonymous@39:80

Source lines 39–39; nested in `anonymous@39:33`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L39: `[s.title, ...(s.filename ? [s.filename] : [])]`

### anonymous@40:21

Source lines 40–40; nested in `learningCitations`. Synchronous function; may return a Promise.

Inputs: `names`, `index`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `names.filter((name) => groups.filter((group) => group.includes(name)).length === 1)`

Returns:

- L40: `({ names: names.filter((name) => groups.filter((group) => group.includes(name)).length === 1), number: index + 1 })`

### anonymous@40:62

Source lines 40–40; nested in `anonymous@40:21`. Synchronous function; may return a Promise.

Inputs: `name`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `groups.filter((group) => group.includes(name))`

Returns:

- L40: `groups.filter((group) => group.includes(name)).length === 1`

### anonymous@40:86

Source lines 40–40; nested in `anonymous@40:62`. Synchronous function; may return a Promise.

Inputs: `group`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `group.includes(name)`

Returns:

- L40: `group.includes(name)`

## src/lib/storage/supabase-storage.ts

[Open source](../../../../src/lib/storage/supabase-storage.ts) · 98 lines · server or shared module

Dependencies: `@/lib/service-error`.

### config

Source lines 17–22. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L20: `!url || !key` → `throw new ServiceError(503, "File storage isn't set up yet. Ask an administrator to configure Supabase Storage.");`
- L20: throws `new ServiceError(503, "File storage isn't set up yet. Ask an administrator to configure Supabase Storage.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `process.env.SUPABASE_URL?.replace(/\/+$/, "")`

Returns:

- L21: `{ url, key, api: `${url}/storage/v1` }`

### authHeaders

Source lines 23–23. Synchronous function; may return a Promise.

Inputs: `key: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L23: `({ Authorization: `Bearer ${key}`, apikey: key })`

### encodePath

Source lines 24–24. Synchronous function; may return a Promise.

Inputs: `path: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `path.split("/").map(encodeURIComponent).join("/")`
- L24: `path.split("/").map(encodeURIComponent)`
- L24: `path.split("/")`

Returns:

- L24: `path.split("/").map(encodeURIComponent).join("/")`

### call

Source lines 26–31. Async function.

Inputs: `res: Response`, `what: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L27: `res.ok` → `return res;`
- L30: throws `new ServiceError(502, `File storage failed (${what}${detail ? `: ${detail}` : `, HTTP ${res.status}`}).`)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `res.json()`

Returns:

- L27: `res`

### createSignedUploadUrl

Source lines 34–41. Async function.

Inputs: `bucket: string`, `path: string`.

Source comment: A one-time URL the BROWSER can upload a single file to. Nothing else in the bucket is reachable with it.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `config()`
- L36: `call(await fetch(`${api}/object/upload/sign/${encodeURIComponent(bucket)}/${encodePath(path)}`, { method: "POST", headers: authHeaders(key) }), "create upload URL")`
- L36: `fetch(`${api}/object/upload/sign/${encodeURIComponent(bucket)}/${encodePath(path)}`, { method: "POST", headers: authHeaders(key) })`
- L36: `encodeURIComponent(bucket)`
- L36: `encodePath(path)`
- L36: `authHeaders(key)`
- L37: `res.json()`
- L39: `body.url.startsWith("http")`
- L39: `body.url.startsWith("/")`
- L40: `relative.replace(url, url)`

Returns:

- L40: `{ uploadUrl: relative.replace(url, url), path }`

### getObjectSize

Source lines 44–51. Async function.

Inputs: `bucket: string`, `path: string`.

Source comment: The size Storage actually holds for the object (null if it isn't there).

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L47: `res.status === 404 || res.status === 400` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L45: `config()`
- L46: `fetch(`${api}/object/info/${encodeURIComponent(bucket)}/${encodePath(path)}`, { headers: authHeaders(key) })`
- L46: `encodeURIComponent(bucket)`
- L46: `encodePath(path)`
- L46: `authHeaders(key)`
- L48: `call(res, "read object info")`
- L49: `res.json()`

Returns:

- L47: `null`
- L50: `info.size ?? info.metadata?.size ?? null`

### removeObject

Source lines 53–56. Async function.

Inputs: `bucket: string`, `path: string`.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L54: `config()`
- L55: `call(await fetch(`${api}/object/${encodeURIComponent(bucket)}`, { method: "DELETE", headers: { ...authHeaders(key), "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: [path] }) }), "delete file")`
- L55: `fetch(`${api}/object/${encodeURIComponent(bucket)}`, { method: "DELETE", headers: { ...authHeaders(key), "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: [path] }) })`
- L55: `encodeURIComponent(bucket)`
- L55: `authHeaders(key)`
- L55: `JSON.stringify({ prefixes: [path] })`

### createSignedDownloadUrl

Source lines 60–84. Async function.

Inputs: `bucket: string`, `path: string`, `downloadName: string | null`, `expiresInSeconds = 60`.

Source comment: A short-lived link to view/download one object. Issued only after the caller has been authorized.
With a `downloadName` the browser saves the file under that name; with null it's served inline (e.g. a PDF shown in-page).

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L73: `attempt === 1` → `throw new ServiceError(503, "File storage is temporarily unreachable. Please try opening the document again shortly.");`
- L73: throws `new ServiceError(503, "File storage is temporarily unreachable. Please try opening the document again shortly.")`
- L76: `!raw` → `throw new ServiceError(503, "File storage is temporarily unreachable. Please try again shortly.");`
- L76: throws `new ServiceError(503, "File storage is temporarily unreachable. Please try again shortly.")`
- L78: `raw.status === 404 || raw.status === 400` → `throw new ServiceError(404, "This file is no longer available. Please contact your lecturer.");`
- L78: throws `new ServiceError(404, "This file is no longer available. Please contact your lecturer.")`
- L82: `downloadName === null` → `return signed;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L61: `config()`
- L66: `fetch(`${api}/object/sign/${encodeURIComponent(bucket)}/${encodePath(path)}`, { method: "POST", headers: { ...authHeaders(key), "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: expiresInSeconds }), signal: AbortSignal.timeout(10_000), cache: "no-store", redirect: "error", })`
- L66: `encodeURIComponent(bucket)`
- L66: `encodePath(path)`
- L67: `authHeaders(key)`
- L68: `JSON.stringify({ expiresIn: expiresInSeconds })`
- L68: `AbortSignal.timeout(10_000)`
- L79: `call(raw, "create download URL")`
- L80: `res.json()`
- L81: `body.signedURL.startsWith("http")`
- L81: `body.signedURL.startsWith("/")`
- L83: `signed.includes("?")`
- L83: `encodeURIComponent(downloadName)`

Returns:

- L82: `signed`
- L83: ``${signed}${signed.includes("?") ? "&" : "?"}download=${encodeURIComponent(downloadName)}``

### ensureBucket

Source lines 87–97. Async function.

Inputs: `bucket: string`, `fileSizeLimit: number`, `allowedMimeTypes?: string[]`.

Source comment: Used by the setup script: create the private bucket (with the size limit enforced by Storage itself) if it's missing.

Direct database API call sites: **0**. Recognized external service call sites: **3**. These are syntactic counts, not runtime totals.

Branches and failures:

- L91: `existing.ok` → `{ await call(await fetch(`${api}/bucket/${encodeURIComponent(bucket)}`, { method: "PUT", headers, body: JSON.stringify({ public: false, file_size_limit: fileSizeLimit, ...(allowedMimeTypes ? { allowed_mime_types: allowedMimeTypes } : {}) }) }), "update bucket"); return "updated" as const; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L88: `config()`
- L89: `authHeaders(key)`
- L90: `fetch(`${api}/bucket/${encodeURIComponent(bucket)}`, { headers })`
- L90: `encodeURIComponent(bucket)`
- L92: `call(await fetch(`${api}/bucket/${encodeURIComponent(bucket)}`, { method: "PUT", headers, body: JSON.stringify({ public: false, file_size_limit: fileSizeLimit, ...(allowedMimeTypes ? { allowed_mime_types: allowedMimeTypes } : {}) }) }), "update bucket")`
- L92: `fetch(`${api}/bucket/${encodeURIComponent(bucket)}`, { method: "PUT", headers, body: JSON.stringify({ public: false, file_size_limit: fileSizeLimit, ...(allowedMimeTypes ? { allowed_mime_types: allowedMimeTypes } : {}) }) })`
- L92: `encodeURIComponent(bucket)`
- L92: `JSON.stringify({ public: false, file_size_limit: fileSizeLimit, ...(allowedMimeTypes ? { allowed_mime_types: allowedMimeTypes } : {}) })`
- L95: `call(await fetch(`${api}/bucket`, { method: "POST", headers, body: JSON.stringify({ id: bucket, name: bucket, public: false, file_size_limit: fileSizeLimit, ...(allowedMimeTypes ? { allowed_mime_types: allowedMimeTypes } : {}) }) }), "create bucket")`
- L95: `fetch(`${api}/bucket`, { method: "POST", headers, body: JSON.stringify({ id: bucket, name: bucket, public: false, file_size_limit: fileSizeLimit, ...(allowedMimeTypes ? { allowed_mime_types: allowedMimeTypes } : {}) }) })`
- L95: `JSON.stringify({ id: bucket, name: bucket, public: false, file_size_limit: fileSizeLimit, ...(allowedMimeTypes ? { allowed_mime_types: allowedMimeTypes } : {}) })`

Returns:

- L93: `"updated" as const`
- L96: `"created" as const`

## src/proxy.ts

[Open source](../../../../src/proxy.ts) · 194 lines · server or shared module

Dependencies: `next/server`, `next-auth/jwt`, `@prisma/client`, `@/lib/dev-login-policy`.

### proxy

Source lines 108–179. Async function.

Inputs: `request: NextRequest`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L116: `pathname === "/api/productivity/assistant/service"` → `return NextResponse.next();`
- L118: `isPublicPage || isPublicApi` → `{ return NextResponse.next(); }`
- L131: `token?.devLogin && !canUseDevSession()` → `token = null;`
- L135: `token && pathname === "/"` → `{ const homePath = ROLE_HOME_PATHS[token.role] ?? ROLE_HOME_PATHS.student; return NextResponse.redirect(new URL(homePath, request.url)); }`
- L140: `token` → `{ // Marketplace is students-only — reject/redirect anyone else who // navigates there directly (AGENTS.md §9's "Routing" level). const isMarketplacePath = MARKETPLACE_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix)); if (isMarketplacePath && token.role !== "student") { if (pathname.startsWith("/api/")) { return NextResponse.json({ error: "Marketplace is only available to students." }, `
- L144: `isMarketplacePath && token.role !== "student"` → `{ if (pathname.startsWith("/api/")) { return NextResponse.json({ error: "Marketplace is only available to students." }, { status: 403 }); } return NextResponse.redirect(new URL(ROLE_HOME_PATHS[token.role] ?? "/", request.url)); }`
- L145: `pathname.startsWith("/api/")` → `{ return NextResponse.json({ error: "Marketplace is only available to students." }, { status: 403 }); }`
- L157: `requiredRole && token.role !== requiredRole` → `{ if (pathname.startsWith("/api/")) { return NextResponse.json({ error: "You don't have access to this." }, { status: 403 }); } return NextResponse.redirect(new URL(ROLE_HOME_PATHS[token.role] ?? "/", request.url)); }`
- L158: `pathname.startsWith("/api/")` → `{ return NextResponse.json({ error: "You don't have access to this." }, { status: 403 }); }`
- L170: `pathname.startsWith("/api/")` → `{ return NextResponse.json({ error: "Not authenticated." }, { status: 401 }); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L113: `PUBLIC_PAGE_PATHS.includes(pathname)`
- L116: `NextResponse.next()`
- L117: `PUBLIC_API_PREFIXES.some((prefix) => pathname.startsWith(prefix))`
- L119: `NextResponse.next()`
- L127: `getToken({ req: request, secret: process.env.NEXTAUTH_SECRET, })`
- L131: `canUseDevSession()`
- L137: `NextResponse.redirect(new URL(homePath, request.url))`
- L143: `MARKETPLACE_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix))`
- L145: `pathname.startsWith("/api/")`
- L146: `NextResponse.json({ error: "Marketplace is only available to students." }, { status: 403 })`
- L148: `NextResponse.redirect(new URL(ROLE_HOME_PATHS[token.role] ?? "/", request.url))`
- L155: `pathname.match(/^\/(?:e-learning\|api\/elearning)\/([^/]+)/)`
- L158: `pathname.startsWith("/api/")`
- L159: `NextResponse.json({ error: "You don't have access to this." }, { status: 403 })`
- L161: `NextResponse.redirect(new URL(ROLE_HOME_PATHS[token.role] ?? "/", request.url))`
- L165: `NextResponse.next()`
- L170: `pathname.startsWith("/api/")`
- L171: `NextResponse.json({ error: "Not authenticated." }, { status: 401 })`
- L177: `loginUrl.searchParams.set("callbackUrl", pathname)`
- L178: `NextResponse.redirect(loginUrl)`

Returns:

- L116: `NextResponse.next()`
- L119: `NextResponse.next()`
- L137: `NextResponse.redirect(new URL(homePath, request.url))`
- L146: `NextResponse.json({ error: "Marketplace is only available to students." }, { status: 403 })`
- L148: `NextResponse.redirect(new URL(ROLE_HOME_PATHS[token.role] ?? "/", request.url))`
- L159: `NextResponse.json({ error: "You don't have access to this." }, { status: 403 })`
- L161: `NextResponse.redirect(new URL(ROLE_HOME_PATHS[token.role] ?? "/", request.url))`
- L165: `NextResponse.next()`
- L171: `NextResponse.json({ error: "Not authenticated." }, { status: 401 })`
- L178: `NextResponse.redirect(loginUrl)`

### anonymous@117:48

Source lines 117–117; nested in `proxy`. Synchronous function; may return a Promise.

Inputs: `prefix`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L117: `pathname.startsWith(prefix)`

Returns:

- L117: `pathname.startsWith(prefix)`

### anonymous@143:62

Source lines 143–143; nested in `proxy`. Synchronous function; may return a Promise.

Inputs: `prefix`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L143: `pathname.startsWith(prefix)`

Returns:

- L143: `pathname.startsWith(prefix)`

