// Builds the app and publishes dist/ to the gh-pages branch (GitHub Pages source).
// Run: npm run deploy
import { execFileSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";

const run = (cmd, args, cwd = ".") => execFileSync(cmd, args, { cwd, stdio: "inherit", shell: cmd === "npm" && process.platform === "win32" });
const remote = execFileSync("git", ["remote", "get-url", "origin"]).toString().trim();
const commit = execFileSync("git", ["rev-parse", "--short", "HEAD"]).toString().trim();

run("npm", ["run", "build"]);
writeFileSync("dist/.nojekyll", "");
rmSync("dist/.git", { recursive: true, force: true });
run("git", ["init", "-q", "-b", "gh-pages"], "dist");
run("git", ["config", "core.autocrlf", "false"], "dist");
run("git", ["add", "-A"], "dist");
run("git", ["-c", "user.name=deploy", "-c", "user.email=deploy@users.noreply.github.com", "commit", "-q", "-m", `Deploy ${commit}`], "dist");
run("git", ["push", "-f", remote, "gh-pages"], "dist");
rmSync("dist/.git", { recursive: true, force: true });
console.log("Published. GitHub Pages updates in about a minute.");
