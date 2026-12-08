CURRENT_TIME := datetime("%Y-%m-%d %H:%M:%S")

discover: clean_assets
  bun ./project-discovery/main.ts
  
clean_assets:
  if [ -d "./src/public/assets" ]; then rm -r "./src/public/assets"; fi

build: discover build_existing

build_existing:
  NODE_ENV=production bun run build

update: build
  git add .
  git commit -m "{{CURRENT_TIME}} - update project status"
  git push