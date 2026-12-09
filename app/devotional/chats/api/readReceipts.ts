import { requestChatApi } from "./client";
import { isRecord } from "./validation";

export async function fetchConversationReadThrough(
    conversationId: string,
    accessToken: string,
    signal: AbortSignal,
): Promise<string | null> {
    const data = await requestChatApi(
        `/conversations/${encodeURIComponent(conversationId)}/read`,
        accessToken,
        signal,
    );

    if (
        !isRecord(data) ||
        !(
            data.readThroughAt === null ||
            (typeof data.readThroughAt === "string" &&
                Number.isFinite(Date.parse(data.readThroughAt)))
        )
    ) {
        throw new Error("The chat service returned an invalid read receipt.");
    }

    return data.readThroughAt;
}
