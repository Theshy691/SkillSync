---
name: SkillSync
description: A resume comparison workspace for job seekers
---

# SkillSync interface

The interface centers on the candidate’s documents: resume, target role, comparison, and next steps. Use grayscale surfaces, monochrome actions, and clear typography across the homepage, workspace, and job explorer.

## Color

`assets/css/interface.css` owns the shared palette and preserves the saved theme choice. Dark mode layers near-black paper `#141414` with charcoal surfaces and white actions. Light mode uses paper `#fafafa`, white surfaces, and near-black actions.

Use muted sage for matches, amber for gaps, rose for errors, and steel blue where a chart needs a second series. Pair every status with text. Use gray for navigation, filters, application counts, and report dimensions.

## Type and layout

Use `DM Sans` for editorial display headings and interface text. Reserve `DM Mono` for filenames and keyboard shortcuts. Headings use tight geometric tracking; functional form inputs stay at 14px on desktop and 16px on touch-sized layouts to prevent zoom-on-focus.

The homepage leads with an interactive sample comparison that shows skill coverage for two example roles. A worked resume edit shows how to act on the report. The hero appears in one short sequence. The role selector, score bar, and skill rows move when the reader switches roles. The sample works with reduced motion and shows its default role without JavaScript. The job search form passes the query and remote filter to the explorer.

The workspace (`app.html`) places the resume and target role side by side on desktop and stacks them on mobile, keeping a single primary comparison action, field-specific errors, preserved drafts, and an undo action for replacements.

The workspace has three views: Compare, Documents, and Applications. Keep transitions short when changing views, showing a comparison, or opening a dialog. Job discovery lives on `jobs.html` and supports direct search handoff (`?q=...&remote=1`). The explorer uses simple listing rows and labels example roles when the feed is unavailable.

## Scores and states

- Distinguish AI estimates, local demo comparisons, and keyword fallbacks.
- Keyword coverage is the percentage of recognized role technologies also present in the resume. Deduplicate aliases. Never fabricate baseline points, missing skills, or experience dimensions.
- Unknown keyword roles are unassessed, not perfect matches or zero-quality candidates.
- A report for changed documents must be marked stale before its suggestions are used.
- Loading states explain the current task. Failures preserve documents and give a retry path.
- Sample data must remain explicitly labeled. Avoid unsupported guarantees about hiring outcomes, accuracy, privacy, or speed.

## Accessibility

Provide visible `:focus-visible` rings, labeled form controls, keyboard-operable buttons, a skip link, and `prefers-reduced-motion` support for interaction feedback. Mobile controls should have at least 44px targets and prevent horizontal document overflow. Validate both dark and light themes.

## Stylesheets

`interface.css` provides the shared palette and components. `landing_hero.css` styles the homepage and `jobs.css` styles the job explorer. `workspace.css` and `motion.css` support the workspace.

`assets/js/modules/interface.js` owns theme persistence, navigation, and dialog focus. The workspace and job explorer use it for shared controls.

Workspace utilities are compiled locally from `utilities.input.css`, `tailwind.config.js`, and the application source. After editing utility classes, run `npm run build:css` and commit both source and generated `utilities.css`.
