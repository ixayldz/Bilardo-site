import fs from "node:fs";
const repo = process.env.GITHUB_REPOSITORY;
if (!repo) throw Error("GITHUB_REPOSITORY eksik");
const name = "Bilardo-Windows.zip";
const config = JSON.parse(fs.readFileSync("public/bilardo.json","utf8"));
if (config.server && !/^https:\/\/[\w.-]+(:\d+)?\/?$/.test(config.server)) throw Error("Sunucu için HTTPS kök adresi gerekiyor");
const response = await fetch("https://api.github.com/repos/" + repo + "/releases/latest", {
  headers: { Authorization: "Bearer " + process.env.GH_TOKEN, Accept: "application/vnd.github+json" }
});
if (!response.ok && response.status !== 404) throw Error("Sürüm bilgisi okunamadı " + response.status);
const asset = response.ok && (await response.json()).assets.find(a => a.name === name && a.state === "uploaded");
config.download = asset ? "https://github.com/"+repo+"/releases/latest/download/"+name : "";
config.bytes = asset ? asset.size : 0;
fs.writeFileSync("public/bilardo.json", JSON.stringify(config));
