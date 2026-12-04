// DISCLAIMER
// THIS WAS COMPLETELY MADE WITH CODEX!!!
import net from 'node:net';

const HOST = '127.0.0.1';
const PORT = 37001;

let socket: net.Socket | null = null;

const PACKET_HEAD = Buffer.from([0xde, 0xad]);
const PACKET_TAIL = Buffer.from([0xbe, 0xef]);

function encodeUtf8(value: string): Buffer {
    const content = Buffer.from(value, 'utf8');
    if (content.length > 0x7fff) {
        throw new Error('Witcher debugger strings cannot exceed 32767 bytes');
    }

    // Witcher 3 stores typed values as: 2-byte type tag, then the value.
    return Buffer.concat([
        Buffer.from([0xac, 0x08]), // UTF-8 string
        taggedInt16(content.length),
        content
    ]);
}

function taggedInt16(value: number): Buffer {
    const result = Buffer.allocUnsafe(4);
    result.writeUInt16BE(0x8116, 0); // signed 16-bit integer tag
    result.writeInt16BE(value, 2);
    return result;
}

function int32(value: number): Buffer {
    const result = Buffer.allocUnsafe(6);
    result.writeUInt16BE(0x8132, 0); // signed 32-bit integer tag
    result.writeInt32BE(value > 0x7fffffff ? value - 0x100000000 : value, 2);
    return result;
}

/** Encode a Remote.ExecuteCommand packet for Witcher 3's script debugger. */
function encodeExecuteCommand(command: string): Buffer {
    const payload = Buffer.concat([
        encodeUtf8('Remote'),
        int32(0x12345678),
        int32(0x81160008),
        encodeUtf8(command)
    ]);
    const packetSize = PACKET_HEAD.length + 2 + payload.length + PACKET_TAIL.length;
    if (packetSize > 0xffff) {
        throw new Error('Witcher debugger packets cannot exceed 65535 bytes');
    }

    const size = Buffer.allocUnsafe(2);
    size.writeUInt16BE(packetSize);
    return Buffer.concat([PACKET_HEAD, size, payload, PACKET_TAIL]);
}

export function connect(): Promise<net.Socket> {
    return new Promise((resolve, reject) => {
        const s = net.createConnection({ host: HOST, port: PORT });

        s.once('connect', () => {
            socket = s;
            console.log(`TCP: connected to game on ${HOST}:${PORT}`);
            void writePacket(s, 'TestConnection()').catch((err: unknown) => {
                console.error('TCP initial packet error:', err instanceof Error ? err.message : err);
            });
            resolve(s);
        });

        // also handles errors after connecting; a missing handler would crash the server
        s.on('error', (err) => {
            console.error('TCP error:', err.message);
            if (socket === s) socket = null;
            reject(err);
        });

        s.on('close', () => {
            if (socket === s) socket = null;
        });
    });
}

export async function sendToGame(message: string) {
    const s = socket && !socket.destroyed ? socket : await connect();

    await writePacket(s, message);
}

async function writePacket(s: net.Socket, command: string) {
    const packet = encodeExecuteCommand(command);
    console.log(`TCP: sending ${command} (${packet.length} bytes): ${packet.toString('hex')}`);
    await new Promise<void>((resolve, reject) => {
        s.write(packet, (err) => (err ? reject(err) : resolve()));
    });
}
