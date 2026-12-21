# Current system architecture

AkadVerse is a Next.js 16.3.3 modular monolith with a separate Python productivity AI service and the retained standalone schedule-manager exporter. UI routes compose feature views; API routes and Server Actions invoke services. Core identity, Marketplace and Productivity use the composed Core Prisma runtime. Academic records use a separately generated academic Prisma client. There is no cross-database transaction or foreign key.

`src/auth.ts` contains NextAuth v4 configuration. `src/proxy.ts` verifies JWTs and routes users, while services retain fresh account, institutional, department and resource authorization. Marketplace requires student role; platform administration uses the independent isAdmin flag. A Level Adviser is a faculty appointment, not a new login role.

The restructuring does not add unimplemented assignments, assessments, dean/VC portals or product features. Existing retired UI remains retired. Review the [audit](../audits/restructuring-report.md) for verification limits.
