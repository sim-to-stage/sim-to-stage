# Sim-to-Stage website maintenance

This is the independent website repository. Start with `AGENTS.md`, this file, `CHANGELOG.md`, `config/release.json`, `content/publications.json` and the latest release record. Never use StageR product branches or CI runners for website work.

## Approved baseline and commands

Website v1.0.0 was approved by Founder on 2026-12-11, including the current images, copy, stacked headings and email controls. That authorization covers this release only. Future publication requires explicit approval of the actual new content and release.

Python 3.9+ standard library only. No package installation, framework, model call, paid API or server function is required.

```text
python tools/website.py check
python tools/website.py sync-research
python tools/website.py build --mode preview --out dist
python tools/website.py serve --directory dist --port 8794
python tools/website.py build --mode production --out build-production
```

`check` verifies approved hashes, article-body consistency, citation metadata and internal references. `sync-research` is read-only by default; `sync-research --write` synchronizes approved body fragments into the existing reader frame. Builds fail on unexpected output files instead of deleting them.

## Content and layout separation

- Root HTML/CSS/JS hold navigation, fonts, theme, scroll effects and visual frames.
- `content/publications.json` holds version, author, status, DOI/arXiv/Zenodo and current/history links.
- `content/publications/<paper-id>/<version>/` holds immutable paper files and the English/Chinese `*-body.html` fragments. Body fragments exclude navigation, hero and sidebar frames.
- Current public aliases: `/paper`, `/paper.pdf`; `/zh-CN/paper` is a reference translation.
- History: `/position-paper-v0.1` and `/research/archive/sim-to-stage/v0.1/paper.pdf` (also `.md`). Never overwrite prior version directories.
- Only `config/public-files.json` entries, explicit published document archives, and public version/metadata stamps enter the output. Internal maintenance files, private drafts, evidence and full art masters do not.
- Manifest hashes are publication approvals, not a cache. A changed file does not authorize refreshing its hash. Review the concrete change with Founder, then update only the authorized hashes and release record.

## Paper additions and revisions

1. Confirm the exact public paper/version, author list, date, identifiers and permission with Founder. A local manuscript or submission is not permission to publish. Private manuscripts and algorithms stay outside this public repository.
2. Add a new immutable version directory. Retain old PDFs, Markdown and body fragments. Verify deposited-file checksums against the formal record.
3. Update only verified public metadata in the registry. Keep unknown DOI/arXiv IDs null. Synchronize the English reader's citation meta, visible publication header, `CITATION.cff`, citation section and translation notice. Do not invent a publication date or validation result.
4. Put authorized text in body fragments. Use the read-only `sync-research` check, then `--write` for authorized synchronization. Keep the frame/CSS unchanged. For a different paper, reuse the accepted Research and reader frames and register the new paths in both languages; do not rebuild the site architecture.
5. Select current PDF/Markdown aliases deliberately, leaving old archive paths accessible. Update only the approved Research summaries, links and sitemap. Foata/preservation are currently research overviews, without published PDFs or DOIs.
6. After Founder reviews the rendered content, update affected manifest hashes, release version and CHANGELOG. Run checks/build, real desktop/mobile browsers and visual comparison. A paper change must not change navigation, art or layout.
7. Commit on a `codex/` branch using explicit staging. Push, merge and deploy only when Founder authorizes that release. Preserve a version tag and deployment receipt.

The current Zenodo v0.1 PDF retains a historical group credit and omits DOI in the file. The accepted site explains this and uses formal Tiantian Chen / DOI metadata. Do not silently rewrite the deposited PDF; an author-approved revision must be versioned separately.

## Product, Founder and contact updates

Edit the relevant English and Chinese sections together. Keep implemented work, development and long-term ambition distinct. Publish only Founder-authorized results, never private StageR/PWM/Foata engineering details. Contact addresses are in the homepage Contact section; copy behavior is in `site-interactions.js`, styling in `site-refinements.css`. Check copied values, keyboard access and mobile layout after an authorized change.

## Existing deployment and rollback

Cloudflare Pages project: `sim-to-stage`; repository: `sim-to-stage/sim-to-stage`; production branch: `main`; domains: `simtostage.com` and `sim-to-stage.pages.dev`.

Build command: `python3 tools/website.py build`. Output: `dist`. Root directory blank. The existing main branch builds production; other branches keep preview noindex. No DNS/HTTPS, account permission, token, runner or runtime changes are needed. Normal `CF_PAGES_COMMIT_SHA` is recorded in `/website-version.json`.

Before merge save the current successful deployment ID/URL/commit. After release read the domain in real browsers and verify output hashes after normal Pages clean-URL redirects, navigation, themes, mobile, copy controls, paper/PDF/DOI and console/network status. Keep screenshots and the exact deployment/merge SHA in the GitHub release receipt.

Urgent rollback: existing Pages project → Deployments → prior successful production deployment → Rollback. The prior v1.0.0 baseline is in `releases/website-v1.0.0.json`. Rollback uses an already built deployment and does not rebuild the old source with the new command. Never force push or reset main. A durable source rollback uses a reviewed Git revert/new commit and compatible build settings, under Founder authorization.

Founder holds the complete original art/source archive separately. Its checksum is in the release record. Native masters and discarded visual variants are not public static assets.

Git preserves exact approved bytes using `.gitattributes`. Do not normalize inherited line endings or whitespace merely to silence a style diagnostic; approved-file hashes are the source of truth. New maintenance/tool files must remain free of whitespace errors.
