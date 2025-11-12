import cron from "node-cron";
import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";

const db = new Low(new JSONFile("./data/reports.json"), { reports: [] });

export function setupScheduler(client) {
  // Daily report reminder
  cron.schedule("0 21 * * *", async () => {
    for (const [id, user] of client.users.cache) {
      try {
        await user.send("🌙 Don’t forget to write your daily report! Use `/report create`");
      } catch (err) {}
    }
  });

  // Weekly summary (Sunday)
  cron.schedule("0 20 * * 0", async () => {
    await db.read();
    const grouped = {};

    for (const r of db.data.reports) {
      grouped[r.user_id] = grouped[r.user_id] || [];
      grouped[r.user_id].push(r.report);
    }

    for (const [userId, reports] of Object.entries(grouped)) {
      const user = await client.users.fetch(userId);
      const summary = reports.slice(-7).join("\n\n");
      await user.send(`📅 **Weekly Summary**\n\n${summary}`);
    }
  });
}
