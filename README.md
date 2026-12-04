# The Witcher 3 Twitch Chaos Mod

The Witcher 3 Twitch Chaos Mod lets a Twitch chat vote on chaos effects while the game is running. A web-based controller presents a rotating poll, collects votes from Twitch chat, and sends the winning Witcher Script command to the game.

## Demo

[Watch the demo video](https://potat.irish/pfXtMn)

## Project structure

- `Chaos-Controller/` — SvelteKit controller application.
- `modchaosmod/` — packaged Witcher 3 mod content.

## How it works

1. The controller randomly selects four effects from the available event list.
2. Twitch viewers vote by sending the number of their chosen option in chat.
3. Each viewer can vote once during a poll.
4. After 90 seconds, the option with the most votes wins. Ties are resolved randomly.
5. The controller sends the winning script command to the game over the Witcher 3 script debugger connection at `127.0.0.1:37001`.
6. A 60-second break follows before the next poll starts.

## Running the controller

Requirements:

- Node.js and npm
- The packaged mod installed and the game configured to accept the controller's script debugger commands
- A Twitch channel for the poll

From the repository root:

```sh
cd Chaos-Controller
npm install
```

Set the public Twitch channel in `Chaos-Controller/.env`:

```dotenv
TWITCH_CHANNEL=your_channel_name
```

Start the development server:

```sh
npm run dev
```

For a production build:

```sh
npm run build
npm run preview
```

## Available effects

The controller currently includes effects such as playing the crab scene, freezing or closing the game, summoning a random enemy, skipping time, changing Geralt's health or money, and other chaos actions. The event list and corresponding script commands are defined in `Chaos-Controller/src/lib/events/events.ts`.
