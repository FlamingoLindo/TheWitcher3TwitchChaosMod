import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
    TWITCH_CHANNEL: {
        public: true
    }
});