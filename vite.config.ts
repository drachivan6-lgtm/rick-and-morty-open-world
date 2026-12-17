import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: { outDir: 'docs', emptyOutDir: true, license: { fileName: 'THIRD-PARTY-NOTICES.md' } },
  plugins: [
    {
      name: 'social-preview-urls',
      apply: 'build',
      transformIndexHtml(html) {
        const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
        if (!host) return html
        // Vite resolves the image placeholders to root-relative paths after this hook.
        const origin = new URL(`https://${host}`).origin
        return html.replace(/(?:property="og:(?:url|image)"|name="twitter:image") content="/g, `$&${origin}`)
      },
    },
    {
      name: 'game-and-font-licenses',
      apply: 'build',
      generateBundle() {
        // Vite's dependency report covers bundled JS but skips CSS-only fonts.
        const notices = [
          'The Garage — original source code only. Artwork, models and third-party rights are excluded.',
          readFileSync('LICENSE', 'utf8'),
          ...['barlow-condensed', 'ibm-plex-mono'].map(name =>
            readFileSync(`node_modules/@fontsource/${name}/LICENSE`, 'utf8'),
          ),
        ]
        this.emitFile({ type: 'asset', fileName: 'LICENSE.txt', source: notices.join('\n\n') })
      },
    },
  ],
})
