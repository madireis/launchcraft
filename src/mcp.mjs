import {
  detectEnvironment,
  auditRepository,
  scaffoldManifests,
  generateKpiHero,
  generateMockup3d,
  generateBeforeAfter,
  generateSocialCard,
  generateLogoLockup,
  generateTermDemo,
} from "./index.mjs";

const SERVER_INFO = { name: "launchcraft", version: "1.0.0" };
const PROTOCOL_VERSION = "2024-11-05";

export const MCP_TOOLS = [
  {
    name: "launchcraft_doctor",
    description: "Check local Chromium/Edge browser, Node, git, and FFmpeg availability for local asset rendering.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "launchcraft_audit",
    description: "Run the deterministic 25-point GitHub viral readiness audit on a local repository directory and return prioritized fixes.",
    inputSchema: {
      type: "object",
      properties: {
        targetDir: { type: "string", description: "Path to the repository directory (default '.')" },
      },
    },
  },
  {
    name: "launchcraft_kpi_hero",
    description: "Render paired dark and light 2x Retina typographic KPI hero PNGs and return a copy-paste GitHub <picture> snippet.",
    inputSchema: {
      type: "object",
      required: ["name", "headlinePrimary", "metrics"],
      properties: {
        name: { type: "string" },
        repo: { type: "string" },
        headlinePrimary: { type: "string" },
        headlineSecondary: { type: "string" },
        subtitle: { type: "string" },
        compatibility: { type: "string" },
        accent: { type: "string" },
        metrics: {
          type: "array",
          items: {
            type: "object",
            properties: {
              label: { type: "string" },
              value: { type: "string" },
              note: { type: "string" },
            },
          },
        },
        outDir: { type: "string" },
        prefix: { type: "string" },
        dryRun: { type: "boolean" },
      },
    },
  },
  {
    name: "launchcraft_mockup_3d",
    description: "Render an angled dual-theme (dark + light) 3D macOS browser mockup PNG.",
    inputSchema: {
      type: "object",
      required: ["name", "headline"],
      properties: {
        name: { type: "string" },
        headline: { type: "string" },
        headlineAccent: { type: "string" },
        description: { type: "string" },
        urlBar: { type: "string" },
        darkImage: { type: "string" },
        lightImage: { type: "string" },
        pills: { type: "array", items: { type: "string" } },
        outPath: { type: "string" },
        dryRun: { type: "boolean" },
      },
    },
  },
  {
    name: "launchcraft_before_after",
    description: "Render paired dark and light Before vs. After comparison PNGs.",
    inputSchema: {
      type: "object",
      required: ["title", "before", "after"],
      properties: {
        title: { type: "string" },
        subtitle: { type: "string" },
        before: { type: "object" },
        after: { type: "object" },
        outDir: { type: "string" },
        prefix: { type: "string" },
        dryRun: { type: "boolean" },
      },
    },
  },
  {
    name: "launchcraft_social_card",
    description: "Render a 1280x640 GitHub Social Preview / OpenGraph PNG card.",
    inputSchema: {
      type: "object",
      required: ["name", "tagline"],
      properties: {
        name: { type: "string" },
        repo: { type: "string" },
        tagline: { type: "string" },
        install: { type: "string" },
        stats: { type: "array", items: { type: "string" } },
        outPath: { type: "string" },
        dryRun: { type: "boolean" },
      },
    },
  },
  {
    name: "launchcraft_logo_lockup",
    description: "Generate adaptive dark and light SVG brand lockups and a GitHub <picture> snippet.",
    inputSchema: {
      type: "object",
      required: ["name"],
      properties: {
        name: { type: "string" },
        badge: { type: "string" },
        accent: { type: "string" },
        outDir: { type: "string" },
        prefix: { type: "string" },
        dryRun: { type: "boolean" },
      },
    },
  },
  {
    name: "launchcraft_term_demo",
    description: "Generate a lightweight looping animated vector SVG terminal demo for GitHub READMEs.",
    inputSchema: {
      type: "object",
      required: ["lines"],
      properties: {
        title: { type: "string" },
        width: { type: "number" },
        lines: {
          type: "array",
          items: {
            type: "object",
            properties: {
              type: { type: "string" },
              text: { type: "string" },
              delay: { type: "number" },
            },
          },
        },
        outPath: { type: "string" },
        dryRun: { type: "boolean" },
      },
    },
  },
  {
    name: "launchcraft_scaffold_manifests",
    description: "Scaffold multi-agent packaging manifests (.claude-plugin, .codex-plugin, .agents, .cursor, plugin.json, SKILL.md, .gitattributes).",
    inputSchema: {
      type: "object",
      properties: {
        targetDir: { type: "string" },
        name: { type: "string" },
        owner: { type: "string" },
        description: { type: "string" },
        license: { type: "string" },
        dryRun: { type: "boolean" },
        overwrite: { type: "boolean" },
      },
    },
  },
];

