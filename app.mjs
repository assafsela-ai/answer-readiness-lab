import { findCandidates, matchExpected } from "./skills/answer-readiness-lab/scripts/audit.mjs";
import { pages, questions } from "./examples.mjs";

const byId = (id) => document.getElementById(id);
const applied = new Set();
let selected = questions[0];

const labels = {
  direct: "Direct match",
  elsewhere: "Answer on another page",
  split: "Answer split across sections",
  gap: "Missing direct answer",
};

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function pageBlocks(page) {
  const fixes = questions
    .filter((question) => question.page === page.id && applied.has(question.id))
    .map((question) => question.patch);
  return [...page.blocks, ...fixes];
}

function inspect(question) {
  const page = pages.find((candidate) => candidate.id === question.page);
  const blocks = pageBlocks(page);
  const direct = matchExpected(blocks.map(([, text]) => text), question.facts);
  if (direct.length) return { page, blocks, state: "direct", direct };
  for (const other of pages.filter((candidate) => candidate.id !== page.id)) {
    const evidence = pageBlocks(other).find(([, text]) => matchExpected([text], question.facts).length);
    if (evidence) return { page, blocks, state: "elsewhere", other, evidence };
  }
  const combined = blocks.map(([, text]) => text).join("\n\n");
  return { page, blocks, state: matchExpected([combined], question.facts).length ? "split" : "gap" };
}

function passage(title, text, emphasis) {
  const section = element("div", null, emphasis ? `passage ${emphasis}` : "passage");
  section.append(element("h5", title), element("p", text));
  return section;
}

const questionButtons = new Map();
for (const question of questions) {
  const item = element("li");
  const button = element("button", null, "question-button");
  button.type = "button";
  const meta = element("span", null, "question-meta");
  button.append(element("span", question.text, "question-label"), meta);
  button.addEventListener("click", () => {
    selected = question;
    render();
    announce(`${selected.text} ${byId("status").textContent}.`);
  });
  item.append(button);
  byId("questions").append(item);
  questionButtons.set(question.id, { button, meta });
}

function announce(message) {
  byId("sample-announcement").textContent = message;
}

function render() {
  const audits = questions.map((question) => inspect(question));
  questions.forEach((question, index) => {
    const { button, meta } = questionButtons.get(question.id);
    const { page, state } = audits[index];
    button.setAttribute("aria-pressed", String(question === selected));
    meta.textContent = `${page.label} · ${labels[state]}`;
  });
  const directCount = audits.filter(({ state }) => state === "direct").length;
  byId("tally").textContent = `${directCount} / ${questions.length} direct matches`;
  byId("reset").disabled = applied.size === 0;

  const { page, blocks, state, direct, other, evidence } = audits[questions.indexOf(selected)];
  const wasApplied = applied.has(selected.id);
  byId("page-path").textContent = page.path;
  const excerpts = blocks.map(([heading, text], index) => {
    let style = "";
    if (direct?.includes(text)) style = "highlight";
    else if (
      state !== "direct" && (index === selected.focus ||
      (state === "split" && selected.facts.some((group) => matchExpected([text], [group]).length)))
    ) style = "context";
    return passage(heading, text, style);
  });
  byId("page").replaceChildren(element("h4", page.title), ...excerpts);
  byId("elsewhere").hidden = !evidence;
  byId("elsewhere").replaceChildren();
  if (evidence) {
    byId("elsewhere").append(
      element("p", `Supporting source · ${other.path}`, "eyebrow"),
      passage(...evidence, "highlight")
    );
  }

  byId("status").dataset.state = state;
  byId("status").textContent = labels[state];
  byId("selected-question").textContent = selected.text;
  const findings = {
    direct: wasApplied ? "The new passage contains all expected facts." : "One passage on this page contains all expected facts.",
    elsewhere: `The expected facts appear together on ${other?.path}. A visitor on ${page.path} has to look elsewhere for the answer.`,
    split: "The page contains the expected facts across separate passages. Bring them together so the answer stands on its own.",
    gap: "The page gives context. It leaves the exact answer implicit.",
  };
  byId("finding").textContent = findings[state];
  byId("advice").textContent = wasApplied ? "Keep the new sentence aligned with the policy or help page when the details change." : selected.advice;
  byId("proposal").hidden = !selected.patch;
  byId("proposal-label").textContent = wasApplied ? "Applied answer" : "Proposed answer";
  byId("proposed-text").textContent = selected.patch?.[1] ?? "";
  byId("apply").hidden = !selected.patch || wasApplied;
}

byId("apply").addEventListener("click", () => {
  if (!selected.patch || applied.has(selected.id)) return;
  applied.add(selected.id);
  render();
  byId("selected-question").focus();
  announce(`Fix applied. ${byId("status").textContent}. ${byId("tally").textContent}.`);
});

byId("reset").addEventListener("click", () => {
  applied.clear();
  selected = questions[0];
  render();
  questionButtons.get(selected.id).button.focus();
  announce(`Sample reset. ${byId("tally").textContent}.`);
});

byId("own-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const question = byId("question").value.trim();
  const text = byId("text").value.trim();
  const expected = byId("phrases").value.split("\n");
  const results = byId("own-results");
  results.replaceChildren();
  results.hidden = true;
  if (!question || !text) {
    byId("own-message").textContent = "Enter a question and paste some page text.";
    byId(question ? "text" : "question").focus();
    return;
  }

  const { candidates, missingPhrases } = findCandidates(question, text, expected);
  byId("own-message").textContent = candidates.length
    ? `${candidates.length} candidate ${candidates.length === 1 ? "passage" : "passages"}. Review the text for meaning and context.`
    : "No matching passages. Check whether the page uses different wording or needs a direct answer.";
  for (const candidate of candidates) {
    const entry = element("div", null, "candidate");
    const matches = [...new Set([...candidate.matchedFacts, ...candidate.matchedTerms])];
    const quote = element("blockquote", candidate.text);
    quote.dir = "auto";
    entry.append(
      element("h3", `Passage ${candidate.index + 1}`),
      quote,
      element("p", `Matches · ${matches.join(" · ")}`, "help")
    );
    results.append(entry);
  }
  if (missingPhrases.length) {
    results.append(element("p", `Expected phrases to review · ${missingPhrases.join(" · ")}`));
  }
  results.hidden = results.childElementCount === 0;
});

render();
