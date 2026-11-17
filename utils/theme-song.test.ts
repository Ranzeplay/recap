import assert from "node:assert/strict";
import test from "node:test";
import { parseThemeSong, themeSongAudioUrl } from "../models/themeSong.ts";
import { resolveThemeSong } from "./resolve-theme-song.ts";

const fetchedSong = {
  songs: [
    {
      id: 123,
      name: "Fetched title",
      artists: [{ name: "First" }, { name: "Second" }],
      album: { picUrl: "http://example.com/cover.jpg" },
    },
  ],
};

test("ID alone resolves title, all artists, and HTTPS artwork", async () => {
  const fetchMetadata: typeof fetch = async (url, options) => {
    const endpoint = new URL(String(url));
    assert.equal(endpoint.searchParams.get("id"), "123");
    assert.deepEqual(JSON.parse(endpoint.searchParams.get("ids") ?? ""), [
      "123",
    ]);
    assert.equal(options?.cache, "force-cache");
    assert.ok(options?.signal);
    return Response.json(fetchedSong);
  };
  assert.deepEqual(
    await resolveThemeSong({ neteaseId: "123" }, fetchMetadata),
    {
      title: "Fetched title",
      artist: "First / Second",
      coverUrl: "https://example.com/cover.jpg",
      neteaseId: "123",
      audioUrl: undefined,
    },
  );
});

test("manual overrides win while missing metadata is fetched", async () => {
  const song = await resolveThemeSong(
    { neteaseId: "123", title: "Editorial title", audioUrl: "/song.mp3" },
    async () => Response.json(fetchedSong),
  );
  assert.equal(song?.title, "Editorial title");
  assert.equal(song?.artist, "First / Second");
  assert.equal(song?.audioUrl, "/song.mp3");
});

test("complete and direct-only configurations need no network", async () => {
  const noFetch: typeof fetch = async () => {
    throw new Error("Unexpected network call");
  };
  assert.ok(
    await resolveThemeSong(
      { title: "Song", artist: "Artist", audioUrl: "/song.mp3" },
      noFetch,
    ),
  );
  assert.ok(
    await resolveThemeSong(
      {
        title: "Song",
        artist: "Artist",
        neteaseId: "123",
        coverUrl: "/cover.jpg",
      },
      noFetch,
    ),
  );
  assert.equal(await resolveThemeSong(null, noFetch), null);
  assert.equal(await resolveThemeSong({ neteaseId: "invalid" }, noFetch), null);
});

test("lookup failures retain manual metadata or hide an unresolved player", async (context) => {
  const warnings = context.mock.method(console, "warn", () => {});
  const failures: (typeof fetch)[] = [
    async () => {
      throw new Error("Timeout");
    },
    async () => new Response(null, { status: 503 }),
    async () => Response.json({ songs: [] }),
    async () =>
      Response.json({ songs: [{ ...fetchedSong.songs[0], id: 456 }] }),
    async () => new Response("not JSON"),
    async () => Response.json({ songs: [{ id: 123, name: "No artist" }] }),
  ];
  for (const fetchMetadata of failures) {
    assert.equal(
      await resolveThemeSong({ neteaseId: "123" }, fetchMetadata),
      null,
    );
    const song = await resolveThemeSong(
      { neteaseId: "123", title: "Manual title", artist: "Manual artist" },
      fetchMetadata,
    );
    assert.equal(song?.title, "Manual title");
    assert.equal(song?.artist, "Manual artist");
  }
  assert.ok(warnings.mock.callCount() >= failures.length);
});

test("unconfigured and incomplete theme songs stay hidden", () => {
  for (const value of [
    undefined,
    null,
    {},
    { title: "Song" },
    { title: " ", artist: "Artist", neteaseId: "123" },
    { title: "Song", artist: "Artist" },
  ]) {
    assert.equal(parseThemeSong(value), null);
  }
});

test("NetEase metadata produces an external playback URL", () => {
  const song = parseThemeSong({
    title: " Song ",
    artist: " Artist ",
    neteaseId: "123",
  });
  assert.ok(song);
  assert.equal(song.title, "Song");
  assert.equal(
    themeSongAudioUrl(song),
    "https://music.163.com/song/media/outer/url?id=123.mp3",
  );
});

test("direct audio overrides NetEase and supports local assets", () => {
  for (const audioUrl of [
    "/assets/2025/theme.mp3",
    "https://example.com/theme.mp3",
  ]) {
    const song = parseThemeSong({
      title: "Song",
      artist: "Artist",
      neteaseId: "123",
      audioUrl,
    });
    assert.ok(song);
    assert.equal(themeSongAudioUrl(song), audioUrl);
  }
});

test("invalid sources are rejected and invalid artwork is omitted", () => {
  for (const audioUrl of [
    "javascript:alert(1)",
    "//example.com/song.mp3",
    "http://example.com/song.mp3",
    "",
  ]) {
    assert.equal(
      parseThemeSong({
        title: "Song",
        artist: "Artist",
        audioUrl,
        neteaseId: "bad&id=123",
      }),
      null,
    );
  }
  const song = parseThemeSong({
    title: "Song",
    artist: "Artist",
    neteaseId: "123",
    coverUrl: "javascript:alert(1)",
  });
  assert.equal(song?.coverUrl, undefined);
});
