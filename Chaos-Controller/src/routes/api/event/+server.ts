import { error, type RequestHandler } from '@sveltejs/kit';
import { events } from '#lib/events/events.ts';
import { sendToGame } from '#lib/server/gameSocket.ts';

export const POST: RequestHandler = async ({ request }) => {
    const body: unknown = await request.json();

    const value =
        typeof body === 'object' && body !== null && 'value' in body ? body.value : undefined;

    const event = events.find((e) => e.value === value);
    if (!event) {
        error(400, 'Unknown event');
    }

    try {
        await sendToGame(event.value);
    } catch {
        error(502, 'Could not reach the game on 127.0.0.1:37001');
    }

    return Response.json({ ok: true });
};