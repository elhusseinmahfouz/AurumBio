# Validation notes

- Production compilation passed with TypeScript and Vite on Node 24.
- SHA-256 matched all 91 original research files (90 assets and data.js) in public, dist and responses from the local Node server. The four original presentation and documentation files remain in original.zip alongside the research files.
- The PDB C-alpha residue number sets agree with the saved coordinate arrays across all seven chains. All mapped sites are present. No new measurements, structures, sequences or inferred missing results were added.
- Chromium checks covered dataset filters, BLAST sorting and searching, the alignment highlight, identity comparison, tree, property selection, domain expansion, secondary structure, map controls, molecular representations and presentation navigation. The WebGL-disabled check used the supplied PyMOL image.
- Viewports checked included 360, 390, 768, 1024, 1366 and 1920 pixels wide. Browser testing used Linux Chromium, including software WebGL. The Windows command wrapper, physical classroom projector, Safari and external research websites were not independently tested.
- The Vercel instructions are supplied for deployment. No public deployment was made.
