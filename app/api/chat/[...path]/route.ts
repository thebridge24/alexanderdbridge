import { NextRequest, NextResponse } from "next/server";

type RouteContext = {
    params: Promise<{ path: string[] }>;
};

async function proxyChatRequest(
    request: NextRequest,
    { params }: RouteContext
) {
    const backendUrl = process.env.CHAT_BACKEND_URL?.replace(/\/+$/, "");
    if (!backendUrl) {
        return NextResponse.json(
            {
                success: false,
                code: "CHAT_SERVICE_UNAVAILABLE",
                message: "Chat service is not configured.",
            },
            { status: 503 }
        );
    }

    const authorization = request.headers.get("authorization");
    if (!authorization?.startsWith("Bearer ")) {
        return NextResponse.json(
            {
                success: false,
                code: "UNAUTHORIZED",
                message: "Authentication is required.",
            },
            { status: 401 }
        );
    }

    const { path } = await params;
    const incomingUrl = new URL(request.url);
    const targetUrl = `${backendUrl}/${path.map(encodeURIComponent).join("/")}${incomingUrl.search}`;
    const headers = new Headers({ Authorization: authorization });
    const contentType = request.headers.get("content-type");
    if (contentType) headers.set("content-type", contentType);

    try {
        const upstream = await fetch(targetUrl, {
            method: request.method,
            headers,
            body: request.method === "GET" || request.method === "HEAD"
                ? undefined
                : await request.arrayBuffer(),
            cache: "no-store",
            signal: AbortSignal.timeout(15_000),
        });
        const responseHeaders = new Headers();
        const upstreamContentType = upstream.headers.get("content-type");
        if (upstreamContentType) responseHeaders.set("content-type", upstreamContentType);
        responseHeaders.set("cache-control", "no-store");

        return new Response(upstream.body, {
            status: upstream.status,
            headers: responseHeaders,
        });
    } catch (error) {
        console.error("Chat backend proxy request failed:", error);
        return NextResponse.json(
            {
                success: false,
                code: "CHAT_SERVICE_UNAVAILABLE",
                message: "Chat service is temporarily unavailable.",
            },
            { status: 503 }
        );
    }
}

export const GET = proxyChatRequest;
export const POST = proxyChatRequest;
export const PATCH = proxyChatRequest;
export const DELETE = proxyChatRequest;
