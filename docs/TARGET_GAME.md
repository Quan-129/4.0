# SP1037 Gõ bắn pilot — continuation
2026-12-07: The updated source archive from the previous agent is the base. Existing live SP1037 day 1–4 each have 30 voice metadata rows, 30 Storage objects and matching byte lengths. All 120 text hashes match the published stem and four options in ordinal order. This verifies metadata, not actual audio bytes or speaker similarity. Do not regenerate or upload duplicate audio.

The source supports three modes: per-day regular quiz, daily hunt with existing targets, and endless learned-only review. Timeouts never create an answer; typing repair never grants mastery. Normal and hunt choices share the existing attempts; endless is session-only. The base offline content readiness is independent of voice; users can download voice separately via the Tải audio An button.

Local results: 37/37 pure unit tests pass, TS/TSX syntax transpilation passes. Full dependency install blocked by DNS/cache; full typecheck and build, authenticated browser audio playback, actual MP3 SHA-256, voice quality, keyboard/touch, cross-device sync and real offline behavior still require verification.

Production gates: run CI on the exact proposed source; confirm RLS and SELECT-only grants on game_voice_assets; test three game modes on SP1037; verify the 120 MP3s by SHA-256 and listen to representative samples; verify Cloudflare deployment. Do not claim release complete solely from metadata. Do not reset user progress.

2026-12-07: all three game modes accept a choice during audio loading/narration (keyboard 1–4 or touch), without waiting for the recording to finish. A valid choice stops audio and invalidates pending audio work immediately. If no answer is chosen, the original 3-second countdown begins after narration ends. Wrong answers and timeouts retain the same typing and retry rules. Silent mode also accepts early choices; its manual countdown control remains available.
