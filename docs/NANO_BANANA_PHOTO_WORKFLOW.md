# Under200g Product Photography & Nano Banana Reference Rendering Workflow

> **Ironclad Visual Rule:** Never publish hand-drawn illustrations, vector cartoons, or text-only invented product renders on Under200g. Every product image MUST be either:
> 1. **`real_photo`** — A clean real photograph (factory/supplier raw shot, sample studio photo, or clean real-life frame), OR
> 2. **`nano_banana_ref`** — A **photo-grounded Nano Banana render** created directly from 1+ real product reference photos so the exact physical shape, proportions, switches/seams, colors, and material finish stay 100% faithful to the real product.

---

## When to Use Each Mode

| Situation | Action | `photoSource` Value |
| :--- | :--- | :--- |
| Supplier / sample real photo is sharp, clean, and has no Chinese text overlays or watermarks | Use the real photo directly (crop cleanly to `4:3`, save as `.jpg` or `.webp`) | `"real_photo"` |
| Real photo has cluttered factory desk, harsh phone flash, Chinese promo badges, or you only have 1 rough angle and need a clean bundle shot | Upload the real photo to **Nano Banana (Gemini Image)** and run one of the exact-fidelity studio re-render prompts below | `"nano_banana_ref"` |
| You have NO real photo of the item yet | **Do NOT publish.** Keep the JSON in `content/drafts/` until you obtain real reference photos | *(Blocked by validator)* |

---

## Nano Banana Image-to-Image Prompt Templates (Strict Appearance Fidelity)

> Always attach your real supplier/sample reference photo(s) first, then paste one of the natural-sentence templates below.

### Template 1: Clean 4:3 Studio Hero Shot (Remove Clutter & Chinese Text)
```text
Using the attached real product photograph as the strict physical reference, render a high-resolution studio product photograph of this exact item resting on a smooth pale neutral light-gray seamless matte surface. Preserve the exact industrial geometry, proportions, surface texture, molding seams, hardware parts, and true colorway from the reference photo without altering its design. Remove all Chinese text overlays, watermarks, price badges, and cluttered background objects. Illuminate the product with soft diffused three-point studio lighting from a 45-degree angle to create gentle architectural shadows and natural material reflections. Shot with an 85mm macro lens at f/5.6 from a slight three-quarter elevated angle, razor-sharp focus across the entire object, clean modern B2B editorial catalog aesthetic, no text or logos. 4:3 landscape format.
```

### Template 2: Bundle Pack Shot (2-Pack / 3-Pack / 4-Pack Composition)
```text
Using the attached real product photograph as the strict physical reference, render a photorealistic e-commerce studio photograph displaying a neat 3-pack bundle of this exact product arranged at an editorial angle on a light matte stone slab against a clean pale neutral backdrop. Keep every structural detail, proportion, mechanism, and material texture strictly faithful to the reference product, showing three distinct realistic factory colorways from the reference (or matching identical units). Soft diffused studio overhead and side lighting defines the edges with crisp subtle floor shadows. Captured with a 65mm macro lens at f/8 for deep crisp focus across all units, zero text, zero watermarks, authentic tactile materials. 4:3 landscape format.
```

### Template 3: In-Use / Scale Reference Shot (For Optional Gallery)
```text
Using the attached real product photograph as the strict physical reference, create a candid, photorealistic lifestyle close-up showing a human hand naturally holding or operating this exact micro-gadget on a clean minimalist wooden desk to clearly demonstrate its compact palm-sized scale. Preserve the exact physical shape, material texture, and proportions of the reference product with zero hallucinated buttons or extra features. Soft natural daylight streaming from a side window creates realistic skin texture and gentle shadows. Shot with a 50mm lens at f/2.8 with sharp focus on the product and a softly blurred modern workspace background, no text or logos. 4:3 landscape format.
```

---

## Multi-Turn Quality Refinement (Nano Banana Best Practice)

If the first output is 90% right, **do not regenerate from scratch** — refine one thing at a time:
1. *"Keep the exact product shape from the reference photo, but make the background brighter pale light-gray (#F4F5F7)."*
2. *"Make the shadows slightly softer and remove the specular glare on the plastic edge."*
3. *"Ensure the keyring clasp is attached cleanly to the top corner eyelet exactly as in the reference photo."*

---

## Pre-Publish Visual Checklist

Before moving a drop into `content/drops/`:
- [ ] File format is `.jpg`, `.jpeg`, `.png`, or `.webp` (never `.svg`).
- [ ] Zero Chinese text, 1688/Taobao watermarks, or fake promo stickers.
- [ ] Physical shape, parts, and scale faithfully match the real purchasable supplier SKU.
- [ ] Saved under `public/images/drops/<id>-<slug>.jpg` (or `.webp`) and passes `npm.cmd run validate:drops`.
