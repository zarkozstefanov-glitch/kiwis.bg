#!/usr/bin/env bash
# Builds the deployable site into dist/.
# Only files listed here are published — everything else (sources, scripts, docs, .git, .github) stays out.
set -euo pipefail

cd "$(dirname "$0")/.."

OUT=dist
# cache-busting key = hash of the actual CSS/JS, so any change reaches visitors immediately
VERSION="$(cat css/*.css js/*.js | shasum | cut -c1-8)"

rm -rf "$OUT"
mkdir -p "$OUT"

cp index.html menu.html 404.html privacy.html "$OUT/"
cp .htaccess robots.txt llms.txt site.webmanifest "$OUT/"
cp favicon.ico favicon-32.png apple-touch-icon.png "$OUT/"
cp -R css js images fonts blog api admin "$OUT/" && cp sw.js "$OUT/"
find "$OUT" -name ".DS_Store" -delete
python3 -B -I scripts/gen/seo.py "$OUT"
HTML=("$OUT"/*.html "$OUT"/blog/*.html "$OUT"/en/*.html "$OUT"/en/blog/*.html)

# Cache-busting: CSS/JS are cached for a year, so every deploy gets a new ?v=
for f in "${HTML[@]}"; do
  sed -i.bak -E "s#(href|src)=\"(/?)(css|js)/([a-z0-9_-]+)\.(css|js)\"#\1=\"\2\3/\4.\5?v=${VERSION}\"#g" "$f"
  rm "$f.bak"
done
# Cache-busting for images (cached 30 days): ?v=<content hash> on every images/... URL
python3 -I scripts/build/imgver.py "$OUT"
sed -i.bak "s#__V__#${VERSION}-$(date +%s)#" "$OUT/sw.js" && rm "$OUT/sw.js.bak"

# --- Checks -----------------------------------------------------------------
fail=0

# Every local asset referenced from HTML/CSS/manifest must exist in dist/
refs=$(grep -hoE ' (src|href)="[^"]+"' "${HTML[@]}" | sed -E 's/^ [a-z]+="//; s/"$//')
refs+=$'\n'$(grep -hoE '(srcset|imagesrcset)="[^"]+"' "${HTML[@]}" \
         | sed -E 's/^[a-z]+="//; s/"$//' | tr ',' '\n' | awk '{print $1}')
refs+=$'\n'$( (grep -hoE 'url\([^)]+\)' "$OUT"/css/*.css || true) | sed -E "s/url\(['\"]?//; s/['\"]?\)$//")
refs+=$'\n'$(grep -hoE '"src": *"[^"]+"' "$OUT/site.webmanifest" | sed -E 's/.*"(\/[^"]+)"$/\1/')
while read -r ref; do
  [[ -z "$ref" || "$ref" =~ ^(https?:|tel:|mailto:|#|data:) ]] && continue
  path="${ref%%[?#]*}"
  path="${path#/}"
  [[ -z "$path" ]] && continue
  if [[ ! -e "$OUT/$path" && ! -e "$OUT/$path.html" ]]; then
    echo "Missing asset: $ref"; fail=1
  fi
done <<< "$refs"

# CSS must be well-formed: one unclosed brace silently drops every rule after it
for f in "$OUT"/css/*.css; do
  o=$(tr -cd '{' < "$f" | wc -c); c=$(tr -cd '}' < "$f" | wc -c)
  if [[ "$o" -ne "$c" ]]; then echo "Unbalanced braces in $f ({=$o }=$c)"; fail=1; fi
done

# No development leftovers or insecure URLs
if grep -rnE 'localhost|127\.0\.0\.1|/Users/|C:\\|http://' "$OUT" --include='*.html' --include='*.css' --include='*.js' --include='*.txt' --include='*.xml' --include='*.webmanifest' \
     | grep -v 'http://www.sitemaps.org\|http://www.google.com/schemas\|http://www.w3.org'; then
  echo "Found development paths or http:// URLs (see above)"; fail=1
fi
if grep -rn 'console\.log' "$OUT"/js; then
  echo "console.log left in production JS"; fail=1
fi
if find "$OUT" -name '.env*' -o -name '*.md' -o -name '*.map' -o -name '*.py' | grep -q .; then
  echo "Internal files found in dist/"; fail=1
fi

[[ $fail -eq 0 ]] || { echo "Build checks FAILED"; exit 1; }
python3 -B -I scripts/build/check_seo.py "$OUT"

echo "Build OK (version ${VERSION}): $(find "$OUT" -type f | wc -l | tr -d ' ') files, $(du -sh "$OUT" | cut -f1)"
