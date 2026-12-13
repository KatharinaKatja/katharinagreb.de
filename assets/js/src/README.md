# hero3d

Quelle für `assets/js/hero3d.min.js` (3D-Hintergrund der Startseite, three.js 0.187.0, lokal gebündelt).

Neu bauen:

    npm i three@0.187.0 esbuild
    npx esbuild hero3d.src.js --bundle --minify --format=iife --target=es2018 --legal-comments=eof --outfile=../hero3d.min.js
