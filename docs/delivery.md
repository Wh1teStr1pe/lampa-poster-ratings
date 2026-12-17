# Publishing Lampa Poster Ratings

Use [Delivery](https://github.com/Wh1teStr1pe/lampa-poster-ratings/actions/workflows/delivery.yml) on `main`. A push publishes Preview after verification. A pull request only runs checks. To publish Stable, choose **Run workflow**, select **main**, enable **Publish the next stable version from main** and confirm. You can also start the release from a local checkout with GitHub CLI.

```sh
gh workflow run delivery.yml --ref main -f release=true
```

Check the proposed version in the preceding main run. The manual run verifies the selected commit again. It refuses to release a stale revision. A dispatch without the release flag can restore the Pages site without publishing another version.

## Versions and notes

[git-cliff](https://git-cliff.org/docs/configuration/bump/) reads the full history and matching release tags on this branch. The first release is `v1.0.0`. After that, the largest relevant change since the preceding tag determines the increment. Follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) and [SemVer](https://semver.org/).

| Change | Example | Next version from v1.2.3 |
| --- | --- | --- |
| Incompatible change | `feat!: change the settings format` or a `BREAKING CHANGE:` footer | v2.0.0 |
| New feature | `feat(feed): show ratings` | v1.3.0 |
| Fix, performance improvement or revert | `fix(cache): preserve the latest score` | v1.2.4 |
| Docs, tests, tooling or chores alone | `docs: explain installation` | No release |

The [configuration](../cliff.toml) excludes internal scopes for CI, checks, hooks and architecture. Use a product commit for a user-facing dependency fix. The tag is the release version. Each [GitHub Release](https://github.com/Wh1teStr1pe/lampa-poster-ratings/releases) carries the plugin, SHA-256 file, runtime CycloneDX inventory and generated `CHANGELOG.md`. The release text covers that version. The cumulative [changelog](https://wh1testr1pe.github.io/lampa-poster-ratings/CHANGELOG.md) is a release asset served on Pages. Generating it outside the source tree avoids automated commits to main.

Preview the next version locally in a fresh output directory.

```sh
out=$(mktemp -d)
bun scripts/release/prepare.ts . "$out/candidate"
ls "$out/candidate"
```

## Delivery and permissions

| Job | Responsibility |
| --- | --- |
| Repository and commit checks | Run the [prek checks](architecture/guides/tooling.md), reject uncommitted formatting fixes and apply message, threshold and ADR rules to the event range. A checkout can already contain the new commits under origin. |
| Workflow security, secrets and dependencies | Check Actions and shell steps with actionlint, ShellCheck and zizmor. Scan history with Gitleaks and fail on high and critical dependency advisories. |
| Reproduce, test and package | Build with a frozen lockfile, compare the output to the committed file and run the complete suite in Bun and Chromium. Generate a checksum and runtime SBOM from the lockfile. |
| Publish immutable release | On an approved manual run, verify the digest, attest the exact file and publish the release with its tag at the tested SHA. No checkout or package installation in this job. |
| Assemble stable and preview channels | Use the tested candidate for Preview. Fetch Stable from the published release and compare the file with the tagged tree. Reject missing or inconsistent checksums. |
| Deploy GitHub Pages | Deploy only the assembled public files through the main-only github-pages environment. |
| Check live downloads | Fetch each published URL over HTTPS and compare its digest with the expected bytes. |

The workflow uses standard Ubuntu runners and a read-only token by default. Only release and deploy jobs request write access. Third-party actions are pinned by commit. Dependabot proposes weekly updates for Actions and Bun. The [GitHub hardening guide](https://docs.github.com/en/actions/reference/security/secure-use), [OpenSSF guide](https://best.openssf.org/Concise-Guide-for-Developing-More-Secure-Software.html) and [WordPress workflow checks](https://developer.wordpress.org/coding-standards/wordpress-coding-standards/github-actions/) inform these choices. See also [GitHub Pages deployment](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Security boundaries

- The [secure use reference](https://docs.github.com/en/actions/reference/security/secure-use) recommends full commit pins and minimum token permissions. Pull requests use the pull_request event with read access. Privileged jobs never run package installation or project code. They consume artifacts from the same workflow run.
- The [workflow](../.github/workflows/delivery.yml) checks the selected SHA against main before release and site assembly. Only the main branch can deploy through the Pages environment. Keep GitHub release immutability enabled.
- [Dependabot](https://docs.github.com/en/code-security/reference/supply-chain-security/supported-ecosystems-and-repositories) checks Actions and the text Bun lockfile. Review its pull requests normally. The dependency audit checks known advisories, while the lockfile test rejects unexpected sources and missing integrity hashes.
- [Syft](https://github.com/anchore/syft) inventories runtime dependencies from the lockfile. The workflow checks that the inventory contains every direct production dependency. The inventory describes dependency resolution and does not measure which code survived bundling.

## Verify and recover

Download the latest stable file to an empty directory and verify both integrity and [build provenance](https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations).

```sh
repo=Wh1teStr1pe/lampa-poster-ratings
dir=$(mktemp -d)
gh release download --repo "$repo" --dir "$dir" -p poster-ratings.js -p poster-ratings.js.sha256
(cd "$dir" && shasum -a 256 -c poster-ratings.js.sha256)
gh attestation verify "$dir/poster-ratings.js" --repo "$repo"
```

- A failed check blocks publishing. Fix the commit or rerun a transient failure.
- If the release exists and Pages failed, rerun the failed jobs or dispatch without the release flag. Inspect drafts before retrying interrupted uploads.
- [Immutable releases](https://docs.github.com/en/code-security/supply-chain-security/understanding-your-software-supply-chain/immutable-releases) protect published files and tags. For a regression, revert the change with a release-worthy commit, run checks and publish a new patch. Never move a published tag.
- Test both URLs on the target device. Verify actual ratings, one request per title and a warm reload. Browser fixtures cannot establish reachability from the TV.
