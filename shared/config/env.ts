import "server-only";

const getEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${key}. ` +
        `Add it to your .env.local file.`,
    );
  }
  return value;
};

// Getters so env vars are read on first use, not at module load time.
// This allows the build to succeed even without .env.local present.
export const env = {
  get aiApiKey() {
    return getEnv("AI_API_KEY");
  },
  get aiBaseUrl() {
    return getEnv("AI_BASE_URL");
  },
  get aiModel() {
    return getEnv("AI_MODEL");
  },
};
