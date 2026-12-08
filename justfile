CURRENT_TIME := datetime("%Y-%m-%d %H:%M:%S")

discover: clean_assets
  bun ./project-discovery/main.ts
  
clean_assets:
  if [ -d "./src/public/assets" ]; then rm -r "./src/public/assets"; fi

update_assets:
  mkdir -p ./docs
  if [ -d "./docs/assets" ]; then rm -r "./docs/assets"; fi
  bun src/main.tsx
  cp -r ./src/assets ./docs

build: discover build_existing

build_existing:
  NODE_ENV=production bun run build

why: update_assets
  echo hi
  
update: update_assets
  git add .
  git commit -m "{{CURRENT_TIME}} - update project status"
  git push