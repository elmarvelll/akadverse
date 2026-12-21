# Authorization invariants

Proxy JWT checks are the first gate. APIs and services retain fresh identity/membership checks, role-specific academic profiles, faculty course assignments, HOD department scoping, student approved registration, and independent marketplace admin permissions. UI navigation and route parameters grant nothing.

Document access verifies session, material, offering and user authority before issuing a 60-second private storage link. Local filesystem links retain HMAC and expiry checks and reject paths escaping the local root. Marketplace and password-reset OTP flows retain separate domain rules. No permission guard was removed to simplify architecture.
