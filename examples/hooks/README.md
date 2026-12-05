# Optional: a prompt reminder hook

Copy `exact-ui-reminder.mjs` to your project's `.claude/hooks/` and merge `settings.json` into `.claude/settings.json`.
When a prompt mentions UI, design, a screen, colours, motion and similar words, the hook adds one line of context
asking the model to load `exact-design` and `exact-motion` and to finish with `exact-polish-review`. Otherwise it
prints nothing. It needs `node` on PATH. With bun only, change the command to `bun "$CLAUDE_PROJECT_DIR/.claude/hooks/exact-ui-reminder.mjs"`.

Test it: `echo '{"prompt":"redesign the settings screen"}' | node .claude/hooks/exact-ui-reminder.mjs`
