# Answer Readiness Lab

[Open the interactive demo](https://assafsela-ai.github.io/answer-readiness-lab/) · [Read the Agent Skill](skills/answer-readiness-lab/SKILL.md)

Answer Readiness Lab is a content audit for **AEO (Answer Engine Optimization)** and **GEO (Generative Engine Optimization)**. It checks whether a page gives clear, source-backed answers to customer questions. Find the supporting text, try a suggested fix, and check again.

## Interactive demo

1. Choose one of six questions across Pricing, Terms, and Help for a fictional software site.
2. Inspect the highlighted passage and the recommendation. The first question shows a cancellation answer that appears in Terms but is missing from Pricing.
3. Select **Apply fix & recheck** to add an answer to the sample page and run the same check again. Apply all three fixes to move the sample from three to six direct matches.
4. Open **Check your own page** to paste text and find candidate evidence for a new question. Add expected phrases if you have already confirmed the facts.

The sample and pasted-text check run in the browser without an account or API key. Pasted text stays in the current page session. The sample uses predefined fact phrases. The pasted-text check shows possible evidence based on word and phrase matches. Review the returned text for meaning, including qualifiers and exceptions.

## Audit a public URL

Open **Audit a URL**, enter the exact address of a public web page, and choose **GPT-6 Luna**, **GPT-6.1 Terra**, or **GPT-6.2 Sol**. Enter an OpenAI project API key with access to the Responses API, the selected model, and web search. The audit returns examples from the page, prioritized AEO and GEO recommendations, and draft wording where the source supports it.

The browser sends the key directly to OpenAI and clears the field on submit. The site does not store the key, and it is never part of the model prompt. Use a restricted project key and review its usage limits. OpenAI may charge the project for model and web search usage.

If the audit shows `model_not_found`, the selected model is unavailable to that API project. Try another model your key can access or ask a project owner to check [Limits and model usage](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform).

OpenAI web search may have access to excerpts only, or may be unable to open a page. The report labels excerpt-only coverage. If the exact page cannot be verified, use its canonical URL or paste its visible text into the browser check. Readiness findings cover the content available to the audit. Search rankings, indexing, and actual AI citations require separate measurements.

## Use the skill in Codex or Claude Code

Clone this repository and copy the whole `skills/answer-readiness-lab` folder, including `scripts`, into your target project.

| Client | Destination in your project | Example prompt |
| --- | --- | --- |
| Codex | `.agents/skills/answer-readiness-lab/` | `$answer-readiness-lab Check this pricing draft for cancellation and billing questions.` |
| Claude Code | `.claude/skills/answer-readiness-lab/` | `/answer-readiness-lab Check this pricing draft for cancellation and billing questions.` |

The skill can review pasted text, a local draft, or a public page if the agent can access it. It links findings to evidence, proposes up to three changes, and repeats the check when you provide a revised version. Node.js is needed for the included candidate finder. The skill can review the text directly if it cannot run the script.

## Run locally

Serve the repository from its root with any static HTTP server. For example, run `python -m http.server 8000` and open `http://localhost:8000`. No install or build step is needed.

To run the same candidate finder in the terminal, save visible page text as `page.txt` with blank lines between passages:

```sh
node skills/answer-readiness-lab/scripts/check.mjs page.txt "How long does standard shipping take?" "3 to 5 business days"
```

The output includes up to three candidate passages, the terms each matched, and any expected phrases missing from the input. The passage index starts at zero.

## License

[MIT](LICENSE).
