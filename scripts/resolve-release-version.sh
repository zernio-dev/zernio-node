RELEASE_PACKAGE=${RELEASE_PACKAGE:-@zernio/node}

npm_version_of() {
  { npm view "$RELEASE_PACKAGE$1" version 2>/dev/null || true; } | tail -n1
}

is_published() {
  [ "$(npm_version_of "@$1")" = "$1" ]
}

next_patch() {
  local major minor patch
  IFS=. read -r major minor patch <<< "$1"
  echo "$major.$minor.$((patch + 1))"
}

next_minor() {
  local major minor patch
  IFS=. read -r major minor patch <<< "$1"
  echo "$major.$((minor + 1)).0"
}

highest_version() {
  printf '%s\n' "$@" | { grep -E '^[0-9]+\.[0-9]+\.[0-9]+$' || true; } | sort -V | tail -n1
}

bump_version() {
  if [ "$2" = "minor" ]; then
    next_minor "$1"
  else
    next_patch "$1"
  fi
}

resolve_release_version() {
  local committed=$1 latest_tag=$2 bump=$3
  local released candidate
  released=$(highest_version "$latest_tag" "$(npm_version_of "")")
  if [ -n "$released" ]; then
    candidate=$(highest_version "$committed" "$(bump_version "$released" "$bump")")
  else
    candidate=$(bump_version "$committed" "$bump")
  fi
  local attempts=0
  while [ "$attempts" -lt 100 ] && is_published "$candidate"; do
    candidate=$(next_patch "$candidate")
    attempts=$((attempts + 1))
  done
  echo "$candidate"
}
