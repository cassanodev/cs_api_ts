import { Config } from "./config.cts";
import { Client, GatewayIntentBits, Message } from "discord.js";
import { postServer, actionExists, canPerformAction, buildBody } from "./utils.cts";
import { Translate } from "./locales.cts";

const discord_bot_token: string = Config.discord_bot_token;

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

const onReady = (): void => {
  if (client.user) {
    console.log(`Discord Bot Connected As ${client.user.tag}`);
  }
};

const onMessage = async (message: Message) => {
  try {
    if (message.author.bot) return;
    if (!message.content.startsWith(Config.command_prefix)) return;

    const msgSplitted = message.content.trim().split(/\s+/);
    if (!msgSplitted.length) return;

    const action = msgSplitted[0].substring(1).toLowerCase();
    if (!actionExists(action)) return;

    const { isAllowedToPerformAction, errorMessage } = await canPerformAction(
      message,
      action
    );

    if (!isAllowedToPerformAction) {
      message.reply(errorMessage || Translate("errors.not_allowed_to_perform_action"));
      return;
    }

    const args = msgSplitted.slice(1);
    const body = buildBody(action, message, args);

    if (!body || (body as any).error) {
      return message.reply((body as any)?.error || body);
    }

    const res = await postServer(body);
    message.reply(res || Translate("errors.no_response_from_server"));
  } catch (error) {
    console.error("Error processing message:", error);
    try {
      message.reply(Translate("errors.unexpected_error"));
    } catch {
      
    }
  }
};

client.on("ready", onReady);
client.on("messageCreate", onMessage);
client.login(discord_bot_token);