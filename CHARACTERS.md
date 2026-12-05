# Characters (draft)

A reference for how each character looks and what she wears, to keep image generation
consistent. Every type comes in black, blonde and red hair, but each hair color is its
own person, with her own hair style, shade, eyes, build and clothes.

Each character has three meeting stages: `meeting0` at the start, `meeting1` after the
first change of pace when she is more relaxed, and `meeting2` after a later change of
pace as the final image.

## Files

`src/images/{hair}/{archetype}_{context}{stage}`, for example
`blonde/normal_meeting0.jpeg`. Tier 0 is the `normal` archetype. Tailored girls get their own folder, such as
`skye/meeting0.jpeg`.

If an image is missing, fall back to:

1. an earlier stage, so `student_meeting2` falls back to `student_meeting1`
2. the `normal` archetype, so `blonde/student_meeting1` falls back to
   `blonde/normal_meeting1`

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

## Tier 0

### Black hair

Appearance:

```
Italian woman in her early twenties. Long straight jet black hair, center part,
forehead visible. Dark brown eyes, subtle winged eyeliner. Light olive skin, slim
and tall. Small silver hoop earrings. (Narrow angular face, high cheekbones),
(straight nose).
```

`black/normal_meeting0`:

```
Waist-up, plain background. Cropped black leather jacket over a dark red satin button-up blouse, black high-waisted trousers.
```

`black/normal_meeting1`:

```
Waist-up, plain background. Leather jacket off, dark red satin button-up blouse with sleeves rolled up, black high-waisted trousers.
```

`black/normal_meeting2`:

```
Waist-up, plain background. Dark red satin blouse with the top buttons undone and sleeves rolled up, hair tucked behind one ear.
```

### Blonde

Appearance:

```
Swedish woman in her early twenties. Wavy honey blonde shoulder-length hair, side
part. Blue-green eyes, natural makeup. Fair skin with light freckles, athletic,
average height. Small gold stud earrings. (Heart-shaped face), (small upturned
nose).
```

`blonde/normal_meeting0`:

```
Waist-up, plain background. Oversized cream knit cardigan over a light denim shirt dress.
```

`blonde/normal_meeting1`:

```
Waist-up, plain background. Cardigan off, light denim shirt dress.
```

`blonde/normal_meeting2`:

```
Waist-up, plain background. Light denim shirt dress with the collar open and a few buttons undone, sleeves pushed up.
```

### Red hair

Appearance:

```
Irish woman in her early twenties. Long curly copper hair. Green eyes, red
lipstick. Pale skin with freckles, petite and curvy. (Round face), (button nose).
```

`red/normal_meeting0`:

```
Waist-up, plain background. Hair in a loose high ponytail. Tan trench coat over a fitted black wrap dress.
```

`red/normal_meeting1`:

```
Waist-up, plain background. Hair in a loose high ponytail. Coat off, fitted black wrap dress.
```

`red/normal_meeting2`:

```
Waist-up, plain background. Hair down. Fitted black wrap dress with the neckline loosened.
```

## Tier 1 types

Not decided yet. Each type gets three characters in the same format.
