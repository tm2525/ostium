# Ostium · Cardiothoracic Studio

[Launch Ostium](https://ostium-ct-studio-26.fastcrown16384.chatgpt.site) · [TOE atlas](https://ostium-ct-studio-26.fastcrown16384.chatgpt.site/skills.html#echo)

Independent v11 snapshot of the private hosted teaching app. Based on [Hilum](https://github.com/tm2525/hilum). No automatic synchronisation with either site.

Run `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist` and open http://localhost:8000/. Run `node echo-check.mjs` and `node v10-check.mjs` with Node 24.

The 28 animated TOE diagrams are schematics. Clinical footage is linked separately. The models have not undergone independent clinical validation. For education only. See [credits](dist/README.md) and [sample scan licence](dist/LICENSE-3DSlicer-sample-scan.txt).
