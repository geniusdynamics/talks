import { existsSync, readdirSync, statSync } from "fs";
import { resolve } from "path";
interface Talk {
  slug: string;
  title: string;
  info: string;
  theme: string;
  background: string | null;
  slideCount: number;
  lastUpdated: string;
  buildPath: string;
}
const talksDir = resolve(process.cwd(), "public", "talks");
export default defineEventHandler((event) => {
  const talks = readdirSync(talksDir).filter((name) => {
    const fullPath = resolve(talksDir, name);
    return statSync(fullPath).isDirectory();
  });
  console.log(talks);
  const allTalks: Talk[] = [];
  for (const talk of talks) {
    const stat = statSync(resolve(talksDir, talk));
    allTalks.push({
      slug: `/talks/${talk}`,
      title: talk,
      info: talk,
      theme: "bricks",
      background: null,
      slideCount: 0,
      lastUpdated: stat.mtime.toDateString(),
      buildPath: `/talks/${talk}`,
    });
  }
  return allTalks;
});
