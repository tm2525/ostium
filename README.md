# Ostium · Cardiothoracic Studio

[Open Ostium](https://tm2525.github.io/ostium/) · [Surgical lab](https://tm2525.github.io/ostium/lab12.html#cases/0) · [TOE planes](https://tm2525.github.io/ostium/lab12.html#toe/0) · [Compare](https://tm2525.github.io/ostium/lab12.html#pair) · [Review register](https://tm2525.github.io/ostium/audit.html)

Ostium v12 is an independent educational atlas adapted from [Hilum](https://github.com/tm2525/hilum). The GitHub Pages deployment serves the root of gh-pages. Source files are in dist on main. These branches are maintained separately.

## Studying with the lab

- Explore 28 approximate imaging planes. A plane in model coordinates generates both the overlay and section contours. Mint indicates a target and gold identifies a selected contour. Plane rotation and sweep are relative to the selected preset. The schematic animation has its own geometry. No acoustic simulation or measured probe registration is implied.
- Use 21 focused cases to practise anatomical orientation. Rotate the left view to match the baseline camera. Try a slit or a small retraction and undo it. No biological tissue response, safety margin, vessel flow or validated robotic port geometry is predicted.
- Clinical examples are linked to their publishers. Some are related cases, stills or access-restricted. Compare approved de-identified videos locally by relative duration. Do not import identifiable records.
- Review references and export notes for operative steps, rehearsals and TOE views. Recording a source does not verify that it supports every claim. The register is stored in the browser.

For education only. Independent anatomical, clinical and technical review remains outstanding. See [credits](dist/README.md) and [sample scan licence](dist/LICENSE-3DSlicer-sample-scan.txt).

## Run and check

Use `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist` from the repository root and open http://localhost:8000/. With Node 24 run `node check12.mjs`, `node echo-check.mjs` and `node v10-check.mjs`. These tests check software behaviour with simulated DOM inputs, not clinical accuracy or device compatibility.
