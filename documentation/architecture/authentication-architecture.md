# Authentication

NextAuth v4 authOptions are in src/auth.ts; this is a relocation of the existing configuration, not an Auth.js version migration. Credentials, configured Google/Microsoft providers, JWT/session callbacks, Google signup token handling and legacy account compatibility are retained. Module augmentation remains in src/types/next-auth.d.ts.

Proxy imports only the lightweight JWT helpers and development-session policy. It does not import Prisma or the full provider configuration. Canonical academic and general workspace paths enforce the token role before route rendering. APIs still perform resource and fresh membership checks. Unauthenticated callbacks now retain the original query string along with the pathname.

Microsoft appearance depends on provider configuration; local UI preview remains intentionally different from deployed configuration. No OAuth client or live environment variable was changed.
