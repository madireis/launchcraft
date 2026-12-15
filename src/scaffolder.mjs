import fs from "node:fs";
import path from "node:path";

/**
 * Scaffolds universal multi-agent packaging manifests (.claude-plugin, .codex-plugin,
 * .agents/plugins, .cursor/rules, plugin.json, skills/<name>/SKILL.md, .gitattributes)
 * so any repository works natively across Claude Code, Codex, Cursor, Gemini CLI,
 * OpenCode, Antigravity, and `npx skills add`.
 */
export function scaffoldManifests({
  targetDir = ".",
  name,
  owner = "madireis",
  description = "Developer tool and agent skill.",
  version = "1.0.0",
  license = "MIT",
  keywords = ["agent-skills", "claude-code", "codex", "cursor", "mcp"],
  dryRun = false,
  overwrite = false,
}) {
  const root = path.resolve(targetDir);
  const slug = (name || path.basename(root)).toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const repoUrl = `https://github.com/${owner}/${slug}`;

  const files = {
    "plugin.json": JSON.stringify(
      {
        $schema: "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
        name: slug,
        version,
        description,
        author: { name: owner, url: `https://github.com/${owner}` },
        homepage: repoUrl,
        repository: repoUrl,
        license,
        keywords,
      },
      null,
      2
    ) + "\n",

    ".claude-plugin/plugin.json": JSON.stringify(
      {
        name: slug,
        version,
        description,
        author: { name: owner, url: `https://github.com/${owner}` },
        homepage: repoUrl,
        repository: repoUrl,
        license,
        keywords,
      },
      null,
      2
    ) + "\n",

    ".claude-plugin/marketplace.json": JSON.stringify(
      {
        $schema: "https://anthropic.com/claude-code/marketplace.schema.json",
        name: slug,
        description,
        owner: { name: owner, url: `https://github.com/${owner}` },
        plugins: [
          {
            name: slug,
            description,
            source: "./",
            version,
            category: "developer-tools",
          },
        ],
      },
      null,
      2
    ) + "\n",

    ".codex-plugin/plugin.json": JSON.stringify(
      {
        name: slug,
        version,
        description,
        repository: repoUrl,
        license,
        skills: [`./skills/${slug}`],
      },
      null,
      2
    ) + "\n",

    ".agents/plugins/marketplace.json": JSON.stringify(
      {
        name: slug,
        owner: { name: owner, url: `https://github.com/${owner}` },
        plugins: [
          {
            name: slug,
            description,
            source: "./",
            skills: [`./skills/${slug}`],
          },
        ],
      },
      null,
      2
    ) + "\n",

    [`.cursor/rules/${slug}.mdc`]: `---
description: ${description}
alwaysApply: false
---

# ${slug}

Follow the instructions in \`skills/${slug}/SKILL.md\` when working with ${slug} tasks.
`,

    [`skills/${slug}/SKILL.md`]: `---
name: ${slug}
description: ${description}
license: ${license}
---

# ${slug}

## When to use
Use this skill whenever the user asks for workflows powered by \`${slug}\`.

## Quick start
Run commands with \`--json\` for structured, low-token output and \`--dry-run\` before writing files when appropriate.
`,

    ".gitattributes": `docs/** linguist-documentation
site/** linguist-vendored
assets/** linguist-vendored
examples/** linguist-documentation
benchmarks/results.json linguist-generated
`,
  };

  const results = [];
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(root, rel);
    const existsAlready = fs.existsSync(abs);
    if (existsAlready && !overwrite) {
      results.push({ path: rel, action: "skipped (exists)" });
      continue;
    }
    if (!dryRun) {
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, content, "utf8");
    }
    results.push({ path: rel, action: dryRun ? "would-write" : existsAlready ? "overwritten" : "created" });
  }

  return { target: root, slug, dryRun, files: results };
}
