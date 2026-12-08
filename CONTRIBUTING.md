# Contributing

Thanks for helping make the race engineer better. The most valuable contributions come from the track: a debrief that got something wrong, advice that didn't work, a logger format it can't read.

## Reporting a problem

Open an [issue](https://github.com/vetkuro/race-engineer/issues) with:

- what you asked and in which app (Claude, ChatGPT, Gemini, Codex, ...);
- what the data was (Vetkuro session, a RaceChrono/AiM/VBOX export, lap times) and which devices recorded it;
- what the answer said and what was wrong with it.

Leave out anything private: no personal data, no session links you don't want public.

## Changing the skills

1. Read [AGENTS.md](AGENTS.md): the rules for writing the skills and the release process.
2. Keep each change focused: one correction or one new capability per pull request.
3. For technique and engineering content, say where it comes from (data, a source, experience) in the pull request.
4. Run `node scripts/check.mjs` and `npx prettier@3.10.2 --write .` (and `claude plugin validate plugin --profile directory` if you have Claude Code).
5. Don't bump the version in a pull request; maintainers do it when releasing.

By contributing you agree that your contribution is licensed under the [Apache License 2.0](LICENSE).
