# Characters (draft)

A reference for how each character looks and what she wears, to keep image generation
consistent. Every type comes in black, blonde and red hair, but each hair color is its
own person, with her own hair style, shade, eyes, build and clothes. Each character's
description and prompts are in the `README.md` next to her images.

Each character has three meeting stages: `meeting0` at the start, `meeting1` after the
first change of pace when she is more relaxed, and `meeting2` after a later change of
pace as the final image.

## Files

`src/images/{archetype}/{hair}/{context}{stage}`, for example
`normal/blonde/meeting0.jpeg`. Tier 0 is the `normal` archetype. Tailored girls get their own folder, such as
`skye/meeting0.jpeg`.

If an image is missing, fall back to:

1. an earlier stage, so `student/blonde/meeting2` falls back to `student/blonde/meeting1`
2. the `normal` archetype, so `student/blonde/meeting1` falls back to
   `normal/blonde/meeting1`

## Preferences

Natural beauty first. The direction most characters trend in, not rules: a goth
character or a girl dressed up for a rare occasion can break them.

- **Body:** thin and lithe. Curvy works if the waist stays narrower than the hips. Modest
  bust most of the time, a large one now and then.
- **No tattoos or piercings.** Small earrings at most. A stylized dragon only if she's
  literally yakuza.
- **Clothes:** flatter the shape rather than maximize skin. Skin that highlights
  something works: a thin waist, a notable bust, the gap between stockings and skirt.
- **No makeup:** no foundation, fake nails or dyed hair. Mascara is fine, lipstick
  very rarely.

## Prompts

Paste together in order: general, appearance, scene.

### General

```
1girl, youthful, fit and beautiful, waifu character portrait, semi-realistic anime art, very high
resolution. Feminine, poised and elegant presence.

Masterpiece painted anime artwork with impeccable attention to detail and a beautiful
composition. An aesthetically pleasing character portrait. An aesthetically
pleasing image.
(negativePrompt:::heavy makeup, duckface)
```
