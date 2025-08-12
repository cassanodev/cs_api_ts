import { Config } from "./config.cts";
import axios from "axios";
import { Translate } from "./locales.cts";
import { Message } from "discord.js";

const serverEndpoint = `${Config.requestConfig.baseUrl}:${Config.requestConfig.port}/${Config.requestConfig.resourceName}/${Config.requestConfig.path}`;

interface PostServerResponse {
  [key: string]: any;
}

const postServer = async (data: object): Promise<PostServerResponse | null> => {
  try {
    const response = await axios.post(serverEndpoint, data, {
      headers: {
        "Content-Type": "application/json",
        Authorization: Config.requestConfig.authorization,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error in postServer():", error);
    return null;
  }
};

interface CanPerformActionResult {
  isAllowedToPerformAction: boolean;
  errorMessage?: string;
}

const canPerformAction = async (
  message: Message,
  action: string
): Promise<CanPerformActionResult> => {
  try {
    if (
      Config.useAllowedServersWhitelist &&
      !Config.allowedServersWhitelist.includes(message.guild!.id)
    ) {
      return {
        isAllowedToPerformAction: false,
        errorMessage: Translate("errors.cannot_perform_action_this_server"),
      };
    }

    if (
      Config.useAllowedChannelsWhitelist &&
      !Config.allowedChannelsWhitelist.includes(message.channel.id)
    ) {
      return {
        isAllowedToPerformAction: false,
        errorMessage: Translate("errors.cannot_perform_action_this_channel"),
      };
    }

    const permissions = [
      ...(Config.permissions.all || []),
      ...(Config.permissions[action] || []),
    ];

    if (!permissions.length) {
      return {
        isAllowedToPerformAction: false,
        errorMessage: Translate("errors.no_permissions_action"),
      };
    }

    const member = await message.guild!.members.fetch(message.author.id);

    const meetPermissions =
      member.roles.cache.some((role) => permissions.includes(role.id)) ||
      permissions.includes(message.author.id);

    return { isAllowedToPerformAction: meetPermissions };
  } catch (error) {
    console.error(
      "Error in canPerformAction(): Error checking permissions:",
      error
    );
    return {
      isAllowedToPerformAction: false,
      errorMessage: Translate("errors.unexpected_error"),
    };
  }
};

const actionExists = (actionName: string): boolean => {
  try {
    return (
      actionName !== "all" &&
      Object.keys(Config.permissions).includes(actionName)
    );
  } catch (error) {
    console.error(
      "Error in actionExists(): Error verifying if the action exists:",
      error
    );
    return false;
  }
};

interface BuildBodyData {
  action: string;
  args: string[];
  userData: {
    discordId: string;
    discordUsername: string;
  };
  serverData: {
    serverId: string;
    channelId: string;
  };
  error?: string;
}

const buildBody = (
  action: string,
  message: Message,
  args: string[]
): BuildBodyData => {
  try {
    return {
      action: action,
      args: args,
      userData: {
        discordId: message.author.id,
        discordUsername: message.author.username,
      },
      serverData: {
        serverId: message.guild!.id,
        channelId: message.channel.id,
      },
    };
  } catch (error) {
    return { error: Translate("errors.couldnot_build_body") } as BuildBodyData;
  }
};

export { postServer, actionExists, canPerformAction, buildBody };