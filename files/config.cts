const Groups: { [key: string]: string } = {
  owner: "",
  administrator: "",
  moderator: "",
  support: "",
};

const roleHierarchy: string[] = ["owner", "administrator", "moderator", "support"];

const From = (permission: keyof typeof Groups): string[] => {
  const index = roleHierarchy.indexOf(permission as string);
  if (index === -1) {
    throw new Error(`Permission "${permission}" not valid.`);
  }

  return roleHierarchy.slice(0, index + 1).map((role) => Groups[role]);
};

const Config = {
  command_prefix: "!", // The prefix for commands, e.g. /ban, /kick, etc.
  lang: "en", // Language for the bot

  discord_bot_token: "",

  // node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  encrypt_key: "",

  requestConfig: {
    // DO NOT PROVIDE THE FOLLOWING INFORMATION TO ANYONE

    // Format: `${baseUrl}:${port}/${resourceName}/processDiscordRequest`
    baseUrl: "http://localhost", // Base url for all requests
    path: "processRequest",
    port: 30120, // Your FiveM Server Port
    resourceName: "cs_api", // Resource name, do not change this if you do not know what you're doing

    authorization: "", // Encryption token, make sure you generate a new one
  },

  useAllowedServersWhitelist: false,
  allowedServersWhitelist: [
    "guild_id_1" // <- Example guild ID, replace with your actual guild ID
  ] as string[],

  useAllowedChannelsWhitelist: false,
  allowedChannelsWhitelist: [
    "channel_id_1", // <- Example channel ID, replace with your actual channel ID
  ] as string[],

  permissions: {
    all: [
      // Identifiers here will be able to use all commands.
      ...From("owner"), // Important to use ... to spread the array. We do this in case we want to add more roles / user id's in the future.
    ],
    changeplayername: [] as string[],
    ban: [] as string[],
    unban: [] as string[],
    kick: [] as string[],
    skin: [] as string[],
    revive: [] as string[],
    giveitem: [] as string[],
    removeitem: [] as string[],
    heal: [] as string[],
    txa: [] as string[],
    changelicense: [] as string[],
    setjob: [] as string[],
  } as { [key: string]: string[] },
};

export { Config };