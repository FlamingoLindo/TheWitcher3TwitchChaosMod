import type { IOption } from '#lib/types/option.ts';

export function pickRandomEvents(events: IOption[], count = 4): IOption[] {
    const pool = [...events];

    // Fisher-Yates shuffle
    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    return pool.slice(0, count);
}

export function pickPollOptions(events: IOption[], count = 4): IOption[] {
    return pickRandomEvents(events, count).map((event, i) => ({
        ...event,
        id: i + 1,
        votes: 0
    }));
}

export function pickWinner(options: IOption[]): IOption | undefined {
    if (options.length === 0) return undefined;

    const max = Math.max(...options.map((o) => o.votes));
    const top = options.filter((o) => o.votes === max);

    return top[Math.floor(Math.random() * top.length)];
}