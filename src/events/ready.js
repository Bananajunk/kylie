import { ActivityType, Events } from "discord.js";

export const name = Events.ClientReady;
export const once = true;

export async function execute(client) {
  console.log(`\n✅ Kylie is online!`);
  console.log(`   Logged in as: ${client.user.tag}`);
  console.log(`   Serving ${client.guilds.cache.size} server(s)`);
  console.log(`   Ready to respond to @${client.user.username} mentions\n`);

  // Set the bot's presence/status
  client.user.setPresence({
    activities: [
      {
        name: "@me for help!",
        type: ActivityType.Listening,
      },
    ],
    status: "online",
  });
}
