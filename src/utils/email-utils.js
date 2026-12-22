import {
  emailTemplates,
  longNameEmailTemplates,
} from "../constants/email-templates.js";
import { trimAsciiWhitespace } from "./text-utils.js";

// Generated emails depend on the person's name as well as the domain, so a
// result cached for one person must not be reused for another at the same company.
export function buildEmailCacheKey(domain, firstName, lastName) {
  return JSON.stringify(
    [domain, firstName, lastName].map((value) =>
      trimAsciiWhitespace(value ?? "").toLowerCase(),
    ),
  );
}

export function prepareEmailName(fullName) {
  return fullName
    .trim()
    .toLowerCase()
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .replace(/(\S)\s+(\S)/g, "$1.$2")
    .replace(/^-+|-+$/g, "")
    .replace(/\s(?=[a-zA-Z]+$)/, ".")
    .replace(/\.$/, "");
}

// Joining words left out of email addresses ("de" in "Pereira De Souza").
const nameParticles = [
  "de", "da", "do", "dos", "das", "del", "della", "di", "du",
  "la", "las", "los", "le", "van", "von", "der", "den",
];

// The last two surname words of a name with four or more words, skipping
// particles and initials. Empty for shorter names.
export function getLongNameSurnames(parts) {
  if (parts.length < 4) return { surname: "", otherSurname: "" };

  const words = parts
    .slice(1)
    .filter((part) => part.length > 1 && !nameParticles.includes(part));
  return {
    surname: words.at(-1) ?? "",
    otherSurname: words.length >= 2 ? words.at(-2) : "",
  };
}

function applyTemplates(emails, templates, data) {
  templates.forEach(({ template, condition }) => {
    if (condition(data)) {
      const email = template.replace(/{(\w+)}/g, (_, key) => data[key] || "");
      if (!emails.includes(email)) emails.push(email);
    }
  });
}

export function collectEmails(emails, hostName, fullName) {
  const emailName = prepareEmailName(fullName);
  const parts = emailName.split(".");

  if (parts.length === 1) {
    emails.push(`${emailName}@${hostName}`);
    return;
  }

  const dutchSurnames = ["van", "de"];
  const rawFirst = parts[0];
  const first = rawFirst.length > 1 ? rawFirst : "";
  const lastParts = parts.slice(1);
  const last = lastParts.join(".");
  const initials =
    parts.length <= 3 && !parts.some((part) => part.includes("-"))
      ? parts.map((part) => part[0]).join("")
      : "";
  const initialLastPart1 = last.length > 1 ? last[0] : "";
  const initialFirst = rawFirst[0];
  const firstNoHyphen = first.includes("-") ? first.split("-")[0] : "";
  const lastPart1 =
    lastParts.length === 2 && dutchSurnames.includes(lastParts[0])
      ? lastParts[0]
      : "";
  const lastPart2 = lastParts.length === 2 ? lastParts[1] : "";

  const data = {
    first,
    last,
    initials,
    initialFirst,
    initialLastPart1,
    firstNoHyphen,
    lastPart1,
    lastPart2,
    ...getLongNameSurnames(parts),
    host: hostName,
  };

  applyTemplates(emails, longNameEmailTemplates, data);
  applyTemplates(emails, emailTemplates, data);
}
