# Ostium · independent training studio
Adapted from https://github.com/tm2525/hilum by tm2525. New studio, software renderer, measurement, navigation and study features. Original documentation and acknowledgements follow.

# Hilum

3D surgical anatomy of the heart and lungs for iPad and computer: dissection layers, 130 step-by-step operations with set-up, method, kit, risks, checks and finish, a beating heart with diseases, blood flow and pressures, left ventricular size (LVIDd, LVIDs, LVEDV, LVESV) for each stage of valve disease, viva cases, step drills, simulated echo, two real CT scans with the patient's anatomy in 3D, ventricular septal defect and rupture after infarction, open and keyhole operating views, side-by-side pictures of the same target by VATS, robot and open surgery and through a sternotomy or a small incision, embryology, lung subsegments and sliders that reshape the heart.

Open `index.html` from a web server or GitHub Pages. Opening the file directly from a folder does not work, because the browser blocks the model files.

Study aid only. Not for diagnosis, planning or treatment.

## Sections
Add one of these to the address: `#explore`, `#operations`, `#theatre`, `#compare`, `#scan`, `#learn`, `#measure`, `#review`.

## Sources
In the operations, variants, tours, Theatre, Compare, the beating heart and the sliders, the small number after a line leads to its source: a book page, paper or guideline. The wording is original. The text has not been checked by a surgeon.

## Credits
- Meshes: BodyParts3D, © The Database Center for Life Science, CC BY 4.0. Simplified, re-segmented and extended.
- Sample CTs: "CTACardio" and "CTChest" from the 3D Slicer sample data. All or portions of this licensed product (such portions are the "Software") have been obtained under license from The Brigham and Women's Hospital, Inc. and are subject to the terms and conditions in `LICENSE-3DSlicer-sample-scan.txt`. Changed for this app: cropped, reduced to 8 bits, compressed, labels added.
- Patient anatomy outlined with TotalSegmentator 2, open tasks "total" and "lung_vessels" (Apache License 2.0). Wasserthal J, et al. Radiology: Artificial Intelligence 2023, doi 10.1148/ryai.230024. Run with nnU-Net (Apache License 2.0), Isensee F, et al. Nature Methods 2021. Chambers, coronary arteries, calcium and nodules: methods written for this app. The 3D Slicer licence applies to these shapes too.
- three.js, MIT licence.

## Ostium 6
Start with Case prep for comparative model views, the reference CT region and a rehearsal question. The chapters use PDF page indices. Reading links are contextual. Reference tags are carried from the source lessons and are not independent verification.

Under Rehearsal & risk map, tap a visible surface to place points. Marks remain in model coordinates and are drawn through overlying tissue. They do not track subsequent deformation. Clear and re-place them after moving tissue. Perimeter and vector area use straight chords, not geodesics. Tissue displacement is a local mesh approximation and does not model forces, perfusion, material properties or repair durability. Removing a structure hides a mesh. The new chordal classes and bridge are schematic overlays. Normal and operative images may use different viewpoints. Risk highlights are selective and cannot determine clearance. Scans are separate teaching examples.

Viva grades are self-assessments. A missed question returns after ten minutes, developing after a day and recalled after at least three days. Progress, notes and saved studies use local browser storage. Do not enter identifiable information. Refresh the offline download to include this release.

## Ostium 7 · reconstruction
The reconstruction page has two new parametric valve models. Positions, dimensions, colour, movements and simulated defects are illustrative. The repair sheet uses a preset seam and iterative distance constraints. No forces, clinical probabilities or outcomes are estimated.

The CT volume lab can build a triangular surface from an active binary mask. A worker extracts exposed voxel faces in the volume's physical coordinate system, then optionally applies alternating smoothing passes. The origin for exported coordinates is the scan centre. Masks can be discontinuous or truncated and can have non-manifold boundaries. Check all three planes. The STL carries only active geometry, without retained comparison layers or original DICOM metadata. Geometry may itself be sensitive. Use de-identified teaching data only. No uploads are required.

The four revised lesson summaries cover posterior root enlargement, papillary support, right upper lobe venous drainage and right S6 venous anatomy. The label “page located” means a text-bearing PDF page was found. It does not imply verification, expert approval or clinical currency. Update the offline copy after a new release.

## Skills lab
Open skills.html to explore three schematic 3D motion studies, the TOE reference, linked pathological anatomy and the exposure review register. The 28 TOE views link to their sources. Use only de-identified teaching data cleared for local use. Clinical clips are not included. A video or DICOM ultrasound file is decoded locally and released on clearing or leaving the module. Displayed nominal frame rates are not guaranteed playback rates. CT examples are separate subjects. The comparison gallery uses selected atlas geometry. Perspective mode uses a virtual camera and simplified clipping. Refinement subdivides selected surfaces with bounded curvature and does not establish anatomical accuracy. Incisions, traction and motion use illustrative geometry. None model tissue failure, flow or patient-specific device fit. Local notes are for tracking readings and flags, not credentialled approval. Independent specialist review is outstanding.
