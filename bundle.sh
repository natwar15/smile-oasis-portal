#!/bin/bash
# Bundle dist into a single HTML file
CSS=$(cat dist/assets/index-Curjo9oL.css)
JS=$(cat dist/assets/index-COuSi_cn.js)

cat > bundle.html << HTMLEOF
<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🦷</text></svg>" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Smile Oasis Self-Care</title>
<style>
${CSS}
</style>
</head>
<body>
<div id="root"></div>
<script type="module">
${JS}
</script>
</body>
</html>
HTMLEOF
echo "Bundle created: $(wc -c < bundle.html) bytes"
