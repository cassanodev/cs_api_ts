import { Config } from "./config.cts";

const lang: string = Config.lang;

type LocaleStructure = {
  errors?: Record<string, string>;
  actions?: {
    errors?: Record<string, string>;
  };
};

const Locales: Record<string, LocaleStructure> = {};

Locales["en"] = {
  errors: {
    no_permission_to_perform_action:
      "You don't have permission to perform this action.",
    invalid_request: "Invalid request.",
    cannot_perform_action_this_server:
      "You cannot perform actions on this server.",
    cannot_perform_action_this_channel:
      "You cannot perform actions in this channel.",
    not_allowed_to_perform_action: "You are not allowed to perform this action.",
    no_response_from_server: "No response from server.",
    unexpected_error: "An unexpected error occurred.",
    no_permissions_action: "No permissions for this action.",
    couldnot_build_body: "Could not build the request body.",
  },
  actions: {
    errors: {
      provide_user_id: "Please provide an user ID.",
      provide_ban_id: "Please provide a ban ID.",
      unrecognized_action: "Unrecognized action.",
    },
  },
};

const Translate = (path: string, ...args: (string | number)[]): string => {
  if (!path) {
    return "No path specified.";
  }

  const keys = path.split(".");
  let result: any = Locales[lang];

  if (!result) return path;

  for (const key of keys) {
    if (result && key in result) {
      result = result[key];
    } else {
      return path;
    }
  }

  if (typeof result === "string" && args.length > 0) {
    let i = 0;
    result = result.replace(/%s/g, () => String(args[i++] ?? "%s"));
  }

  return result;
};

export { Translate };