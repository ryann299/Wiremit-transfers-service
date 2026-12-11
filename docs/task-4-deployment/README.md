# Task 4 — Run it anywhere

With Docker and Compose installed, run docker compose up --build in the repository root. Open http://localhost:3000. Stop with docker compose down. The app starts with a seeded SQLite database on its first run. A named volume preserves the database.

Copy .env.example to .env to override PORT or DATABASE_PATH. Keep the database inside data/ to use the mounted volume. The Docker image runs the Node.js server as a non-root user and the build context excludes machine-local files.

The GitHub Actions workflow runs npm test with Node.js 24 on pushes and pull requests. The local tests passed. See Actions for hosted results. The container build has yet to be verified.

[Dockerfile](../../Dockerfile) · [Compose](../../docker-compose.yml) · [Environment example](../../.env.example) · [Workflow](../../.github/workflows/tests.yml)
