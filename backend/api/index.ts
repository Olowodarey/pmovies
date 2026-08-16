// Vercel serverless function entry.
//
// This file is intentionally tiny: it re-exports the handler that `nest build`
// already compiled into dist/. We must NOT import the NestJS source (../src)
// here, because Vercel compiles this file with esbuild, which does not emit the
// `emitDecoratorMetadata` that NestJS dependency injection relies on. Importing
// the pre-compiled dist output (built with tsc via `nest build`) keeps that
// metadata intact. See vercel.json for the build command and routing.
export { default } from '../dist/src/serverless';
