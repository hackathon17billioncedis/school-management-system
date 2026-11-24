const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const EXCLUDE_DIRS = new Set(["node_modules", ".git", ".next", "deploy-payload.json"]);

const files = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (EXCLUDE_DIRS.has(entry.name)) continue;
      walk(path.join(dir, entry.name));
    } else if (entry.name !== ".env") {
      files.push({
        path: path.relative(ROOT, path.join(dir, entry.name)).split(path.sep).join("/"),
        content: fs.readFileSync(path.join(dir, entry.name), "utf8"),
      });
    }
  }
}

walk(ROOT);
const out = {
  branch: "main",
  message: "Initial commit — School Management System (Next.js 14 + Prisma + Neon)",
  owner: "hackathon17billioncedis",
  repo: "school-management-system",
  files,
};
fs.writeFileSync(path.join(ROOT, "push-files.json"), JSON.stringify(out));
console.log("files:", files.length);
