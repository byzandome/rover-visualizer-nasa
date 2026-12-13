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

1. Branch from `main`.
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

## Pull requests

Pull requests are squash merged, and the title becomes the commit on `main`, so it follows
Conventional Commits too. The branch is deleted after merging. CI checks the title, formatting,
lint, tests and build.

## Releases

If a change matters to users, describe it with a changeset and commit the file with your change:

```bash
mise x -- npm run changeset
```

After merging into `main`, the release workflow opens a `chore(release): version packages` pull
request that bumps the version and updates [CHANGELOG.md](CHANGELOG.md). Merging it tags the version
and publishes the GitHub release.

## Reporting problems

Open an issue with what you expected, what happened and how to reproduce it. Security problems go
through [SECURITY.md](SECURITY.md) instead.

By contributing you agree that your work is released under the [MIT License](LICENSE).
