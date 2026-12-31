---
name: fleet-slide
description: House style and workflow for Voltway Research one-slide recommendation decks. Use whenever a briefing or comparison ends in a recommendation and needs to be turned into a single PowerPoint slide via create_slide.
---

# Voltway Research Recommendation Slide

## When to Use
Use this skill whenever a briefing, analysis, or comparison concludes with a recommendation and the user asks for a slide. The deliverable is always **one single slide**, never a multi-slide deck.

## House Style & Content Rules
- **Title (`title`):** Name the winner in **5 words or fewer** and **under 35 characters** so it stays on one crisp line (e.g., `"Fleet pick: Tesla Model Y"`).
- **Key points (`key_points`):** **Exactly 3 items**. Each must be a single scannable line (aim for **≤ 120 characters**) anchored in concrete numbers, specs, or metrics from the briefing—no vague adjectives.
- **Recommendation (`recommendation`):** **One plain sentence** (aim for **≤ 150 characters**) that states the final decision clearly and names the runner-up (e.g., `"Deploy the Tesla Model Y for 2027 fleet renewals over the Hyundai Ioniq 5 due to lower five-year TCO and faster charging access."`).
- **Optional overrides (if supported by your `create_slide` tool):**
  - `subtitle`: Short context label under the brand name (default: `"Fleet Intelligence Briefing"`).
  - `footer_note`: Footer text (default: `"Voltway Research  •  Confidential"`).
- **Design ownership:** Brand colors (navy/teal), numbered finding cards, typography, badge/logo fallback, and the bottom callout banner are handled automatically by `create_slide`—do not write layout instructions or Markdown formatting inside the text fields.

## Workflow
1. **Read** the briefing, comparison table, or research output you were given.
2. **Select** the winner, the runner-up, and the three strongest quantified facts supporting the decision.
3. **Draft & check constraints:**
   - Title: ≤ 5 words, < 35 characters, no trailing period.
   - Key points: exactly 3 plain strings, one line each, quantified, no bullet prefixes (`-`, `*`, `1.`).
   - Recommendation: exactly 1 sentence, states the decision, names the runner-up.
4. **Call `create_slide`** with `title`, `key_points`, and `recommendation` (plus optional `subtitle` / `footer_note` if relevant).
5. **Confirm** the saved `.pptx` path and summarize the slide contents in one short line.