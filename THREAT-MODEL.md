# Threat model (2.6.0)

Plain statements. If a row says "no", it means no.

| Who | What this defends | What it does NOT defend |
|---|---|---|
| **A partner who picks up the phone** | Locked unless you just used it; locks when the tab is hidden; nothing readable in storage; secrets hidden until tapped. | The page says "Deception Pass" when opened. There is no cover screen: anyone who sees it sees what it is. A tab left unlocked in their hand. Browser history and the address. |
| **A partner who makes you open it** | Cover answers open a second, ordinary vault. The file is the same size and looks the same either way. | Someone who knows this tool has two vaults and does not believe you. A cover vault you left empty or obviously fake. |
| **A partner guessing your answers** | Argon2id makes each guess slow. The cards ask for sensory details of memories from before them. | Answers taken from your shared life. Answers written down where they can find them. |
| **Someone with the device for days and forensic tools** | The container is ciphertext of fixed size. No row counts, no sizes, no magic bytes. | Weak answers. The five card numbers stored beside the vault. Two copies of the file taken at different times show which half changed. A keylogger or a compromised phone reads everything you type. |
| **An investigator working from outside** | Nothing leaves the device unless you pick a remote model or export a file. | What you send to a remote model. A plain `.ward` once it leaves your hands. Everything about you that lives elsewhere. |
| **A state agency with legal process** | No server holds anything to subpoena. No account exists. | Compelled unlock. Seizure of the device plus enough shard holders. |
| **A data broker or platform** | No telemetry, no analytics, no third-party scripts or fonts; the content policy blocks them. | The host that serves the app (below). |

## True and uncomfortable

1. **Whoever serves the JavaScript can change it.** Opened from a website, that host, or anyone who breaks into it, could ship a version that leaks your answers.
2. **While unlocked, the key is in page memory.**
3. **Shards are the vault.** Any k holders together can open it.
4. **Receipt times are the device clock.** The chain proves order, not wall-clock time, until an outside anchor exists.
5. **A model reading is a suggestion**, and with a remote provider the pasted text is in that company's logs.
6. **Browsers can evict storage.** Keep a backup file somewhere else.
7. **The clipboard** can be read by other apps.
8. **There is no disguise.** The app opens by name, with no cover screen. The deniability is the second vault behind cover answers, not a notepad front. A survivor who needs to hide that the tool exists has to hide the browser tab and the backup file themselves; the triage screen says where to look.

## Convenience, not crypto

Answer-length floors, hidden-until-tapped secrets, the one-tab lock and the idle timer are convenience and early warning. The only locks are Argon2id into AES-GCM, and the Shamir threshold.
