// 把构建产物同步到 public/apk/，并回写版本信息到 version.json
// 用法：npm run apk:sync
import { copyFileSync, statSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "android/app/build/outputs/apk/release/app-release.apk");
const targetDir = join(root, "public/apk");
const target = join(targetDir, "app-release.apk");
const metaPath = join(targetDir, "version.json");

if (!existsSync(source)) {
  console.error(`未找到构建产物：${source}`);
  console.error("请先执行：cd android && gradle assembleRelease");
  process.exit(1);
}

mkdirSync(targetDir, { recursive: true });
copyFileSync(source, target);

const size = statSync(target).size;
const meta = JSON.parse(readFileSync(metaPath, "utf8"));
meta.size = size;
writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`, "utf8");

console.log(`已同步 app-release.apk（${(size / 1024 / 1024).toFixed(2)} MB）`);
console.log(`版本：v${meta.versionName} (code ${meta.versionCode})，发布于 ${meta.releasedAt}`);
