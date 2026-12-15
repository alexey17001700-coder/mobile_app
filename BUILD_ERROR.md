# BUILD ERROR

Прогон: 49610977047 · коммит: c15c6f5dde42d710c3f4af512c8a294ef3b89e4d

```

> mobile-app@0.1.0 build
> vite build

[36mvite v5.4.21 [32mbuilding for production...[36m[39m
transforming...
[32m✓[39m 2 modules transformed.
[31mx[39m Build failed in 40ms
[31merror during build:
[31m[vite:build-import-analysis] [plugin vite:build-import-analysis] src/main.js (17:21): Failed to parse source for import analysis because the content contains invalid JS syntax. If you are using JSX, make sure to name the file with the .jsx or .tsx extension.[31m
file: [36m/home/runner/work/mobile_app/mobile_app/src/main.js:17:21[31m
[33m
15:   <React.StrictMode>
16:     <App />
17:   </React.StrictMode>
                         ^
18: )
[31m
    at getRollupError (file:///home/runner/work/mobile_app/mobile_app/node_modules/rollup/dist/es/shared/parseAst.js:356:41)
    at error (file:///home/runner/work/mobile_app/mobile_app/node_modules/rollup/dist/es/shared/parseAst.js:352:42)
    at Object.error (file:///home/runner/work/mobile_app/mobile_app/node_modules/rollup/dist/es/shared/node-entry.js:24581:20)
    at Object.error (file:///home/runner/work/mobile_app/mobile_app/node_modules/rollup/dist/es/shared/node-entry.js:23607:42)
    at Object.transform (file:///home/runner/work/mobile_app/mobile_app/node_modules/vite/dist/node/chunks/dep-BK3b2jBa.js:64913:14)[39m
```
