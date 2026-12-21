# General workspaces

Student and faculty dashboard card grids are extracted to src/features/workspace/student and faculty. Shared navbar/components are in workspace/shared. Student cards retain their original module availability and isAdmin visibility; faculty retains its academic card. Canonical routes are /student/dashboard and /faculty/dashboard. HOD/DAPU enter their academic portals directly. The admin-role placeholder and independent management overview remain separate interfaces.

The global AuthContext remains session-backed; provider scope is unchanged. Sidebar links do not authorize API access. Retired AI Studio and Main Menu views remain notFound and the developer-deleted faculty copies remain absent. Platform navigation, proxy and redirect regressions cover the mapping; authenticated browser behavior still requires a running isolated app.
