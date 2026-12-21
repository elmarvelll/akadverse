# AI boundaries

Academic AI ingestion and explanation use the existing adapter in src/services/e-learning/ai-ingest/client.ts. Its transport and domain-specific response parsing remain together to preserve contracts. Learning AI orchestration, metering, workers and revision scheduling remain academic services. Productivity assistant service retains its HTTP transport, signed delegation, store and tool definitions, and the Python app remains deployed separately.

AI callback paths, HMAC and RS256 checks, tool allowlists, model parameters, prompts, retries, request timeouts, usage limits and streaming were not redesigned. Live paid calls are not a regression-testing strategy; tests use the existing fake providers and local fixtures. See the feature reference documents for protocol details.
