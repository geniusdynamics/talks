import { execSync } from "child_process";
import { readdirSync, existsSync, statSync } from "fs";
import { resolve } from "path";

const talksDir = resolve(process.cwd(), "talks");

if (!existsSync(talksDir)) {
  console.error("❌ No talks/ directory found");
  process.exit(1);
}

const talks = readdirSync(talksDir).filter((name) => {
  const fullPath = resolve(talksDir, name);
  return (
    statSync(fullPath).isDirectory() &&
    existsSync(resolve(fullPath, "slides.md"))
  );
});

if (talks.length === 0) {
  console.warn("⚠️  No talks found (looking for talks/<name>/slides.md)");
  process.exit(0);
}

console.log(`\n🎯 Found ${talks.length} talk(s): ${talks.join(", ")}\n`);

let failed = [];

for (const talk of talks) {
  const slidesFile = resolve(talksDir, talk, "slides.md");
  const outDir = resolve(process.cwd(), "public", "talks", talk);
  const base = `/talks/${talk}/`;

  console.log(`\n📊 Building: ${talk}`);
  console.log(`   base: ${base}`);
  console.log(`   out:  public/talks/${talk}`);

  try {
    execSync(
      `pnpm slidev build "${slidesFile}" --base "${base}" --out "${outDir}" `,
      { stdio: "inherit" },
    );
    console.log(`✅ Done: ${talk}`);
  } catch (err) {
    console.error(`❌ Failed: ${talk}`);
    failed.push(talk);
  }
}

if (failed.length > 0) {
  console.error(`\n❌ These talks failed to build: ${failed.join(", ")}`);
  process.exit(1);
}

console.log(`\n🎉 All talks built successfully!`);
