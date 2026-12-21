# Module integration

Core identity is shared by the hubs, Marketplace, Productivity and the academic portal. Academic records have their own database. Hub cards expose existing available modules and do not grant access. Academic permissions come from role/profile/membership checks; Marketplace administration comes from isAdmin independently of academic roles. An arbitrary URL or signup role cannot grant a workspace.

Use the narrowest shared scope: classroom/Study Zone rendering lives in academic shared UI; dropdown and scroll primitives live globally. Domain-specific OTP handoff policy remains with marketplace delivery rather than being merged with account signup/password-reset OTP services.
