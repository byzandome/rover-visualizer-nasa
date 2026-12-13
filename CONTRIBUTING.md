# Contributing

Thanks for helping. Code, comments, interface text, commit messages and documentation are written in
English.

## Set up

Requires [mise](https://mise.jdx.dev). Do not install anything globally: libraries go in
`package.json`, runtimes and command line tools in `mise.toml`.

```bash
mise install
mise x -- npm install
cp .env.example .env.local   # add your own key from https://api.nasa.gov
mise x -- npm start
```

Never commit `.env.local` or a key.

## Making a change

1. Branch from the default branch.
2. Write a failing test first, then make it pass. Parsers are tested against the real responses in
   `src/testing/fixtures`, not against the network.
3. Follow the conventions and the design system in [AGENTS.md](AGENTS.md).
4. Run all three before opening a pull request:

```bash
mise x -- npm run lint
mise x -- npm test
mise x -- npm run build
```

For anything visual, add screenshots at phone and desktop width, and check it with the keyboard.

## Commits

[Conventional Commits](https://www.conventionalcommits.org), checked by commitlint:

```
feat(earth): show the moon phase
fix(mars): keep the camera filter after reloading
```

Git hooks lint staged files, check the message and run tests and build before a push.

## Reporting problems

Open an issue with what you expected, what happened and how to reproduce it. Security problems go
through [SECURITY.md](SECURITY.md) instead.

By contributing you agree that your work is released under the [MIT License](LICENSE).
