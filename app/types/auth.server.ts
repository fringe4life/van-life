import type { UserId } from "~/types/ids";
import type { User } from "~/types/index.server";
import type { Replace } from ".";

export type AuthenticatedUser = Replace<User, "id", UserId>;
