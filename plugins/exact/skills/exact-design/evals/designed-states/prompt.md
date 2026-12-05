---
tags: [exact-skills]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Our Exact app's chargers list just shows a spinner and "Loading" and nothing when the API fails or returns zero rows. Design proper loading, empty and error states for this resource and write the view to states.contract:

resource stations = loadStations() as shape Station[] else empty()
