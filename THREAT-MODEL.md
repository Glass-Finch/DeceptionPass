# Threat model (V1)

Plain statements. If a row says "no", it means no.

| Adversary | What V1 defends | What V1 does NOT defend |
|---|---|---|
| **Opportunistic ex** who picks up the unlocked-screen phone or opens the laptop | Vault is sealed when locked; nothing readable on disk; secrets hidden until tapped; reload locks it | An already-unlocked tab left open. The app's existence: the page says "Deception Pass" and there is no cover screen yet |
| **Resourced ex** with the device for days, forensic tools | Argon2id makes guessing a real phrase expensive; rows are AES-256-GCM with ids bound; a copied database is ciphertext | A weak phrase. Row counts, row sizes and file-change times. Being forced to unlock: **there is no duress or decoy vault in V1** |
| **Private investigator** working from outside | Nothing leaves the device unless you choose a remote model or export a file | Anything you send to a remote model. A plain `.ward` once it leaves your hands. Your footprint elsewhere (that is the Chaff/Veil side, not this app) |
| **State agency** with legal process | No server holds anything to subpoena; no account exists | Compelled unlock. Seizure of the device plus k shard-holders. A compromised OS, keylogger or malicious browser extension reads everything you type |
| **Data broker / platform** | No telemetry, no analytics, no third-party scripts; CSP blocks them | The host that serves the app (see below) |

## Things that are true and uncomfortable

1. **Whoever serves the JavaScript can change it.** If this is opened from a website, that host (or anyone who compromises it) can ship a version that leaks the phrase. Run it from a local build, or wrap it (Tauri) before trusting it with real evidence.
2. **While unlocked, the data key is in page memory.** Any script running in the page could take it. The CSP allows only this app's own scripts; keep it that way and never add a CDN.
3. **Shards are the vault.** Any k holders together can open it. Pick holders who don't know each other.
4. **Entry times are the device clock.** They prove order relative to each other only by the hash chain, and prove nothing about wall-clock time until an outside anchor exists.
5. **The model reading is a suggestion.** It can be wrong, and with a remote provider the pasted text is in that company's logs.
6. **Browsers can evict storage.** Persistence is requested, not guaranteed. Shards do not help if the sealed rows are gone: keep the database backup or a sealed `.ward` somewhere else.
7. **Clipboard.** Anything copied can be read by other apps until it is overwritten.

## Convenience, not crypto (the `isFrank()` rule)

Passphrase length floor, hidden-until-tapped secrets, the one-tab lock, and any future device recognition are convenience and early warning. The only locks are Argon2id → AES-GCM and the Shamir threshold.