export function handleMcpRequest(msg) {
  const { id, method, params = {} } = msg;

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      },
    };
  }

  if (method === "notifications/initialized") {
    return null;
  }

  if (method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } };
  }

  if (method === "tools/call") {
    const toolName = params.name;
    const args = params.arguments || {};
    try {
      let data;
      switch (toolName) {
        case "launchcraft_doctor":
          data = detectEnvironment();
          break;
        case "launchcraft_audit":
          data = auditRepository(args.targetDir || ".");
          break;
        case "launchcraft_kpi_hero":
          data = generateKpiHero(args, { outDir: args.outDir || "assets", prefix: args.prefix || "hero", dryRun: Boolean(args.dryRun) });
          break;
        case "launchcraft_mockup_3d":
          data = generateMockup3d(args, { outPath: args.outPath || "assets/mockup-3d.png", dryRun: Boolean(args.dryRun) });
          break;
        case "launchcraft_before_after":
          data = generateBeforeAfter(args, { outDir: args.outDir || "assets", prefix: args.prefix || "before-after", dryRun: Boolean(args.dryRun) });
          break;
        case "launchcraft_social_card":
          data = generateSocialCard(args, { outPath: args.outPath || "assets/social-preview.png", dryRun: Boolean(args.dryRun) });
          break;
        case "launchcraft_logo_lockup":
          data = generateLogoLockup(args, { outDir: args.outDir || "assets", prefix: args.prefix || "logo", dryRun: Boolean(args.dryRun) });
          break;
        case "launchcraft_term_demo":
          data = generateTermDemo(args, { outPath: args.outPath || "assets/terminal-demo.svg", dryRun: Boolean(args.dryRun) });
          break;
        case "launchcraft_scaffold_manifests":
          data = scaffoldManifests(args);
          break;
        default:
          return {
            jsonrpc: "2.0",
            id,
            error: { code: -32601, message: `Unknown tool: ${toolName}` },
          };
      }
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        },
      };
    } catch (err) {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [{ type: "text", text: JSON.stringify({ error: err.message }) }],
        },
      };
    }
  }

  return {
    jsonrpc: "2.0",
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  };
}

/**
 * Starts the zero-dependency JSON-RPC 2.0 MCP server over stdio (supports both
 * newline-delimited JSON and Content-Length framing).
 */
export function startMcpServer() {
  let buffer = "";

  function emit(obj) {
    if (!obj) return;
    process.stdout.write(JSON.stringify(obj) + "\n");
  }

  function processLine(line) {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const msg = JSON.parse(trimmed);
      const reply = handleMcpRequest(msg);
      emit(reply);
    } catch (err) {
      emit({ jsonrpc: "2.0", id: null, error: { code: -32700, message: `Parse error: ${err.message}` } });
    }
  }

  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk) => {
    buffer += chunk;
    // Handle Content-Length framed messages if sent by strict LSP-style clients
    while (buffer.startsWith("Content-Length:")) {
      const sepIdx = buffer.indexOf("\r\n\r\n");
      if (sepIdx === -1) return;
      const header = buffer.slice(0, sepIdx);
      const m = header.match(/Content-Length:\s*(\d+)/i);
      if (!m) break;
      const len = Number(m[1]);
      const bodyStart = sepIdx + 4;
      if (Buffer.byteLength(buffer.slice(bodyStart), "utf8") < len) return;
      const body = buffer.slice(bodyStart, bodyStart + len);
      buffer = buffer.slice(bodyStart + len);
      try {
        const reply = handleMcpRequest(JSON.parse(body));
        if (reply) {
          const payload = JSON.stringify(reply);
          process.stdout.write(`Content-Length: ${Buffer.byteLength(payload, "utf8")}\r\n\r\n${payload}`);
        }
      } catch {
        // ignore malformed frame
      }
    }
    // Newline-delimited JSON-RPC (standard MCP stdio transport)
    let nlIdx;
    while ((nlIdx = buffer.indexOf("\n")) !== -1) {
      const line = buffer.slice(0, nlIdx);
      buffer = buffer.slice(nlIdx + 1);
      processLine(line);
    }
  });
}
