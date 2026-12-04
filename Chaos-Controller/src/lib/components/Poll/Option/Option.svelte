<script lang="ts">
	import type { IOption } from '#lib/types/option.ts';

	interface Props {
		option: IOption;
		totalVotes: number;
	}

	let { option, totalVotes }: Props = $props();

	let percentage = $derived(
		totalVotes > 0 ? Math.min(100, Math.round((option.votes / totalVotes) * 100)) : 0
	);
</script>

<div class="w-full max-w-md space-y-2 text-white">
	<div class="flex items-center justify-between text-lg font-semibold">
		<span>{option.id}. {option.name}</span>
		<span class="text-white/80">{option.votes} ({percentage}%)</span>
	</div>

	<div class="h-7 w-full overflow-hidden rounded border-2 border-white/40 bg-white/10">
		<div
			class="h-full bg-blue-500 bg-[linear-gradient(45deg,rgba(255,255,255,0.25)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.25)_50%,rgba(255,255,255,0.25)_75%,transparent_75%,transparent)]
            bg-size-[1.5rem_1.5rem] transition-all duration-300 ease-out"
			style="width: {percentage}%"
		></div>
	</div>
</div>
