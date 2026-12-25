/**
 * Erneuert bestehende Infografik-Beiträge in Cloudinary: neues Bild, neuer Text,
 * gleicher Slug und gleiches Veröffentlichungsdatum. Legt nichts neu an und
 * löscht nichts; das alte Bild bleibt in Cloudinary liegen.
 *
 * Die Zugangsdaten stehen nur in der .env auf dem Server. Deshalb gibt dieses
 * Skript ein eigenständiges Programm samt Daten aus, das dort läuft:
 *
 *   node scripts/infografiken-hochladen.mjs [--nur=<slug>,…] [--schreiben] > programm.mjs
 *   ssh <server> 'node --env-file=/srv/bruttonetto/app/.env --input-type=module -' < programm.mjs
 *
 * Ohne --schreiben zeigt das Programm nur, was es ändern würde. Vorher sichern.
 * Sichtbar wird die Änderung nach höchstens einer Stunde (Cache-Tag "posts") oder
 * sofort mit dem nächsten Deploy ("prebuild" leert dafür den mitkopierten
 * Fetch-Cache). Parameter wie in lib/postsStore.ts.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "marketing", "infografiken");
const nur = process.argv.find((a) => a.startsWith("--nur="))?.slice(6).split(",");
const schreiben = process.argv.includes("--schreiben");

const daten = JSON.parse(fs.readFileSync(path.join(DIR, "posts.json"), "utf8"))
  .filter((p) => !nur || nur.includes(p.slug))
  .map((p) => ({ ...p, png: fs.readFileSync(path.join(DIR, `${p.nr}-${p.slug}.png`)).toString("base64") }));
if (!daten.length || (nur && daten.length !== nur.length)) throw new Error("Unbekannter Slug in --nur");

async function programm(DATEN, SCHREIBEN) {
  const crypto = await import("node:crypto");
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  const api = `https://api.cloudinary.com/v1_1/${cloud}`;

  const senden = async (url, params, datei, name) => {
    const alle = { ...params, timestamp: Math.floor(Date.now() / 1000) };
    const text = Object.keys(alle).sort().map((k) => `${k}=${alle[k]}`).join("&");
    const form = new FormData();
    for (const [k, v] of Object.entries(alle)) form.append(k, String(v));
    form.append("api_key", key);
    form.append("signature", crypto.createHash("sha1").update(text + secret).digest("hex"));
    form.append("file", datei, name);
    const res = await fetch(url, { method: "POST", body: form });
    const antwort = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`${res.status} ${antwort.error?.message ?? ""}`);
    return antwort;
  };

  const liste = await fetch(`${api}/resources/raw/tags/site_post?max_results=500`, {
    headers: { Authorization: "Basic " + Buffer.from(`${key}:${secret}`).toString("base64") },
  });
  if (!liste.ok) throw new Error(`Liste: ${liste.status}`);
  const { resources } = await liste.json();

  for (const d of DATEN) {
    const r = resources.find((x) => x.public_id === `posts/${d.slug}.json`);
    if (!r) throw new Error(`${d.slug}: Beitrag gibt es nicht`);
    const alt = await (await fetch(`https://res.cloudinary.com/${cloud}/raw/upload/v${r.version}/${r.public_id}`)).json();
    if (alt.slug !== d.slug || !alt.publishedAt) throw new Error(`${d.slug}: alter Beitrag unlesbar`);
    if (!SCHREIBEN) {
      console.log(`${d.slug}: würde ersetzen (Stand ${alt.updatedAt}, Bild ${alt.image.id})`);
      continue;
    }
    const bild = await senden(
      `${api}/image/upload`,
      {
        allowed_formats: "jpg,jpeg,png,webp,avif,heic,heif",
        eager: ["c_fill,g_auto,w_600,h_600,q_auto,f_webp", "c_pad,b_auto,w_600,h_750,q_auto,f_webp", "c_limit,w_1200,h_1800,q_auto,f_webp", "c_limit,w_1200,h_1200,q_auto,f_jpg"].join("|"),
        public_id: `posts/img-${crypto.randomBytes(12).toString("base64url")}`,
        tags: "site_post_image",
        transformation: "c_limit,w_2400,h_3600",
      },
      new Blob([Buffer.from(d.png, "base64")], { type: "image/png" }),
      "bild.png",
    );
    const post = {
      slug: d.slug,
      title: d.title,
      description: d.description,
      category: d.category,
      body: d.body,
      facts: d.facts,
      calculator: d.calculator,
      image: { id: bild.public_id, version: bild.version, width: bild.width, height: bild.height, alt: d.alt },
      publishedAt: alt.publishedAt,
      updatedAt: new Date().toISOString(),
    };
    const json = await senden(
      `${api}/raw/upload`,
      { invalidate: "true", overwrite: "true", public_id: `posts/${d.slug}.json`, tags: "site_post" },
      new Blob([JSON.stringify(post)], { type: "application/json" }),
      "post.json",
    );
    console.log(`✓ ${d.slug}: Bild ${bild.public_id} ${bild.width}×${bild.height}, Text v${json.version}`);
  }
}

process.stdout.write(`await (${programm.toString()})(${JSON.stringify(daten)}, ${schreiben});\n`);
