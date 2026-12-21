# Frontend extraction

Features follow module, role, existing mini-feature and technical responsibility. Original page implementations became views/PageView.tsx; page.tsx files are lightweight default-export adapters. Existing layouts became feature layout implementations while Next layout.tsx adapters preserve inheritance. Error adapters keep use client. Original Server/Client directives, Server Actions, CSS modules, assets, Suspense and route props are retained.

Generic view filenames are scoped by their feature path. More descriptive view names can be introduced in smaller future changes; no component rewriting was required for extraction. Existing mini-feature names remain where renaming would create unnecessary churn. There is no new design system.
