# Workspaces (student and faculty hubs)

The hubs are the card grids at `/student/dashboard` and `/faculty/dashboard`. Their UI is in `src/features/workspace/student` and `src/features/workspace/faculty`; the shared navbar is in `src/features/workspace/shared`. HOD and DAPU skip the hub and go straight to their E-Learning portal.

Each card opens a module (E-Learning, Marketplace, Productivity Layer). A card showing doesn't grant access; the module checks for itself. Users with the admin flag who belong to an institution also see an Admin card. Admins with no institution never see the hub; they go straight to `/super-admin/dashboard`.

The retired AI Studio and Main Menu pages return "not found".
