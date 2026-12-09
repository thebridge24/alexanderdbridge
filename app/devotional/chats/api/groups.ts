import { requestChatApi } from "./client";
import type { NewGroupData } from "../types/types";
import { isChatConversationSummary } from "./conversations";
import type { GroupConversationSummary } from "../types/api";

type CreateGroupInput = Pick<
    NewGroupData,
    "name" | "avatar" | "description" | "memberIds" | "visibility"
>;

export async function createChatGroup(
    group: CreateGroupInput,
    accessToken: string,
    signal: AbortSignal,
): Promise<GroupConversationSummary> {
    let body: unknown;
    if (group.avatar) {
        const formData = new FormData();
        formData.set("name", group.name);
        formData.set("description", group.description);
        formData.set("memberIds", JSON.stringify(group.memberIds));
        formData.set("visibility", group.visibility);
        formData.set("avatar", group.avatar);
        body = formData;
    } else {
        body = {
            name: group.name,
            description: group.description,
            memberIds: group.memberIds,
            visibility: group.visibility,
        };
    }

    const data = await requestChatApi(
        "/conversations/groups",
        accessToken,
        signal,
        {
            method: "POST",
            body,
        },
    );

    if (!isChatConversationSummary(data) || data.type !== "group") {
        throw new Error("The chat service returned an invalid group.");
    }

    return data;
}
