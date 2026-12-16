// Checks the built site in dist/: every internal link, image, and #anchor, and the target
// of every redirect in public/_redirects, must exist. Run `pnpm build` first.
import { existsSync, globSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DIST = "dist";
const ORIGIN = "http://docs.invalid"; // only resolves relative links; absolute ones are skipped

const pages = new Map(); // URL path → { html, ids }
for (const file of globSync("**/*.html", { cwd: DIST })) {
	const html = readFileSync(join(DIST, file), "utf8");
	const ids = new Set([...html.matchAll(/\sid="([^"]*)"/g)].map((m) => m[1]));
	pages.set(`/${file.replace(/index\.html$/, "")}`, { html, ids });
}

const problems = new Set();
let checked = 0;

function check(from, link) {
	const url = new URL(link.replaceAll("&amp;", "&"), ORIGIN + from);
	if (url.origin !== ORIGIN) return;
	checked++;
	const path = decodeURIComponent(url.pathname);
	const page = pages.get(path);
	if (!page && (path.endsWith("/") || !existsSync(join(DIST, path)))) {
		problems.add(`${from}: ${link} (no such page or file)`);
		return;
	}
	const id = decodeURIComponent(url.hash.slice(1));
	if (page && id && !page.ids.has(id)) {
		problems.add(`${from}: ${link} (no such anchor)`);
	}
}

for (const [path, { html }] of pages) {
	for (const [, link] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
		check(path, link);
	}
}
for (const line of readFileSync("public/_redirects", "utf8").split("\n")) {
	if (line.trim() && !line.startsWith("#")) {
		check("/_redirects", line.split(/\s+/)[1]);
	}
}

console.log(`Checked ${checked} links on ${pages.size} pages.`);
if (checked === 0) throw new Error("Nothing to check.");
if (problems.size > 0) {
	console.error([`${problems.size} broken:`, ...problems].join("\n  "));
	process.exit(1);
}
