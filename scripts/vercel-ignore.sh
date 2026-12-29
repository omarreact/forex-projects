#!/usr/bin/env bash
# Vercel "Ignored Build Step" for the four forex sites.
# Each Vercel project runs:  bash scripts/vercel-ignore.sh <site-slug>
# Exit 0 = skip the build, exit 1 = build.
# A site builds only when a file that affects it changed since its last deployment.
# When that cannot be worked out (first deployment, unknown commit), it builds.
set -u
site="${1:-}"
prev="${VERCEL_GIT_PREVIOUS_SHA:-}"
[ -z "$site" ] && exit 1
[ -z "$prev" ] && exit 1
git cat-file -e "$prev^{commit}" 2>/dev/null || exit 1

# Shared by every site: the builder, shared layout helpers, the brand layer
# (minus files that belong to greylabelbroker.com only) and the repo config.
common=(
  scripts/build-site.js scripts/layouts/shared.js scripts/layouts/plan.js
  scripts/brand ':!scripts/brand/*glb*'
  scripts/layouts/icons.js scripts/layouts/home-kit.js
  package.json package-lock.json vercel.json
)

case "$site" in
  greylabelbroker-com)
    # Its own design files live in scripts/brand too, so it takes the whole folder (no exclusion).
    paths=(sites/greylabelbroker-com scripts/layouts/kovra.js scripts/layouts/kovra-mega.js
           scripts/layouts/kovra-post.js scripts/layouts/home-glb.js scripts/brand shared/photos
           scripts/build-site.js scripts/layouts/shared.js scripts/layouts/plan.js
           package.json package-lock.json vercel.json) ;;
  greylabelforex-org)        paths=(sites/greylabelforex-org scripts/layouts/sinora.js scripts/layouts/glf-inner.js scripts/layouts/glf-panels.js scripts/layouts/glf-photos.js scripts/layouts/glf-mega.js scripts/layouts/home-glf.js "${common[@]}") ;;
  forexbrokertech-net)       paths=(sites/forexbrokertech-net scripts/layouts/introx.js scripts/layouts/fbt-mega.js scripts/layouts/fbt-inner.js scripts/layouts/fbt-photos.js shared/photos scripts/layouts/fbt-scene.js scripts/layouts/fbt-slider.js scripts/layouts/home-fbt.js "${common[@]}") ;;
  forexbrokertechnology-com) paths=(sites/forexbrokertechnology-com scripts/layouts/fundoro.js scripts/layouts/fbtc-mega.js scripts/layouts/home-fbtc.js
           scripts/layouts/inner-fbtc.js scripts/layouts/draw-fbtc.js "${common[@]}") ;;
  *) exit 1 ;;
esac

if git diff --quiet "$prev" HEAD -- "${paths[@]}"; then
  echo "No changes for $site since $prev: skipping the build."
  exit 0
fi
echo "Changes for $site since $prev: building."
exit 1
