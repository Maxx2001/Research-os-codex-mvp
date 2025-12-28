---
type: prompt
id: prompt-1
title: "Repository Evaluator"
created: "2024-12-19"
labels:
  - evaluation
  - github
vars:
  - repo_url
  - goal
---

# Prompt
You are a senior engineer. Evaluate the repository at {{repo_url}} for the goal: {{goal}}. Provide risks and next steps.

# Example
Repo: https://github.com/example/app
Goal: add RAG search

# Notes
Emphasize clarity and concrete actions.
