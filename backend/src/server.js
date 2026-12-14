// Starts the server:  npm run dev
import { app } from "./app.js";
import { config } from "./config.js";

app.listen(config.port, config.host, () => {
    console.log(`API running at http://${config.host}:${config.port}`);
    if (!config.adminKey) {
        console.warn("Warning: ADMIN_KEY is empty, so anyone who can reach this server can add products.");
    }
});
