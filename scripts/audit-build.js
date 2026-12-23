const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const distHtmlPath = path.join(distDir, "index.html");
const distCssPath = path.join(distDir, "assets", "css", "styles.css");

let hasErrors = false;

function pass(msg) {
  console.log(`[PASS] ${msg}`);
}

function warn(msg) {
  console.log(`[WARN] ${msg}`);
}

function fail(msg) {
  console.error(`[FAIL] ${msg}`);
  hasErrors = true;
}

console.log("=== Phase 5: Production Build & QA Audit ===\n");

// 1. Cek keberadaan & ukuran file hasil build
if (!fs.existsSync(distHtmlPath)) {
  fail(
    "dist/index.html tidak ditemukan. Jalankan 'npm run build' terlebih dahulu.",
  );
  process.exit(1);
}

const html = fs.readFileSync(distHtmlPath, "utf8");
const cssSizeKB = fs.existsSync(distCssPath)
  ? (fs.statSync(distCssPath).size / 1024).toFixed(2)
  : 0;

if (Number(cssSizeKB) > 2) {
  pass(`Compiled Tailwind CSS tersedia (${cssSizeKB} KB)`);
} else {
  fail("dist/assets/css/styles.css kosong atau gagal dikompilasi.");
}

const requiredJsFiles = [
  "assets/js/vendor/p5.min.js",
  "assets/js/p5-background.js",
  "assets/js/main.js",
  "assets/js/animations.js",
];

requiredJsFiles.forEach((relPath) => {
  const fullPath = path.join(distDir, relPath);
  if (fs.existsSync(fullPath) && fs.statSync(fullPath).size > 0) {
    pass(`Script tersedia: ${relPath}`);
  } else {
    fail(`Script hilang atau kosong: ${relPath}`);
  }
});

// 2. Cek aset gambar & dokumen di dist/
const imagesDir = path.join(distDir, "assets", "images");
const imageFiles = fs.existsSync(imagesDir) ? fs.readdirSync(imagesDir) : [];
if (imageFiles.length > 0) {
  pass(
    `Aset gambar terbundel di dist/assets/images/: ${imageFiles.join(", ")}`,
  );
} else {
  warn(
    "Belum ada file gambar di dist/assets/images/. Pastikan foto diletakkan di assets/images/ lalu jalankan npm run build.",
  );
}

const docsDir = path.join(distDir, "assets", "documents");
const docFiles = fs.existsSync(docsDir) ? fs.readdirSync(docsDir) : [];
if (docFiles.length > 0) {
  pass(
    `Dokumen CV terbundel di dist/assets/documents/: ${docFiles.join(", ")}`,
  );
} else {
  warn("Belum ada dokumen CV di dist/assets/documents/.");
}

// 3. Cek struktur semantik HTML5 & aksesibilitas
const h1Matches = html.match(/<h1\b[^>]*>/gi) || [];
if (h1Matches.length === 1) {
  pass("Struktur heading valid: tepat 1 elemen <h1> ditemukan.");
} else {
  fail(`Ditemukan ${h1Matches.length} elemen <h1> (seharusnya tepat 1).`);
}

const requiredSections = [
  "hero",
  "about",
  "skills",
  "projects",
  "experience",
  "certificates",
  "contact",
];
requiredSections.forEach((id) => {
  if (html.includes(`id="${id}"`)) {
    pass(`Section '#${id}' terverifikasi.`);
  } else {
    fail(`Section '#${id}' tidak ditemukan di index.html.`);
  }
});

// 4. Cek keamanan tautan eksternal & atribut alt gambar
const targetBlankLinks = html.match(/<a\b[^>]*target="_blank"[^>]*>/gi) || [];
const unsafeLinks = targetBlankLinks.filter((tag) => !tag.includes("noopener"));
if (unsafeLinks.length === 0) {
  pass(
    `Seluruh ${targetBlankLinks.length} tautan eksternal memiliki rel="noopener noreferrer".`,
  );
} else {
  fail(
    `Ada ${unsafeLinks.length} tautan target="_blank" tanpa rel="noopener".`,
  );
}

const imgTags = html.match(/<img\b[^>]*>/gi) || [];
const imgsWithoutAlt = imgTags.filter((tag) => !/\balt="[^"]+"/i.test(tag));
if (imgsWithoutAlt.length === 0) {
  pass(
    `Seluruh ${imgTags.length} elemen <img> memiliki atribut alt deskriptif.`,
  );
} else {
  fail(
    `Ada ${imgsWithoutAlt.length} elemen <img> tanpa atribut alt yang valid.`,
  );
}

console.log("\n==============================================");
if (hasErrors) {
  console.error(
    "[RESULT] Audit menemukan error. Perbaiki item [FAIL] di atas.",
  );
  process.exit(1);
} else {
  console.log(
    "[RESULT] Seluruh pemeriksaan Phase 5 LULUS. Siap untuk Phase 6 (Deployment).",
  );
}
