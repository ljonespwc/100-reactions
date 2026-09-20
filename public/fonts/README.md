# Homepage font trial

Self-hosted Latin variable WOFF2 files from Fontsource 5.3.0:

- `@fontsource-variable/inter`: Inter, normal, weights 100–900.
- `@fontsource-variable/source-serif-4`: Source Serif 4, italic, weights 200–900.

Both are distributed under the SIL Open Font License; original licenses are
included here. The homepage uses Inter for interface text and Source Serif 4
for the italic heading. Other routes retain their existing font stack while
this local design is reviewed. Emoji glyphs use the existing native emoji stack.
Characters outside Latin coverage use the declared fallback fonts. No external
font service or new runtime dependency is required.

The challenge card uses Inter in both the browser and social image. `inter-share-400.ttf` and `inter-share-700.ttf` are static instances of the existing licensed Inter WOFF2, converted with fontTools for Satori (which does not support WOFF2). The existing Inter SIL license applies. No new runtime dependency.
