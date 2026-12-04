export class Countdown {
    secondsLeft = $state(0);
    #interval: ReturnType<typeof setInterval> | undefined;

    start(ms: number, onDone: () => void) {
        this.stop();

        const endsAt = Date.now() + ms;
        this.secondsLeft = Math.ceil(ms / 1000);

        this.#interval = setInterval(() => {
            const left = endsAt - Date.now();
            if (left <= 0) {
                this.stop();
                onDone();
                return;
            }
            this.secondsLeft = Math.ceil(left / 1000);
        }, 250);
    }

    stop() {
        clearInterval(this.#interval);
        this.#interval = undefined;
    }
}