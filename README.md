# Wiremit Transfers

A demo dashboard for sending USD to saved recipients, checking fees, and viewing or cancelling transfers. The frontend uses plain HTML, CSS, and JavaScript. The API uses Node.js and SQLite with no npm dependencies.

## Run locally

1. Clone or download this repository and open a terminal in the folder containing `package.json`.
2. Make sure `node --version` reports **Node.js 24 or newer**.
3. Run `npm start`.
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

The first run creates `data/wiremit.db` and loads three demo customers, four saved recipients, and ten sample transfers. Stop the server with **Ctrl+C**.

### Visual Studio Community

With a .NET 11 SDK and Node.js 24 or newer on PATH, open `Wiremit.csproj` via **File → Open → Project/Solution**. Press **F5**, then open [http://localhost:3307](http://localhost:3307). The small C# launcher starts the same JavaScript server on port 3307 and closes it when you stop debugging.

### VS Code

Open the repository folder and press **F5** to use the **Run Wiremit** configuration, or run `npm start` in the integrated terminal. Open [http://localhost:3000](http://localhost:3000).

### Docker

With Docker and Compose installed, run `docker compose up --build` and open [http://localhost:3000](http://localhost:3000). Compose stores the SQLite database in a named volume. To customize the port or database path, copy `.env.example` to `.env`. Keep the path inside `data/` to use the volume. For plain Node, load the same settings with `node --env-file=.env server.js`.

## Tests and SQL reports

```sh
npm test
npm run reports
```

The tests use an in-memory database and cover fee rounding, API health, transfer creation and cancellation, status filtering, and invalid input. The reports show overdue pending transfers, current-month amounts and fees by customer, and customers who have never sent a transfer.

## Code map

| File | What it does |
| --- | --- |
| [index.html](index.html) | Transfer form and history table |
| [style.css](style.css) | Layout, colors, status badges, and mobile styling |
| [dashboard.js](dashboard.js) | Loads customers and recipients, previews fees, and calls the API |
| [fees.js](fees.js) | Converts USD amounts to cents and applies the fee rules |
| [server.js](server.js) | Serves the dashboard and validates and saves transfers |
| [database.js](database.js) | Opens SQLite and initializes it from the schema and seed data |
| [queries.sql](queries.sql) | The three SQL reports |
| [Program.cs](Program.cs) | Launcher used by Visual Studio |

## Practical tasks

1. [Database](docs/task-1-database/README.md)
2. [Fee calculation](docs/task-2-fees/README.md)
3. [Transfer API](docs/task-3-api/README.md)
4. [Docker and CI](docs/task-4-deployment/README.md)
5. [Interview demo](docs/task-5-presentation/README.md)

## Demo walkthrough

1. Select a demo customer and one of their saved recipients.
2. Enter **USD 75.50**. The fee is **USD 2.27** and the total is **USD 77.77**. Create the transfer and find it under **Pending**.
3. Try **USD 9.99** to see the validation error.
4. Cancel the transfer you created and filter the history by **Cancelled**.
5. Run `npm run reports` to show the three SQL queries in action.

## Design choices and remaining work

The focus is an easy-to-explain path from the form through the API to SQLite. Amounts run from **USD 10 to USD 1,000 inclusive**. The fee is **3%**, with a **USD 2.00 minimum**. Money is stored as integer cents so the fee and total can be calculated without floating-point rounding surprises. New transfers start as `PENDING` and only pending transfers can be cancelled.

The monthly report uses the Harare calendar month and includes all transfer statuses. Demo customers are selectable without authentication and all transfers are simulated. A production version would add authentication, customer-level authorization, a payment provider, and duplicate-request protection. The Docker and GitHub Actions files are included. Docker execution and a hosted CI run remain unverified.

