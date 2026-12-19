import fs from "node:fs";
import { randomBytes } from "node:crypto";
import { parseEnv } from "node:util";
function init(file, replace = (s) => s) {
  if (!fs.existsSync(file))
    fs.writeFileSync(
      file,
      replace(
        fs
          .readFileSync(file + ".example", "utf8")
          .replace(/=$/gm, () => "=" + randomBytes(48).toString("hex")),
      ),
      { flag: "wx" },
    );
  return parseEnv(fs.readFileSync(file, "utf8"));
}
const env = init(".env");
init("backend/.env", (s) =>
  s
    .replace("APP_PASS", env.APP_PASSWORD)
    .replace("TEST_PASS", env.TEST_PASSWORD),
);
