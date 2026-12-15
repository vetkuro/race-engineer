# Manifests for other clients

The same plugin for clients other than Claude. These files are kept out of `plugin/` because the Claude directory scans that folder and its policy refuses web addresses and settings-file names in a plugin's text outside the top-level README and the link fields of the Claude manifests.

| File                           | Read by                                                              | Added to                                                                                   |
| ------------------------------ | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `agent-plugins/plugin.json`    | Agent Plugins 1.0 clients (ChatGPT, Codex, Cursor, Copilot, VS Code) | the ChatGPT/Codex package (`scripts/build-chatgpt.mjs`) and the `.plugin` release file     |
| `agent-plugins/mcp.json`       | the same clients                                                     | the same packages                                                                          |
| `gemini/gemini-extension.json` | Gemini CLI                                                           | the `{platform}.vetkuro-race-engineer.zip` release archives and the `.plugin` release file |

| `skills/vetkuro-setup` | every client except the Claude directory (the setup steps are what its policy refuses: "install steps in plain words") | the ChatGPT/Codex package, the Gemini CLI archives, the `.plugin` file, the setup skill ZIP and `npx skills` |

Installing from this repository's marketplace in Codex or Copilot uses `plugin/.claude-plugin/plugin.json` and `plugin/.mcp.json`.
