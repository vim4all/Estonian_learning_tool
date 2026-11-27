import text2wav from "text2wav";
import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import type { VoiceConfig } from "./schema.ts";
import { normalizeToMp3 } from "./audioConvert.ts";

const TARTUNLP_ENDPOINT = "https://api.tartunlp.ai/text-to-speech/v2";
const TARTUNLP_TIMEOUT_MS = 30_000;
const EDGE_TIMEOUT_MS = 30_000;

// A request that never answers must fail, not hang: with nothing else pending, Node would exit
// with code 0, and the deploy would publish a site without its data.
async function withTimeout<T>(promise: Promise<T>, ms: number, what: string): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${what}: no answer in ${ms / 1000} s`)), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

async function synthesizeEspeak(text: string, voice: Extract<VoiceConfig, { engine: "espeak" }>): Promise<Buffer> {
  const wav = await text2wav(text, { voice: voice.voice });
  return Buffer.from(wav);
}

// Microsoft's Edge voices through the Python edge-tts client (pip install edge-tts), which keeps
// up with the endpoint's changes. The npm edge-tts-universal 1.4.0 lacks the v2 Sec-MS-GEC token
// Microsoft started requiring in November 2026, and its requests just hang. EDGE_TTS overrides the
// command (default "edge-tts").
const run = promisify(execFile);

async function synthesizeEdge(text: string, voice: Extract<VoiceConfig, { engine: "edge" }>): Promise<Buffer> {
  const dir = mkdtempSync(join(tmpdir(), "edge-tts-"));
  const out = join(dir, "clip.mp3");
  try {
    await withTimeout(
      run(process.env.EDGE_TTS || "edge-tts", [`--voice=${voice.voice}`, `--text=${text}`, `--write-media=${out}`], {
        timeout: EDGE_TIMEOUT_MS,
      }),
      EDGE_TIMEOUT_MS + 5_000,
      `edge-tts (${voice.voice})`
    );
    const audio = readFileSync(out);
    if (audio.length === 0) throw new Error(`edge-tts (${voice.voice}) returned no audio`);
    return audio;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function synthesizeTartuNlp(text: string, voice: Extract<VoiceConfig, { engine: "tartunlp" }>): Promise<Buffer> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TARTUNLP_TIMEOUT_MS);
  try {
    const res = await fetch(TARTUNLP_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, speaker: voice.speaker, speed: voice.speed ?? 1 }),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`TartuNLP TTS request failed (${res.status}): ${await res.text()}`);
    }
    return Buffer.from(await res.arrayBuffer());
  } finally {
    clearTimeout(timer);
  }
}

// TartuNLP and edge-tts are both free services without a commercial SLA (edge-tts additionally
// rides an unofficial endpoint) — give each one retry before giving up, since transient failures
// under shared load are the expected failure mode, not a sign something's actually broken.
async function withRetry<T>(fn: () => Promise<T>, retries = 1): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (retries <= 0) throw err;
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return withRetry(fn, retries - 1);
  }
}

export async function synthesize(text: string, voice: VoiceConfig): Promise<Buffer> {
  const audio =
    voice.engine === "espeak"
      ? await synthesizeEspeak(text, voice)
      : voice.engine === "edge"
        ? await withRetry(() => synthesizeEdge(text, voice))
        : await withRetry(() => synthesizeTartuNlp(text, voice));
  return normalizeToMp3(audio);
}
