const fs = require("fs");
const path = require("path");

const root = __dirname;
const dist = path.join(root, "dist");

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, "assets"), { recursive: true });

const pages = ["index.html", "routiv-x1.html"];
const rootIcons = [
  "favicon.ico",
  "favicon-16x16.png",
  "favicon-32x32.png",
  "apple-touch-icon.png",
  "android-chrome-192x192.png",
  "android-chrome-512x512.png",
  "site.webmanifest"
];

// Collect every local file the pages, styles, and scripts point to.
const sources = [
  ...pages,
  ...fs.readdirSync(path.join(root, "css")).map((f) => "css/" + f),
  ...fs.readdirSync(path.join(root, "js")).map((f) => "js/" + f)
];
const needed = new Set(rootIcons);
const refPattern = /(?:src|href|poster)=["']([^"'#?]+)|url\(\s*["']?([^"')]+)|\bimage:\s*["']([^"']+)/g;
for (const file of sources) {
  const text = fs.readFileSync(path.join(root, file), "utf8");
  for (const match of text.matchAll(refPattern)) {
    const ref = match[1] || match[2] || match[3];
    if (/^(https?:|mailto:|tel:|data:|\/\/)/.test(ref) || ref.includes("${") || pages.includes(ref) || ref === "/routiv-x1") continue;
    needed.add(ref);
  }
}

const missing = [...needed].filter((ref) => !fs.existsSync(path.join(root, ref)));
if (missing.length) {
  console.error("Missing files:\n  " + missing.join("\n  "));
  process.exit(1);
}

// Pages stay at the top level; everything else moves under assets/.
const inAssets = (ref) => /^(css|js|images|videos)\//.test(ref);
for (const ref of needed) {
  const dest = path.join(dist, inAssets(ref) ? "assets" : "", ref);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(root, ref), dest);
}

const toAssets = (text) => text.replace(/(src|href|poster)="(css|js|images|videos)\//g, '$1="assets/$2/');
for (const page of pages) {
  fs.writeFileSync(path.join(dist, page), toAssets(fs.readFileSync(path.join(root, page), "utf8")));
}

const jsPath = path.join(dist, "assets", "js", "main.js");
fs.writeFileSync(jsPath, fs.readFileSync(jsPath, "utf8").replaceAll('image: "images/', 'image: "assets/images/'));

const htaccess = `DirectoryIndex index.html
Options -Indexes -MultiViews

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^routiv-x1$ routiv-x1.html [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule ^ index.html [L]
</IfModule>

<IfModule mod_mime.c>
  AddType text/css .css
  AddType application/javascript .js
  AddType image/svg+xml .svg
  AddType image/jpeg .jpg .jpeg
  AddType image/png .png
  AddType image/x-icon .ico
  AddType application/manifest+json .webmanifest
  AddType video/mp4 .mp4
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript image/svg+xml
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/css "access plus 7 days"
  ExpiresByType application/javascript "access plus 7 days"
  ExpiresByType image/jpeg "access plus 30 days"
  ExpiresByType image/png "access plus 30 days"
  ExpiresByType image/x-icon "access plus 30 days"
  ExpiresByType image/svg+xml "access plus 30 days"
  ExpiresByType video/mp4 "access plus 30 days"
</IfModule>
`;
fs.writeFileSync(path.join(dist, ".htaccess"), htaccess);

console.log("Built dist/");
