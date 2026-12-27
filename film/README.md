# The launch film

31 seconds, cut to 124 beats per minute. Someone hands Nullion 412 unread emails. A swarm goes to work. The music stops. There are still 412 unread emails, then 413.

The film's own source is in [`src/films/main`](src/films/main). To rebuild it:

1. Install the Cinetic plugin and create a project with its `new-film.mjs`.
2. Copy `src/films/main` and `src/films.ts` over the new project's files.
3. Run `npm install @fontsource-variable/funnel-display` and import it in `src/kit/fonts.ts`.
4. Fetch the track and the five sounds listed in [CREDITS.md](CREDITS.md) with the kit's `sfx.mjs`.
5. Run `node scripts/frames.mjs final`.
