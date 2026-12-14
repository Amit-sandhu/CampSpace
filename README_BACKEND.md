# CampSpace backend (Node + Express + MySQL)

```
React app (Vite, :5173)  --/api-->  Node server (:5000)  -->  MySQL database "campspace_db"
                                        |
                                        +--> runs python / gcc / node ... in a temp folder (Code Editor)
```

There is **one** backend: the Node server in `server/`. It saves application data in MySQL (including separate Dashboard, Workspace Task Manager and Focus tables) and runs the Code Editor's programs.

## One-time setup

1. **Install MySQL** (MySQL Installer or XAMPP) and make sure it is running on port 3306.
2. **Install dependencies:** `npm install`
3. **Create your settings file:** copy `.env.example` to `.env` and set `DB_USER` / `DB_PASSWORD`
   (XAMPP default: user `root`, empty password).
4. **(Optional, for the Code Editor's MYSQL language)** run `server/code-runner/sandbox-user.sql` in MySQL Workbench
   or phpMyAdmin as root (change the password first) and put the same password in `.env` as `SANDBOX_DB_PASSWORD`.
5. **Start everything:** `npm run dev:all` (or two terminals: `npm run dev` and `npm run server`).

The server creates the database and every table by itself (from `server/schema.sql`) each time it starts.

## How the server is organised

| File | What it does |
|---|---|
| `server/index.js` | Starts the server. Lists which URL goes to which file. |
| `server/db.js` | The only file that talks to MySQL. Gives every route one function: `query(sql, values)`. |
| `server/schema.sql` | Every MySQL table. |
| `server/helpers.js` | Three tiny helpers: who is the user, clean up text, catch errors. |
| `server/save-to-folder.js` | Optional: also save a copy of a note / snippet / chat into a folder on this computer. |
| `server/routes/*.js` | One file per feature. Each is a short list of `GET / POST / PUT / DELETE` handlers. |
| `server/code-runner/` | Finds installed languages, runs the code, and runs MYSQL code in a safe scratch database. |

A route looks like this (from `server/routes/tasks.js`):

```js
router.get('/', handle(async (req, res) => {
  const tasks = await query('SELECT id, title FROM dashboard_tasks WHERE user_email = ?', [userEmail(req)]);
  res.json(tasks);
}));
```

## API

| URL | Methods | Used by |
|---|---|---|
| `/api/health` | GET | server + database check |
| `/api/auth/register`, `/api/auth/login` | POST | login page |
| `/api/notes` | GET, POST | Notepad |
| `/api/snippets`, `/api/snippets/:id` | GET, POST, PUT, DELETE | Code Editor (saved code) |
| `/api/languages`, `/api/run`, `/api/runs` | GET, POST, GET | Code Editor (run code, history) |
| `/api/events`, `/api/events/:id` | GET, POST, DELETE | Calendar |
| `/api/tasks`, `/api/tasks/:id` | GET, POST, PATCH, DELETE | Dashboard |
| `/api/workspace-tasks`, `/api/workspace-tasks/:id` | GET, POST, PUT, PATCH, DELETE | Workspace Task Manager (`workspace_api_tasks`) |
| `/api/campus-chat` | GET, POST | Campus Chat |
| `/api/ai-chats`, `/api/ai-chats/:id` | GET, POST, DELETE | Cami AI chats |
| `/api/class-sessions/...` | start, join, leave, end (POST), `:code` (GET) | Class Session |
| `/api/layouts`, `/api/layouts/:name` | GET, POST, DELETE | saved window layouts |
| `/api/focus/tasks`, `/api/focus/sessions`, `/api/focus/categories` | GET, POST, PUT, PATCH, DELETE | Focus page (see `docs/DBMS_INTEGRATION.md`) |

To add a feature: create a table in `schema.sql`, add a file in `server/routes/`, and add one `app.use(...)` line in `server/index.js`.

## Which languages can the Code Editor run?

A language works when its program is installed **and on your PATH** (restart the terminal after installing).
On start the server prints which ones it found.

| Language | Install | Check in terminal |
|---|---|---|
| JavaScript, TypeScript | nothing (uses Node + `tsx`) | - |
| Python | python.org (tick "Add to PATH") | `python --version` |
| C, C++ | MinGW-w64 / MSYS2 (gcc, g++) | `gcc --version` |
| Java | a **JDK** 11+ (not just a JRE) | `javac -version` |
| Go, Rust | go.dev, rustup.rs | `go version`, `rustc --version` |
| C# | .NET SDK | `dotnet --version` |
| Kotlin, Swift, PHP, Ruby, Lua, R, Bash | their usual installers | `kotlinc -version`, `php -v` ... |
| MYSQL | step 4 above | - |
| HTML, CSS, React | nothing - shown as a live preview | - |

Not installed = the dropdown shows "(not installed)". To add a language, add one entry in `server/code-runner/languages.js`.

Limits (change in `.env`): 10 s run time, 64 KB output, 100 KB code, 3 runs at once, 30 runs/minute per IP.

## Security (read this before putting it online)

* **Running code is not sandboxed.** Programs run as *your* user on *your* computer with a time/output limit, but they can
  still read files and use the network. That is fine on localhost (the server only listens on `127.0.0.1`).
  Do **not** expose it to the internet as-is.
* **"Save location" can write files anywhere on the computer running the server.** Same reason: keep it local.
* **Users are identified by the email in the browser session, which anyone can fake.** Passwords are stored hashed in
  MySQL, but real sessions (a login token) are the next step.
* The MYSQL language uses a separate MySQL user that can only touch databases named `campspace_sb_*`,
  never the real CampSpace tables.
* The server hides its own secrets (DB passwords etc.) from the programs it runs.

## Deploying

Vercel (where the GitHub OAuth function lives) cannot run this server. Host it somewhere that can run Node and MySQL
(Render, Railway, a VPS ...), then set `VITE_API_URL` on the frontend and `CORS_ORIGIN` on the server.
Read the security notes above first.

## Moving from the old two-backend version

Earlier versions had a second backend written in Java (port 5001) that used the database `campspace_db`.
That backend is gone; the Node server now uses `campspace_db` and the same tables, so data saved by the Java
backend is still there. Accounts made by the Java backend still log in (their password is upgraded to a safer
hash the first time they do). The old Node-only database `campspace` is no longer used and can be dropped:
`DROP DATABASE campspace;`
