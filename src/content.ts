import siteSource from "./content/site.md?raw";
import stackSource from "./content/stack.md?raw";
import timelineSource from "./content/timeline.md?raw";

type FrontmatterValue = string | string[];

type MarkdownSection = {
  heading: string;
  body: string;
};

type FrontmatterMap = Record<string, FrontmatterValue>;

export type Project = {
  order: number;
  slug: string;
  meta: string;
  title: string;
  description: string;
  role: string;
  year: string;
  type: string;
  scope: string[];
  challenge: string;
  approach: string;
  outcome: string;
  decisions: string[];
};

export type Article = {
  order: number;
  slug: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  readTime: string;
  sections: Array<{
    heading: string;
    body: string;
  }>;
};

export type TimelineItem = {
  date: string;
  title: string;
  description: string;
};

export type StackGroup = {
  title: string;
  items: string[];
};

function normalizeMarkdown(source: string) {
  return source.replace(/\r\n/g, "\n").trim();
}

function splitFrontmatter(source: string) {
  const normalized = normalizeMarkdown(source);

  if (!normalized.startsWith("---\n")) {
    return {
      data: {} as FrontmatterMap,
      content: normalized,
    };
  }

  const endIndex = normalized.indexOf("\n---\n", 4);

  if (endIndex === -1) {
    throw new Error("Markdown frontmatter is missing a closing fence.");
  }

  const frontmatterBlock = normalized.slice(4, endIndex);
  const content = normalized.slice(endIndex + 5).trim();

  return {
    data: parseFrontmatter(frontmatterBlock),
    content,
  };
}

function parseFrontmatter(source: string) {
  const data: FrontmatterMap = {};
  const lines = source.split("\n");

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];

    if (!line.trim()) {
      continue;
    }

    const keyMatch = line.match(/^([A-Za-z0-9]+):\s*(.*)$/);

    if (!keyMatch) {
      throw new Error(`Unsupported frontmatter line: ${line}`);
    }

    const [, key, rawValue] = keyMatch;

    if (rawValue === "") {
      const items: string[] = [];

      while (index + 1 < lines.length) {
        const nextLine = lines[index + 1];
        const itemMatch = nextLine.match(/^\s*-\s+(.*)$/);

        if (!itemMatch) {
          if (!nextLine.trim()) {
            index += 1;
            continue;
          }

          break;
        }

        items.push(itemMatch[1].trim());
        index += 1;
      }

      data[key] = items;
      continue;
    }

    data[key] = rawValue.trim();
  }

  return data;
}

