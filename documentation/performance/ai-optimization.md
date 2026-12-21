# AI performance findings

AI requests can include document processing, streamed assistant responses and revision workers. Existing timeouts, retries, polling, usage metering and idempotency remain. No model, context cap, prompt, scheduling algorithm or paid provider request was changed to pursue unmeasured speedups. Live AI latency was not measured. Optimize only after per-operation timing and duplicate-request evidence are collected.
