---
type: prompt
id: demo-prompt-1
title: "RAG Debugger"
created: "2025-12-19"
labels:
  - rag
  - debugging
vars:
  - repo
  - issue
---

## Prompt

You are a RAG system debugger. Given the repo {{repo}} and the issue {{issue}}, produce a checklist to diagnose retrieval quality.

## Example

- Verify embedding model alignment.
- Inspect chunking strategy.

## Notes

Track changes in a prompt_versions folder for later iterations.
