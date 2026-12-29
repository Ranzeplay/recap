import assert from "node:assert/strict";
import test from "node:test";
import { parseThemeSong, themeSongAudioUrl } from "../models/themeSong.ts";
import { resolveThemeSong } from "./resolve-theme-song.ts";

const track = {
  id: 123,
  name: "Fetched title",
  artists: [{ name: "First" }, { name: "Second" }],
  album: { picUrl: "http://example.com/cover.jpg" },
};
const manual = { title: "Song", artist: "Artist" };
const optionalFields = {
  neteaseId: undefined,
  audioUrl: undefined,
  coverUrl: undefined,
};
const resolved = {
  title: "Fetched title",
  artist: "First / Second",
  coverUrl: "https://example.com/cover.jpg",
  neteaseId: "123",
  audioUrl: undefined,
};

test("song lookup requests the configured ID and normalizes artwork", async () => {
  const requests: string[] = [];
  const fetchMetadata: typeof fetch = async (url, options) => {
    requests.push(String(url));
    assert.equal(options?.cache, "force-cache");
    assert.ok(options?.signal instanceof AbortSignal);
    return Response.json({ songs: [track] });
  };
  assert.deepEqual(
    await resolveThemeSong({ neteaseId: "123" }, fetchMetadata),
    resolved,
  );
  assert.deepEqual(requests, [
    "https://music.163.com/api/song/detail/?id=123&ids=%5B%22123%22%5D",
  ]);
});

test("song lookup fills missing fields while retaining manual overrides", async () => {
  assert.deepEqual(
    await resolveThemeSong(
      { neteaseId: "123", title: "Editorial title", audioUrl: "/song.mp3" },
      async () => Response.json({ songs: [track] }),
    ),
    { ...resolved, title: "Editorial title", audioUrl: "/song.mp3" },
  );
});

for (const [name, config, expected] of [
  [
    "direct audio",
    { ...manual, audioUrl: "/song.mp3" },
    { ...optionalFields, ...manual, audioUrl: "/song.mp3" },
  ],
  [
    "complete metadata",
    { ...manual, neteaseId: "123", coverUrl: "/cover.jpg" },
    { ...optionalFields, ...manual, neteaseId: "123", coverUrl: "/cover.jpg" },
  ],
  ["unconfigured", null, null],
  ["invalid ID", { neteaseId: "invalid" }, null],
] as const) {
  test(`song configuration with ${name} needs no network`, async (t) => {
    const fetchMetadata = t.mock.fn<typeof fetch>(async () => Response.error());
    assert.deepEqual(await resolveThemeSong(config, fetchMetadata), expected);
    assert.equal(fetchMetadata.mock.callCount(), 0);
  });
}

for (const [name, fetchMetadata] of [
  [
    "network error",
    async () => {
      throw new Error("Timeout");
    },
  ],
  ["HTTP error", async () => new Response(null, { status: 503 })],
  ["empty songs", async () => Response.json({ songs: [] })],
  ["wrong ID", async () => Response.json({ songs: [{ ...track, id: 456 }] })],
  ["invalid JSON", async () => new Response("not JSON")],
  [
    "missing artist",
    async () => Response.json({ songs: [{ id: 123, name: "No artist" }] }),
  ],
] as const) {
  test(`song lookup handles ${name} with a manual fallback`, async (t) => {
    t.mock.method(console, "warn", () => {});
    assert.equal(
      await resolveThemeSong({ neteaseId: "123" }, fetchMetadata),
      null,
    );
    assert.deepEqual(
      await resolveThemeSong(
        { neteaseId: "123", title: "Manual title", artist: "Manual artist" },
        fetchMetadata,
      ),
      {
        title: "Manual title",
        artist: "Manual artist",
        neteaseId: "123",
        audioUrl: undefined,
        coverUrl: undefined,
      },
    );
  });
}

for (const [name, value] of [
  ["undefined", undefined],
  ["null", null],
  ["empty", {}],
  ["title only", { title: "Song" }],
  ["blank title", { title: " ", artist: "Artist", neteaseId: "123" }],
  ["no source", { title: "Song", artist: "Artist" }],
] as const) {
  test(`song parsing hides ${name} configuration`, () => {
    assert.equal(parseThemeSong(value), null);
  });
}

for (const [name, source, expected] of [
  ["NetEase", {}, "https://music.163.com/song/media/outer/url?id=123.mp3"],
  [
    "local audio",
    { audioUrl: "/assets/2025/theme.mp3" },
    "/assets/2025/theme.mp3",
  ],
  [
    "HTTPS audio",
    { audioUrl: "https://example.com/theme.mp3" },
    "https://example.com/theme.mp3",
  ],
] as const) {
  test(`song playback uses ${name} and trims metadata`, () => {
    const song = parseThemeSong({
      title: " Song ",
      artist: " Artist ",
      neteaseId: "123",
      ...source,
    });
    assert.ok(song);
    assert.deepEqual(
      [song.title, song.artist, themeSongAudioUrl(song)],
      ["Song", "Artist", expected],
    );
  });
}

for (const audioUrl of [
  "javascript:alert(1)",
  "//example.com/song.mp3",
  "http://example.com/song.mp3",
  "",
]) {
  test(`song parsing rejects unsafe source ${JSON.stringify(audioUrl)}`, () => {
    assert.equal(
      parseThemeSong({
        title: "Song",
        artist: "Artist",
        audioUrl,
        neteaseId: "bad&id=123",
      }),
      null,
    );
  });
}

test("song parsing drops unsafe artwork without dropping valid metadata", () => {
  assert.deepEqual(
    parseThemeSong({
      title: "Song",
      artist: "Artist",
      neteaseId: "123",
      coverUrl: "javascript:alert(1)",
    }),
    { ...optionalFields, ...manual, neteaseId: "123" },
  );
});
