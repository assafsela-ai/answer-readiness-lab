import { auditUrl, publicPageUrl } from "./url-audit.mjs?v=model-access";

const form = document.querySelector("#url-form");
const urlInput = document.querySelector("#audit-url");
const keyInput = document.querySelector("#audit-key");
const modelInput = document.querySelector("#audit-model");
const submit = document.querySelector("#audit-submit");
const cancel = document.querySelector("#audit-cancel");
const message = document.querySelector("#audit-message");
const errorDetail = document.querySelector("#audit-error-detail");
const results = document.querySelector("#audit-results");
let controller;

function node(tag, text, className) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  if (className) item.className = className;
  return item;
}

function sourceLink(url) {
  const link = node("a", "Open the source page", "audit-source");
  link.href = url.href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function render(report, url, modelName) {
  const partial = report.coverage === "partial";
  const title = node("h3", partial ? "Audit of available excerpts" : "URL audit report");
  title.id = "audit-result-title";
  title.tabIndex = -1;
  const findings = node("ol", null, "audit-findings");
  const priorities = { High: 0, Medium: 1, Low: 2 };
  for (const finding of report.findings.sort((a, b) => priorities[a.priority] - priorities[b.priority])) {
    const item = node("li", null, "audit-finding");
    const quote = node("blockquote", finding.evidence);
    quote.dir = "auto";
    item.append(
      node("p", `${finding.area} · ${finding.priority} priority`, "eyebrow"),
      node("h4", finding.title),
      quote,
      sourceLink(url),
      node("p", finding.assessment),
      node("p", `Suggested change · ${finding.recommendation}`)
    );
    if (finding.example.trim()) {
      const draft = node("p", `Example edit · ${finding.example}`);
      draft.dir = "auto";
      item.append(draft);
    }
    findings.append(item);
  }
  results.replaceChildren(
    title,
    node("p", modelName, "eyebrow"),
    sourceLink(url),
    node("p", report.summary),
    findings,
    node("p", report.limitations, "audit-limits"),
    node("p", "Review the model’s excerpts and proposed edits before publication. Search rankings and actual AI citations require separate measurements.", "audit-limits")
  );
  results.hidden = false;
  return title;
}

function renderError(error) {
  message.textContent = error.message;
  if (!error.status) return;
  const details = [`HTTP ${error.status}`, error.code, error.requestId].filter(Boolean);
  errorDetail.append(node("p", details.join(" · "), "help"));
  if (error.help) {
    const help = node("a", "OpenAI guidance", "audit-source");
    help.href = error.help;
    help.target = "_blank";
    help.rel = "noopener noreferrer";
    errorDetail.append(help);
  }
  errorDetail.hidden = false;
}

urlInput.addEventListener("input", () => urlInput.setCustomValidity(""));
keyInput.addEventListener("input", () => keyInput.setCustomValidity(""));
cancel.addEventListener("click", () => controller?.abort("cancelled"));

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (controller) return;
  const url = publicPageUrl(urlInput.value);
  if (!url) {
    urlInput.setCustomValidity("Enter a public HTTPS or HTTP website address.");
    urlInput.reportValidity();
    return;
  }
  const key = keyInput.value.trim();
  if (!/^sk-[a-zA-Z0-9_-]{16,}$/.test(key)) {
    keyInput.setCustomValidity("Enter an OpenAI API key that starts with sk-.");
    keyInput.reportValidity();
    return;
  }
  const model = modelInput.value;
  const modelName = modelInput.selectedOptions[0].textContent;
  keyInput.value = "";
  results.replaceChildren();
  results.hidden = true;
  errorDetail.replaceChildren();
  errorDetail.hidden = true;
  submit.disabled = true;
  cancel.hidden = false;
  message.textContent = "Opening the page and checking its content…";
  controller = new AbortController();
  const { signal } = controller;
  const timeout = setTimeout(() => controller.abort("timeout"), 90000);
  let resultTitle;
  try {
    const report = await auditUrl({ url, key, model, signal });
    if (signal.aborted) throw signal.reason;
    resultTitle = render(report, url, modelName);
    message.textContent = "Audit complete.";
  } catch (error) {
    if (signal.reason === "timeout") message.textContent = "The audit took too long. Try again.";
    else if (signal.aborted) message.textContent = "Audit cancelled.";
    else renderError(error);
  } finally {
    clearTimeout(timeout);
    controller = undefined;
    submit.disabled = false;
    const restoreFocus = document.activeElement === cancel || document.activeElement === document.body;
    cancel.hidden = true;
    if (restoreFocus) (resultTitle ?? submit).focus();
  }
});

window.addEventListener("pagehide", () => {
  keyInput.value = "";
  controller?.abort("cancelled");
});
