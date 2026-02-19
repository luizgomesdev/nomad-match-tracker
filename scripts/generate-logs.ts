/**
 * Generates fake FPS match log files for load testing.
 *
 * Usage:
 *   npx ts-node scripts/generate-logs.ts --matches 50
 *   npx ts-node scripts/generate-logs.ts --matches 100 --output logs/big-test.txt
 */

import { writeFileSync, mkdirSync } from 'fs';
import { dirname, resolve } from 'path';

// --- Config ---

const PLAYERS = [
    'Roman', 'Nick', 'Marcus', 'Jhon', 'Alex', 'Viktor', 'Dante',
    'Shadow', 'Razor', 'Phoenix', 'Cobra', 'Venom', 'Ghost', 'Hawk',
    'Storm', 'Blaze', 'Frost', 'Reaper', 'Wolf', 'Titan',
];

const WEAPONS = [
    'M16', 'AK47', 'AWP', 'MP5', 'Shotgun', 'Desert_Eagle', 'UMP45',
    'P90', 'Galil', 'FAMAS',
];

const WORLD_CAUSES = ['DROWN', 'FALL', 'EXPLOSION', 'LAVA', 'CRUSH'];

const DEFAULT_MATCHES = 10;
const DEFAULT_OUTPUT = 'test/fixtures/generated-log.txt';

// --- Helpers ---

function randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(array: T[]): T {
    return array[randomInt(0, array.length - 1)];
}

function pickN<T>(array: T[], n: number): T[] {
    const shuffled = [...array].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, n);
}

function formatTimestamp(date: Date): string {
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();
    const hh = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    const ss = String(date.getSeconds()).padStart(2, '0');
    return `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss}`;
}

// --- Generator ---

function generateMatch(matchId: number, startDate: Date): string {
    const lines: string[] = [];
    const playerCount = randomInt(3, 8);
    const players = pickN(PLAYERS, playerCount);
    const killCount = randomInt(10, 60);
    const matchDurationSeconds = randomInt(5 * 60, 30 * 60);

    lines.push(`${formatTimestamp(startDate)} - New match ${matchId} has started`);

    let currentTime = new Date(startDate);

    for (let i = 0; i < killCount; i++) {
        const elapsed = randomInt(5, Math.floor(matchDurationSeconds / killCount));
        currentTime = new Date(currentTime.getTime() + elapsed * 1000);

        const isWorldKill = Math.random() < 0.1;

        if (isWorldKill) {
            const victim = pick(players);
            const cause = pick(WORLD_CAUSES);
            lines.push(`${formatTimestamp(currentTime)} - <WORLD> killed ${victim} by ${cause}`);
        } else {
            const killer = pick(players);
            let victim = pick(players);
            while (victim === killer) {
                victim = pick(players);
            }
            const weapon = pick(WEAPONS);
            lines.push(`${formatTimestamp(currentTime)} - ${killer} killed ${victim} using ${weapon}`);
        }
    }

    const endTime = new Date(startDate.getTime() + matchDurationSeconds * 1000);
    lines.push(`${formatTimestamp(endTime)} - Match ${matchId} has ended`);

    return lines.join('\n');
}

function generateLogFile(matchCount: number): string {
    const matches: string[] = [];
    let currentDate = new Date(2024, 0, 15, 10, 0, 0);
    let matchId = 20000001;

    for (let i = 0; i < matchCount; i++) {
        matches.push(generateMatch(matchId, currentDate));

        const gap = randomInt(5, 45) * 60 * 1000;
        currentDate = new Date(currentDate.getTime() + gap);
        matchId++;
    }

    return matches.join('\n\n') + '\n';
}

// --- CLI ---

function parseArgs(): { matches: number; output: string } {
    const args = process.argv.slice(2);
    let matches = DEFAULT_MATCHES;
    let output = DEFAULT_OUTPUT;

    for (let i = 0; i < args.length; i++) {
        if (args[i] === '--matches' && args[i + 1]) {
            matches = parseInt(args[i + 1], 10);
            i++;
        }
        if (args[i] === '--output' && args[i + 1]) {
            output = args[i + 1];
            i++;
        }
    }

    return { matches, output };
}

const { matches, output } = parseArgs();
const outputPath = resolve(output);

console.log(`Generating ${matches} matches...`);

const content = generateLogFile(matches);

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, content);

const lines = content.split('\n').length;
const sizeKb = (Buffer.byteLength(content) / 1024).toFixed(1);

console.log(`Done! ${lines} lines, ${sizeKb} KB`);
console.log(`Output: ${outputPath}`);
