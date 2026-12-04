<script lang="ts">
	import { onMount } from 'svelte';
	import { TWITCH_CHANNEL } from '$app/env/public';
	import { ChatClient } from '@twurple/chat';
	import Option from './Option/Option.svelte';
	import type { IOption } from '#lib/types/option.ts';
	import { PollController } from '#lib/events/poll.svelte.ts';

	async function sendWinner(winner: IOption) {
		try {
			const res = await fetch('/api/event', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ value: winner.value })
			});
			if (!res.ok) console.error('Game did not accept the event:', res.status);
		} catch (err) {
			console.error('Failed to send event:', err);
		}
	}

	function onWinner(winner: IOption) {
		console.log('Winner:', winner.name, winner.value);
		void sendWinner(winner);
	}

	const poll = new PollController(onWinner);

	onMount(() => {
		const chat = new ChatClient({ channels: [TWITCH_CHANNEL] });

		chat.onMessage((_channel, user, text) => {
			poll.vote(user, text);
		});

		chat.connect();
		poll.start();

		return () => {
			poll.stop();
			chat.quit();
		};
	});
</script>

{#if poll.phase === 'voting'}
	<div class="space-y-4">
		<div class="text-right text-white/80">{poll.countdown.secondsLeft}s</div>
		{#each poll.options as item (item.id)}
			<Option option={item} totalVotes={poll.totalVotes} />
		{/each}
	</div>
{/if}
