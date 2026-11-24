const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const EXCLUDE_DIRS = new Set(["node_modules", ".git", ".next"]);
const EXCLUDE_FILES = new Set([".env", ".env.local", "package-lock.json", "tsconfig.tsbuildinfo"]);

const files = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (EXCLUDE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (!EXCLUDE_FILES.has(entry.name) && entry.name !== "deploy-payload.json") {
      files.push({
        file: path.relative(ROOT, full).split(path.sep).join("/"),
        data: fs.readFileSync(full).toString("base64"),
        encoding: "base64",
      });
    }
  }
}

walk(ROOT);

const payload = {
  name: "school-management-system",
  teamId: "team_Sm1ukXNl14eRqNFIAELXoSqI",
  requestBody: {
    files,
    target: "preview",
    projectSettings: { framework: "nextjs", nodeVersion: "22.x" },
  },
};

fs.writeFileSync(path.join(ROOT, "deploy-payload.json"), JSON.stringify(payload));
console.log("Files included:", files.length);
