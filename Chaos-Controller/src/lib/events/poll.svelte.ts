import type { IOption } from '#lib/types/option.ts';
import { pickPollOptions, pickWinner } from '#lib/events/pickRandomEvents.ts';
import { events } from '#lib/events/events.ts';
import { Countdown } from '#lib/events/countdown.svelte.ts';
import { SvelteSet } from 'svelte/reactivity';

const VOTING_MS = 90_000;
const BREAK_MS = 60_000;

export class PollController {
    options: IOption[] = $state([]);
    phase: 'voting' | 'break' = $state('voting');
    totalVotes = $derived(this.options.reduce((sum, item) => sum + item.votes, 0));

    countdown = new Countdown();

    #voters = new SvelteSet<string>();
    #onWinner: (winner: IOption) => void;

    constructor(onWinner: (winner: IOption) => void) {
        this.#onWinner = onWinner;
    }

    start() {
        this.#voters.clear();
        this.options = pickPollOptions(events);
        this.phase = 'voting';
        this.countdown.start(VOTING_MS, () => this.#endVoting());
    }

    stop() {
        this.countdown.stop();
    }

    vote(user: string, text: string) {
        if (this.phase !== 'voting') return;

        const clean = text.replace(/\u{E0000}/gu, '').trim();
        const option = this.options.find((o) => String(o.id) === clean);

        if (!option || this.#voters.has(user)) return;

        this.#voters.add(user);
        option.votes++;
    }

    #endVoting() {
        const winner = pickWinner(this.options);
        if (winner) this.#onWinner(winner);

        this.phase = 'break';
        this.countdown.start(BREAK_MS, () => this.start());
    }
}