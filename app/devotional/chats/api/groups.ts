import { requestChatApi } from "./client";
import { isChatConversationSummary } from "./conversations";
import type { GroupConversationSummary } from "../types/api";
import type { NewGroupData } from "../types/types";

type CreateGroupInput = Pick<
    NewGroupData,
    "name" | "description" | "memberIds" | "visibility"
>;

export async function createChatGroup(
    group: CreateGroupInput,
    accessToken: string,
    signal: AbortSignal,
): Promise<GroupConversationSummary> {
    const data = await requestChatApi(
        "/conversations/groups",
        accessToken,
        signal,
        {
            method: "POST",
            body: group,
        },
    );

    if (!isChatConversationSummary(data) || data.type !== "group") {
        throw new Error("The chat service returned an invalid group.");
    }

    return data;
}
