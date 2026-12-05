---
tags: [exact-skills]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

My Exact app swaps screens with `if page == "detail"`. A teammate says that's wrong. Explain why and rewrite this so tapping a row opens the detail as a proper screen:

component App
  state page = "list"
  state picked = ""
  action open(id: string)
    picked = id
    page = "detail"
  view
    if page == "list"
      button press=open("a")
        text "Station A"
    if page == "detail"
      text picked
