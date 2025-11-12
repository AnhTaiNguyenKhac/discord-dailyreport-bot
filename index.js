import { Client, GatewayIntentBits, Collection } from "discord.js";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { setupScheduler } from "./utils/scheduler.js";

dotenv.config();

// Tạo client Discord
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.DirectMessages],
});

// Collection lưu commands
client.commands = new Collection();

// ==========================
// Load slash commands
// ==========================
const commandFiles = fs.readdirSync(path.join("./commands")).filter(f => f.endsWith(".js"));
for (const file of commandFiles) {
  const command = await import(`./commands/${file}`);
  client.commands.set(command.data.name, command);
}

// ==========================
// Load event handlers
// ==========================
const eventFiles = fs.readdirSync(path.join("./events")).filter(f => f.endsWith(".js"));
for (const file of eventFiles) {
  const event = await import(`./events/${file}`);
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args, client));
  } else {
    client.on(event.name, (...args) => event.execute(...args, client));
  }
}

// ==========================
// Login bot
// ==========================
client.login(process.env.DISCORD_TOKEN)
  .then(() => console.log("✅ Bot logged in successfully"))
  .catch(err => console.error("❌ Bot login failed:", err));

// ==========================
// Start cron jobs
// ==========================
setupScheduler(client);
