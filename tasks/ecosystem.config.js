// Windows-friendly pm2 config for local dev.
// Usage (from repo root, in PowerShell):
//   .\tasks\dev-windows.ps1
// Requires Python 3.13 and Node 22.14 on PATH (see script).

module.exports = {
  apps: [
    {
      name: "dev:webapi:srv",
      cwd: "src/webapi/srv",
      interpreter: "none",
      windowsHide: true,
      script:
        "C:\\\\Users\\\\sungs\\\\Workstation\\\\LifeOs\\\\.build-cache\\\\venv\\\\Scripts\\\\python.exe",
      args: "-m watchfiles jupiter.webapi.jupiter.sync_main . ../../core ../../alib/py/framework",
      log_file: "../../.build-cache/run/dev/webapi.log",
      env: {
        ENV: "local",
        INSTANCE: "dev",
        PY_COLORS: "1",
        PYTHONPATH:
          "C:\\\\Users\\\\sungs\\\\Workstation\\\\LifeOs\\\\src\\\\webapi\\\\srv;C:\\\\Users\\\\sungs\\\\Workstation\\\\LifeOs\\\\src\\\\core;C:\\\\Users\\\\sungs\\\\Workstation\\\\LifeOs\\\\src\\\\alib\\\\py\\\\framework",
        SQLITE_DB_URL:
          "sqlite+aiosqlite:///../../../.build-cache/run/dev/jupiter.sqlite",
        PORT: "8004",
        WEBAPI_STORAGE_ENGINE: "sqlite",
        AUTH_PROVIDER: "local",
        EMAIL_VERIFICATION_STRATEGY: "none",
        TELEMETRY: "local",
        WEBAPI_SEARCH: "sql",
        CRM: "noop",
        WEBAPI_EMAIL_SENDER: "noop",
        POSTGRES_DB_URL:
          "postgresql+asyncpg://jupiter:secret@127.0.0.1:1/disabled",
        ALEMBIC_INI_PATH: "../../core/migrations/alembic.sqlite.ini",
        ALEMBIC_MIGRATIONS_PATH: "../../core/migrations/sqlite",
      },
    },
    {
      // Generates habit/chore inbox tasks on schedule (prod runs this as a cron container).
      name: "dev:webapi:gen-do-all",
      cwd: "src/webapi/gen-do-all",
      interpreter: "none",
      windowsHide: true,
      script:
        "C:\\\\Users\\\\sungs\\\\Workstation\\\\LifeOs\\\\.build-cache\\\\venv\\\\Scripts\\\\python.exe",
      args: "-m jupiter_webapi_gen_do_all.jupiter",
      env: {
        ENV: "local",
        INSTANCE: "dev",
        PYTHONPATH:
          "C:\\\\Users\\\\sungs\\\\Workstation\\\\LifeOs\\\\src\\\\webapi\\\\gen-do-all;C:\\\\Users\\\\sungs\\\\Workstation\\\\LifeOs\\\\src\\\\core;C:\\\\Users\\\\sungs\\\\Workstation\\\\LifeOs\\\\src\\\\alib\\\\py\\\\framework",
        SQLITE_DB_URL:
          "sqlite+aiosqlite:///../../../.build-cache/run/dev/jupiter.sqlite",
        WEBAPI_STORAGE_ENGINE: "sqlite",
        WEBAPI_CRON_EXECUTION_MODE: "run-forever",
        AUTH_PROVIDER: "local",
        EMAIL_VERIFICATION_STRATEGY: "none",
        TELEMETRY: "local",
        WEBAPI_SEARCH: "sql",
        CRM: "noop",
        WEBAPI_EMAIL_SENDER: "noop",
        POSTGRES_DB_URL:
          "postgresql+asyncpg://jupiter:secret@127.0.0.1:1/disabled",
        ALEMBIC_INI_PATH: "../../core/migrations/alembic.sqlite.ini",
        ALEMBIC_MIGRATIONS_PATH: "../../core/migrations/sqlite",
      },
    },
    {
      name: "dev:api",
      cwd: "src/api",
      interpreter: "none",
      windowsHide: true,
      script:
        "C:\\\\Users\\\\sungs\\\\Workstation\\\\LifeOs\\\\.build-cache\\\\venv\\\\Scripts\\\\python.exe",
      args: "-m watchfiles jupiter.api.jupiter.sync_main . ../alib/py/framework",
      log_file: "../../.build-cache/run/dev/api.log",
      env: {
        ENV: "local",
        INSTANCE: "dev",
        PORT: "8020",
        PYTHONPATH:
          "C:\\\\Users\\\\sungs\\\\Workstation\\\\LifeOs\\\\src\\\\api;C:\\\\Users\\\\sungs\\\\Workstation\\\\LifeOs\\\\src\\\\core;C:\\\\Users\\\\sungs\\\\Workstation\\\\LifeOs\\\\src\\\\alib\\\\py\\\\framework",
        WEBAPI_SERVER_HOST: "localhost",
        WEBAPI_SERVER_PORT: "8004",
        AUTH_PROVIDER: "local",
        EMAIL_VERIFICATION_STRATEGY: "none",
        TELEMETRY: "local",
        CRM: "noop",
      },
    },
    {
      name: "dev:mcp",
      cwd: "src/mcp",
      interpreter: "none",
      windowsHide: true,
      script:
        "C:\\\\Users\\\\sungs\\\\Workstation\\\\LifeOs\\\\.build-cache\\\\venv\\\\Scripts\\\\python.exe",
      args: "-m watchfiles jupiter.mcp.jupiter.sync_main . ../alib/py/framework",
      log_file: "../../.build-cache/run/dev/mcp.log",
      env: {
        ENV: "local",
        INSTANCE: "dev",
        PORT: "8030",
        PYTHONPATH:
          "C:\\\\Users\\\\sungs\\\\Workstation\\\\LifeOs\\\\src\\\\mcp;C:\\\\Users\\\\sungs\\\\Workstation\\\\LifeOs\\\\src\\\\core;C:\\\\Users\\\\sungs\\\\Workstation\\\\LifeOs\\\\src\\\\alib\\\\py\\\\framework",
        WEBAPI_SERVER_HOST: "localhost",
        WEBAPI_SERVER_PORT: "8004",
        AUTH_PROVIDER: "local",
        EMAIL_VERIFICATION_STRATEGY: "none",
        TELEMETRY: "local",
        CRM: "noop",
      },
    },
    {
      name: "dev:webui",
      cwd: "src/webui",
      interpreter: "none",
      windowsHide: true,
      script: "cmd.exe",
      args: "/c npx remix dev",
      log_file: "../../.build-cache/run/dev/webui.log",
      env: {
        INSTANCE: "dev",
        VERSION: "1.3.3",
        AUTH_PROVIDER: "local",
        EMAIL_VERIFICATION_STRATEGY: "none",
        TELEMETRY: "local",
        CRM: "noop",
        WEBAPI_SERVER_HOST: "localhost",
        WEBAPI_SERVER_PORT: "8004",
        WEBAPI_PROGRESS_REPORTER_URL: "ws://localhost:8004/progress-reporter",
        WEBAPI_URL: "http://localhost:8004",
        API_URL: "http://localhost:8020",
        MCP_URL: "http://localhost:8030",
        WEBUI_URL: "http://localhost:10020",
        PUBLISHED_URL: "http://localhost:10040",
        DOCS_URL: "http://localhost:8000",
        PORT: "10020",
        NODE_OPTIONS: "--trace-warnings",
      },
    },
  ],
};
