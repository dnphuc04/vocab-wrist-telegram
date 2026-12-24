$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
New-Item -ItemType Directory -Force dist/remnote | Out-Null
npm run check
if ($LASTEXITCODE -ne 0) { throw 'Plugin type check failed' }
npx esbuild remnote/index.ts --bundle --platform=browser --format=iife --outfile=dist/remnote/index-sandbox.js
if ($LASTEXITCODE -ne 0) { throw 'Plugin build failed' }
Copy-Item dist/remnote/index-sandbox.js dist/remnote/index.js -Force
Copy-Item remnote/manifest.json,remnote/index.html,README.md dist/remnote -Force
Compress-Archive -Path dist/remnote/* -DestinationPath PluginZip.zip -Force
