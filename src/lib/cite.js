/** Citation strings (BibTeX / APA 7) generated from a PAPERS or RESEARCH_WORKS entry. */

const TITLE_PREFIX = /^(prof\.?|dr\.?|mr\.?|ms\.?)\s+/i;

const cleanName = (n) => n.replace(TITLE_PREFIX, "").trim();

const splitName = (n) => {
  const parts = cleanName(n).split(/\s+/);
  return { last: parts.pop(), given: parts };
};

/** "Sudipta Majumder" → "Majumder, Sudipta" */
const bibName = (n) => {
  const { last, given } = splitName(n);
  return given.length ? `${last}, ${given.join(" ")}` : last;
};

/** "Sudipta Majumder" → "Majumder, S." */
const apaName = (n) => {
  const { last, given } = splitName(n);
  return given.length ? `${last}, ${given.map((g) => `${g[0]}.`).join(" ")}` : last;
};

const apaAuthors = (names) => {
  const list = names.map(apaName);
  if (list.length <= 1) return list.join("");
  return `${list.slice(0, -1).join(", ")}, & ${list.at(-1)}`;
};

const citeKey = (pub, first) => {
  const word = pub.title.toLowerCase().match(/[a-z]{4,}/)?.[0] ?? "work";
  return `${splitName(first).last.toLowerCase()}${pub.year}${word}`;
};

export function bibtex(pub, fallbackAuthor) {
  const authors = pub.authors?.length ? pub.authors : [fallbackAuthor];
  const fields = [["title", `{${pub.title}}`], ["author", authors.map(bibName).join(" and ")], ["year", pub.year]];
  let type = "misc";
  if (pub.type === "Thesis") {
    type = "mastersthesis";
    fields.push(["school", pub.institution]);
  } else if (pub.type === "Journal") {
    type = "article";
    fields.push(["journal", pub.venue]);
  } else if (pub.type === "Conference") {
    type = "inproceedings";
    fields.push(["booktitle", pub.venue]);
  } else if (pub.type === "Preprint") {
    fields.push(["howpublished", pub.venue]);
  } else if (pub.type === "Poster") {
    fields.push(["howpublished", `Poster presented at the ${pub.venue}, ${pub.institution}`]);
  } else {
    fields.push(["note", `${pub.venue}, ${pub.institution}`]);
  }
  if (pub.link || pub.pdfLink) fields.push(["url", pub.link || pub.pdfLink]);
  const body = fields.map(([k, v]) => `  ${k.padEnd(12)} = {${v}}`).join(",\n");
  return `@${type}{${citeKey(pub, authors[0])},\n${body}\n}`;
}

export function apa(pub, fallbackAuthor) {
  const authors = pub.authors?.length ? pub.authors : [fallbackAuthor];
  const head = `${apaAuthors(authors)} (${pub.year}). ${pub.title}`;
  if (pub.type === "Thesis") return `${head} [Master’s thesis, ${pub.institution}].`;
  if (pub.type === "Journal" || pub.type === "Conference") return `${head}. ${pub.venue}.${pub.link ? " " + pub.link : ""}`;
  if (pub.type === "Preprint") return `${head} [Preprint]. ${pub.venue}.${pub.link ? " " + pub.link : ""}`;
  if (pub.type === "Poster") return `${head} [Poster presentation]. ${pub.venue}, ${pub.institution}.`;
  return `${head} [${pub.venue}]. ${pub.institution}.`;
}
