import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  target: 'es2020',
  bundle: true,
  clean: true,
  sourcemap: true,
  dts: true
})
