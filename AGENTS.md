- Child progress is stored per local profile in localStorage (src/lib/profiles.ts); no login, because players are 4–8 years old and share devices.
- Mount level games with a level-specific key and validate IDs before rendering, to prevent stale runs and invalid-link crashes.
- Use random UUIDs for local profile IDs so quickly created children never share progress keys.
- Store dismissed game instructions per active local profile so one child's learning does not hide help from another.
- Keep one main landmark around the routed content and a 44px minimum interactive target across the app.

## Others work in this repository too

Other agents (Claude, Hermes) and the owner push to `main` here. Git does not tell you when someone
else has pushed, so before you change anything:

1. Run `git pull --rebase origin main` – even if you worked here a minute ago.
2. Run it again right before you push. A rejected push means someone else pushed first: pull, then push again.
3. Never `git push --force`, and never rewrite `main`.
4. Shipholm builds `main` after every push. Do not publish this app from a local copy with
   `upload_site` / `publish_site` – it would overwrite what others pushed.
5. Say in your answer which commit you started from.
6. Nothing may stay only on your machine. Before you say a task is done, commit and push everything
   to `main`, then show `git status` (clean) and `git log -1 origin/main` (your commit). A change that
   is not on GitHub does not exist: Shipholm builds only from `main`, and the next agent starts from it.
