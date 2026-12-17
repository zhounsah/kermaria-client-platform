import fs from "node:fs";
import { randomBytes, createCipheriv } from "node:crypto";
import { resolve, join } from "node:path";
const [privateDir, contentDir, stagedInput] = process.argv.slice(2);
if (!privateDir || !contentDir) throw Error("Two external folders required");
const secret = resolve(privateDir),
  source = resolve(contentDir);
const repo = fs.realpathSync("../..").toLowerCase();
if (
  [secret, source].some((path) =>
    fs.realpathSync(path).toLowerCase().startsWith(repo),
  ) ||
  secret === source
)
  throw Error("Use two separate folders outside Git");
const input = JSON.parse(
  fs
    .readFileSync(stagedInput || join(secret, "extraits.json"), "utf8")
    .replace(/^\uFEFF/, ""),
);
if (
  !Array.isArray(input) ||
  !input.length ||
  input.some(
    (item) =>
      (item.id !== undefined && !/^[a-z0-9-]+$/.test(item.id)) ||
      !item.title ||
      !item.source ||
      !item.rows?.length ||
      item.rows.some(
        (row) =>
          row.length !== 4 || row.some((value) => typeof value !== "string"),
      ),
  )
)
  throw Error("Unexpected collection");
const keyFile = join(secret, "Cle-jury.txt");
if (!fs.existsSync(keyFile))
  fs.writeFileSync(keyFile, randomBytes(32).toString("base64url"), {
    flag: "wx",
    mode: 0o600,
  });
const key = Buffer.from(fs.readFileSync(keyFile, "utf8").trim(), "base64url");
if (key.length !== 32) throw Error("Check key length");
const iv = randomBytes(12),
  cipher = createCipheriv("aes-256-gcm", key, iv);
const ct = Buffer.concat([
  iv,
  cipher.update(JSON.stringify(input), "utf8"),
  cipher.final(),
  cipher.getAuthTag(),
]);
fs.writeFileSync(join(source, "jury.enc"), ct.toString("base64"));
console.log(input.length, "extraits chiffrés");
