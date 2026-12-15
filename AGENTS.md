# Project AI & UI Guidelines

These rules apply across the entire repository for all AI assistants and future prompts.

## UI & Copy Guidelines

1. **Do not add obvious or redundant text labels**:
   - Most League of Legends layout conventions are self-evident to players. Do **not** add generic labels, headers, or badges such as `"Your Team"`, `"Enemy Team"`, `"Dmg Diff"`, `"You"`, or text role tags (`"JG"`, `"MID"`, `"BOT"`, `"TOP"`, `"SUP"`).
   - Prefer clean visual cues (layout position, icons, color, and concise numbers) and hover `title` tooltips over visible explanatory text.
2. **Keep cards dense and scannable**:
   - Favor compact numeric stats and recognizable iconography over verbose captions.
   - Support both light and dark modes (`dark:` Tailwind variants) with accessible contrast and directional/sign cues (`+`/`-`, arrows) alongside color.
