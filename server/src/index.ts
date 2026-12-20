import { createApp } from "./app.js";
import { pool } from "./db.js";

const port = Number(process.env.PORT) || 3001;
createApp(pool).listen(port, () => console.log(`API on http://localhost:${port}`));