function parseSections(source: string) {
  const sections: MarkdownSection[] = [];
  const lines = normalizeMarkdown(source).split("\n");
  let currentHeading = "";
  let buffer: string[] = [];

  const flush = () => {
    if (!currentHeading) {
      return;
    }

    sections.push({
      heading: currentHeading,
      body: buffer.join("\n").trim(),
    });
  };

  for (const line of lines) {
    const headingMatch = line.match(/^##\s+(.+)$/);

    if (headingMatch) {
      flush();
      currentHeading = headingMatch[1].trim();
      buffer = [];
      continue;
    }

    if (currentHeading) {
      buffer.push(line);
    }
  }

  flush();
  return sections;
}

function getString(data: FrontmatterMap, key: string) {
  const value = data[key];

  if (typeof value !== "string") {
    throw new Error(`Missing string frontmatter field: ${key}`);
  }

  return value;
}

function getList(data: FrontmatterMap, key: string) {
  const value = data[key];

  if (!Array.isArray(value)) {
    throw new Error(`Missing list frontmatter field: ${key}`);
  }

  return value;
}

function getSection(sections: MarkdownSection[], heading: string) {
  const section = sections.find((item) => item.heading === heading);

  if (!section) {
    throw new Error(`Missing markdown section: ${heading}`);
  }

  return section.body;
}

function splitParagraphs(source: string) {
  return source
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

function parseBulletList(source: string) {
  return source
    .split("\n")
    .map((line) => line.match(/^\s*-\s+(.*)$/)?.[1].trim())
    .filter((item): item is string => Boolean(item));
}

function sortByOrder<T extends { order: number }>(items: T[]) {
  return items.sort((left, right) => left.order - right.order);
}

const siteDocument = splitFrontmatter(siteSource);
const siteSections = parseSections(siteDocument.content);

export const profile = {
  name: getString(siteDocument.data, "name"),
  brand: getString(siteDocument.data, "brand"),
  city: getString(siteDocument.data, "city"),
  email: getString(siteDocument.data, "email"),
  github: getString(siteDocument.data, "github"),
  portfolio: getString(siteDocument.data, "portfolio"),
};

export const siteContent = {
  heroEyebrow: getString(siteDocument.data, "heroEyebrow"),
  heroTitle: getString(siteDocument.data, "heroTitle"),
  heroTitleAccent: getString(siteDocument.data, "heroTitleAccent"),
  heroLead: getString(siteDocument.data, "heroLead"),
  keywords: getList(siteDocument.data, "keywords"),
  strengths: getList(siteDocument.data, "strengths"),
  heroStatusLabel: getString(siteDocument.data, "heroStatusLabel"),
  heroStatusValue: getString(siteDocument.data, "heroStatusValue"),
  heroFocusLabel: getString(siteDocument.data, "heroFocusLabel"),
  heroFocusValue: getString(siteDocument.data, "heroFocusValue"),
  heroLocationLabel: getString(siteDocument.data, "heroLocationLabel"),
  heroLocationValue: getString(siteDocument.data, "heroLocationValue"),
  aboutTitle: getSection(siteSections, "aboutTitle"),
  aboutParagraphs: splitParagraphs(getSection(siteSections, "aboutBody")),
  workTitle: getSection(siteSections, "workTitle"),
  workDescription: getSection(siteSections, "workDescription"),
  stackTitle: getSection(siteSections, "stackTitle"),
  stackDescription: getSection(siteSections, "stackDescription"),
  resumeTitle: getSection(siteSections, "resumeTitle"),
  notesTitle: getSection(siteSections, "notesTitle"),
  notesDescription: getSection(siteSections, "notesDescription"),
  contactTitle: getSection(siteSections, "contactTitle"),
  contactDescription: getSection(siteSections, "contactDescription"),
  footerTagline: getString(siteDocument.data, "footerTagline"),
};

export const stackGroups: StackGroup[] = parseSections(stackSource).map((section) => ({
  title: section.heading,
  items: parseBulletList(section.body),
}));

export const timeline: TimelineItem[] = parseSections(timelineSource).map((section) => {
  const [date, title] = section.heading.split(/\s+\|\s+/);

  if (!date || !title) {
    throw new Error(`Timeline heading must use "date | title": ${section.heading}`);
  }

  return {
    date,
    title,
    description: section.body,
  };
});

const projectModules = import.meta.glob("./content/projects/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const articleModules = import.meta.glob("./content/articles/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

export const projects: Project[] = sortByOrder(
  Object.values(projectModules).map((source) => {
    const document = splitFrontmatter(source);
    const sections = parseSections(document.content);

    return {
      order: Number(getString(document.data, "order")),
      slug: getString(document.data, "slug"),
      meta: getString(document.data, "meta"),
      title: getString(document.data, "title"),
      description: getString(document.data, "description"),
      role: getString(document.data, "role"),
      year: getString(document.data, "year"),
      type: getString(document.data, "type"),
      scope: getList(document.data, "scope"),
      challenge: getSection(sections, "challenge"),
      approach: getSection(sections, "approach"),
      outcome: getSection(sections, "outcome"),
      decisions: parseBulletList(getSection(sections, "decisions")),
    };
  }),
);

export const articles: Article[] = sortByOrder(
  Object.values(articleModules).map((source) => {
    const document = splitFrontmatter(source);
    const sections = parseSections(document.content);

    return {
      order: Number(getString(document.data, "order")),
      slug: getString(document.data, "slug"),
      title: getString(document.data, "title"),
      category: getString(document.data, "category"),
      date: getString(document.data, "date"),
      excerpt: getString(document.data, "excerpt"),
      readTime: getString(document.data, "readTime"),
      sections,
    };
  }),
);
