# API documentation

[Endpoint inventory](endpoint-inventory.md) enumerates every current route handler and exported HTTP method. [OpenAPI](openapi.yaml) documents the manually inspected document-access and institution-discovery contracts. It is intentionally a verified subset; undocumented financial/AI payloads must be read in their existing controller/service contracts rather than inferred from filenames.

NextAuth session cookies authenticate browser endpoints. Public signup/password-reset handlers validate their own inputs. Webhooks use their existing signature/service authentication and cron handlers use the existing cron secret. No public Swagger UI is added. Full schema-level OpenAPI coverage is outstanding; the endpoint inventory does not substitute for it.
