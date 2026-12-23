const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const vendorDir = path.join(rootDir, "assets", "js", "vendor");
const p5Source = path.join(rootDir, "node_modules", "p5", "lib", "p5.min.js");
const p5Target = path.join(vendorDir, "p5.min.js");

const vendorOnly = process.argv.includes("--vendor-only");

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function syncP5() {
  if (!fs.existsSync(p5Source)) {
    console.error(
      "[ERROR] p5.min.js tidak ditemukan di node_modules. Jalankan 'npm install' terlebih dahulu.",
    );
    process.exit(1);
  }
  ensureDir(vendorDir);
  fs.copyFileSync(p5Source, p5Target);
  console.log(
    "[OK] Tersalin: node_modules/p5/lib/p5.min.js -> assets/js/vendor/p5.min.js",
  );
}

function buildDist() {
  syncP5();

  if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true, force: true });
  }
  ensureDir(distDir);

  // 1. Salin index.html
  const indexSrc = path.join(rootDir, "index.html");
  if (!fs.existsSync(indexSrc)) {
    console.error("[ERROR] index.html tidak ditemukan di root proyek.");
    process.exit(1);
  }
  fs.copyFileSync(indexSrc, path.join(distDir, "index.html"));
  console.log("[OK] Tersalin: index.html -> dist/index.html");

  // 2. Pastikan folder aset dasar tersedia lalu salin ke dist/assets
  const assetSubdirs = ["css", "js", "images", "documents"];
  assetSubdirs.forEach((sub) => ensureDir(path.join(rootDir, "assets", sub)));

  const assetsSrc = path.join(rootDir, "assets");
  const assetsDest = path.join(distDir, "assets");
  fs.cpSync(assetsSrc, assetsDest, { recursive: true });
  console.log("[OK] Tersalin: assets/ -> dist/assets/");

  // 3. Verifikasi hasil build
  const requiredOutputs = [
    path.join(distDir, "index.html"),
    path.join(distDir, "assets", "css", "styles.css"),
    path.join(distDir, "assets", "js", "vendor", "p5.min.js"),
    path.join(distDir, "assets", "js", "p5-background.js"),
  ];

  const missing = requiredOutputs.filter(
    (filePath) => !fs.existsSync(filePath),
  );
  if (missing.length > 0) {
    console.error("[ERROR] Output build tidak lengkap:", missing);
    process.exit(1);
  }

  console.log("\n[SUCCESS] Production build di folder 'dist/' siap digunakan.");
}

if (vendorOnly) {
  syncP5();
} else {
  buildDist();
}
