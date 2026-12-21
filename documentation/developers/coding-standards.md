# Coding and ownership conventions

Keep framework page/layout/route/loading/error filenames in app. Put React components in PascalCase files and keep use client/use server boundaries explicit. Existing mini-feature service filenames are preserved when renaming adds no value; newly split business services use .service.ts, policies .policy.ts and dedicated repositories .repository.ts.

Use @/ for source imports; @/services now resolves directly to src/services through the normal alias. Keep feature-specific hooks/types/constants beside their owner and global hooks/components small. Do not create empty layers or indiscriminate barrels. Before moving code inspect package scripts, mocks, CSS, runtime loaders, CI, documentation and links. Run affected tests between batches.
