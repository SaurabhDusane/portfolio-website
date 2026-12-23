# Uploads

Drop new files here (on GitHub: **Add file → Upload files**, then commit to `main`).
A GitHub Action resizes them, strips photo metadata, moves them to the right place,
and opens a pull request for you to merge. Name each file for its slot:

| Name | Becomes |
| --- | --- |
| `avatar.jpg` (or `photo` / `profile` / `headshot`) | the profile photo |
| `project-<slug>.jpg`, e.g. `project-guardian.jpg` | that project's cover |
| `logo-<id>.svg` or `.png`, e.g. `logo-cis.svg` | a community logo |
| `video-<slug>.mp4`, e.g. `video-guardian.mp4` | a project walkthrough (under 25 MB; also add a transcript in `data/projects.ts`) |

The resume isn't uploaded here: its PDFs are made from the site's data.

Full guide, slugs and ids: [ASSETS.md](../ASSETS.md).
