export type AppEnvironment = "development" | "test" | "production";

export type BaseConfig = {
  appName: string;
  environment: AppEnvironment;
};

export function readBaseConfig(env: NodeJS.ProcessEnv): BaseConfig {
  const environment = parseEnvironment(env.NODE_ENV);

  return {
    appName: env.APP_NAME ?? "Lifty",
    environment
  };
}

function parseEnvironment(value: string | undefined): AppEnvironment {
  if (value === "production" || value === "test" || value === "development") {
    return value;
  }

  return "development";
}
