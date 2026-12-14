// Safety limits for running code and saving snippets. Change them in .env.
export const LIMITS = {
  timeoutMs: Number(process.env.RUN_TIMEOUT_MS || 10000), // longest a program may run
  maxBytes: Number(process.env.MAX_OUTPUT_BYTES || 65536), // longest output we keep
  maxCode: Number(process.env.MAX_CODE_BYTES || 100000), // biggest code we accept
  maxConcurrent: Number(process.env.MAX_CONCURRENT_RUNS || 3), // runs at the same time
};
