#!/bin/sh
# Rebuild public/index.html from its parts (shell + data + app script).
cd "$(dirname "$0")" && python3 - <<'PY'
s=open("src/shell.html").read()
s=s.replace('/*DATA*/',open("src/data.js").read()+'\n'+open("src/places.js").read()).replace('<script src="app.js"></script>','<script>\n'+open("src/app.js").read()+'\n'+open("src/extras.js").read()+'\n'+open("src/tour.js").read()+'\n'+open("src/boot.js").read()+'\n</script>')
open("public/index.html","w").write(s)
PY
