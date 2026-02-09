$ErrorActionPreference = 'Stop'

Write-Host '--- Cleaning install artifacts ---'
if (Test-Path 'node_modules') { Remove-Item -Recurse -Force 'node_modules' }
if (Test-Path 'package-lock.json') { Remove-Item -Force 'package-lock.json' }

Write-Host '--- Installing dependencies ---'
npm install

Write-Host '--- Verifying Expo version ---'
node -p "require('expo/package.json').version"

Write-Host '--- Starting Expo (clear cache) ---'
npx expo start -c
