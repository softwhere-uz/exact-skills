#!/usr/bin/env node
// Claude Code UserPromptSubmit hook: when a prompt is about UI, design, screens or motion, remind the model
// to load the Exact skills. Prints nothing otherwise. Runs under node or bun; never fails the prompt.
//
// .claude/settings.json:
//   { "hooks": { "UserPromptSubmit": [ { "hooks": [ { "type": "command",
//       "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/exact-ui-reminder.mjs\"", "timeout": 5 } ] } ] } }
const UI = /\b(ui|ux|design|redesign|screen|screens|layout|look(s|ing)?|ugly|polish|premium|style|styling|theme|dark mode|colou?rs?|typography|fonts?|spacing|cards?|sheets?|tab ?bar|buttons?|icons?|animat\w*|motion|transition\w*|spring\w*|haptic\w*|press feedback|janky|jank|smooth|feel|\.contract|\.forma|app\.forma|forma)\b/i;

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  try {
    const prompt = String(JSON.parse(input || '{}').prompt || '');
    if (!UI.test(prompt)) return;
    const reminder =
      'Exact UI work: load the exact-design and exact-motion skills before editing, and finish with exact-polish-review on real device screenshots taken via exact-device-loop. This is an Exact (Contract) app, not React Native: react-native-best-practices does not apply.';
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: reminder } }));
  } catch {
    // Never block a prompt because of the reminder.
  }
});
