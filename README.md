# MusicKioku Extensions

Independent extension development for [MusicKioku](https://github.com/Akai-Sin/MusicKioku). The desktop extension contract uses `manifest.json`, `main.js`, and the `myspoti` runtime. No host repository changes are required.

## Experimental foundation

Personal FLAC Catalog is a configurable adapter for music that you are authorized to stream. It is not a public music service, includes no music, and has no default network endpoint. This is an independently chosen foundation, not a confirmed implementation of the Research proposal.

In MusicKioku PC, open Settings → Extensions → Extension Store, add this repository URL and install Personal FLAC Catalog. Configure the HTTPS URL of your own catalog. Host-side FLAC validation still applies.

Catalog format (illustrative only; the example domain is not operational):

```json
{"tracks":[{"title":"Example","artist":"Artist","isrc":"JPABC2600001","durationMs":200000,"codec":"flac","url":"https://music.example.invalid/song.flac"}]}
```

Use the same HTTPS origin for catalog and audio, without redirects to other origins. The adapter rejects ambiguous matches, conflicting ISRCs and non-FLAC descriptors. FLAC labeling is not proof of actual encoding; the player validates audio independently. Do not place credentials or private catalog data in this public repository.

## Development

Run `node --test` (Node.js 22). CI validates the registry and exercises the extension in a mock host. Desktop playback and Android compatibility require real integration tests.

The exact Research proposal was not available during initialization. External music provider selection is deferred until it is recovered.
