const https = require("https");
const fs = require("fs");
const path = require("path");

const BASE = "https://github.com/justadudewhohacks/face-api.js/raw/master/weights/";
const MODELS_DIR = path.join(__dirname, "public", "models");

const files = [
  "ssd_mobilenetv1_model-weights_manifest.json",
  "ssd_mobilenetv1_model-shard1",
  "ssd_mobilenetv1_model-shard2",
  "face_landmark_68_model-weights_manifest.json",
  "face_landmark_68_model-shard1",
  "face_recognition_model-weights_manifest.json",
  "face_recognition_model-shard1",
  "face_recognition_model-shard2",
];

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    function get(u) {
      https.get(u, (res) => {
        if (res.statusCode === 302 || res.statusCode === 301) {
          return get(res.headers.location);
        }
        res.pipe(file);
        file.on("finish", () => { file.close(); resolve(); });
      }).on("error", reject);
    }
    get(url);
  });
}

(async () => {
  for (const f of files) {
    const dest = path.join(MODELS_DIR, f);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) {
      console.log(`✅ Already exists: ${f}`);
      continue;
    }
    process.stdout.write(`⬇️  Downloading ${f}...`);
    await download(BASE + f, dest);
    console.log(` done (${(fs.statSync(dest).size / 1024).toFixed(0)} KB)`);
  }
  console.log("\n✅ All models downloaded!");
})();
