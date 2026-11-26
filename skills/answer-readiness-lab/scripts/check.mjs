import { readFile } from "node:fs/promises";
import { findCandidates } from "./audit.mjs";

const [file, question, ...phrases] = process.argv.slice(2);
if (!file || !question?.trim()) {
  console.error('Usage: node check.mjs <page.txt> "<question>" ["<expected phrase>" ...]');
  process.exitCode = 1;
} else {
  try {
    const text = await readFile(file, "utf8");
    if (!text.trim()) throw new Error("The page text is empty.");
    console.log(JSON.stringify(findCandidates(question, text, phrases), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
