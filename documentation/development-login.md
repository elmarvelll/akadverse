# Development authentication

The passwordless test-student provider and its login button have been removed. There is no development login switch or automatic test-account creation during sign-in.

Run the application in development mode to use the database configured in `.env.development.local`. People sign in with their actual account email and password, or a configured Google/Microsoft provider. A separate test database does not require a special authentication provider.

Existing cookies issued by the former test-user provider are rejected. Users must sign in normally. This change does not delete database accounts or change their passwords.
