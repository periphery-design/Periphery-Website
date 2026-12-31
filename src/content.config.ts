import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) => {
    // One block in a project's gallery.
    //  image: an image on its own ("full" width or "half")
    //  split: an image with live text beside it, replacing text that used to be baked into a board
    const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);
    const colour = z.object({
      name: z.string(), hex, pms: z.string().optional(), cmyk: z.string().optional(), rgb: z.string().optional(),
      ink: hex.optional(),
    });
    const block = z.discriminatedUnion('type', [
      z.object({
        type: z.literal('image'),
        image: image(),
        alt: z.string(),
        size: z.enum(['full', 'half']).default('full'),
        caption: z.string().optional(),
        bg: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),  // panel colour behind the image (e.g. a transparent PNG/WebP)
      }),
      z.object({
        type: z.literal('split'),
        image: image(),
        alt: z.string(),
        heading: z.string().optional(),
        text: z.string(),
        imageSide: z.enum(['left', 'right']).default('right'),
      }),
      // grid: several images laid out two-up on desktop, stacked on phones
      z.object({
        type: z.literal('grid'),
        images: z.array(z.object({ image: image(), alt: z.string() })),
        ratio: z.string().regex(/^\d+ \/ \d+$/).optional(),   // tile shape, e.g. "4 / 3" (default 16 / 9)
        row: z.boolean().default(false),   // true: all images in one line at equal height, each at its own shape (no crop)
      }),
      // text: a text band on its own, placed anywhere in the image sequence (label on the left)
      z.object({
        type: z.literal('text'),
        heading: z.string().optional(),
        paragraphs: z.array(z.string()),
      }),
      // bento: four tiles — large (5:6), tall (5:12), and two stacked small (5:7 over 15:14) — with an
      // optional text band above. Rearranges for tablet and phone.
      z.object({
        type: z.literal('bento'),
        heading: z.string().optional(),
        text: z.string().optional(),
        large: z.object({ image: image(), alt: z.string() }),
        tall: z.object({
          image: image(), alt: z.string(),
          // Optional animated version: each slide as its own layer, positioned in the tall image's
          // pixel space (canvas height). Slides start tucked under the first and expand downward.
          layers: z.array(z.object({ image: image(), top: z.number(), height: z.number() })).optional(),
          canvas: z.number().optional(),
        }),
        smallTop: z.object({ image: image(), alt: z.string() }),
        smallBottom: z.object({ image: image(), alt: z.string() }),
      }),
      // principles: a row of short titled points (3 across on desktop, stacked on phones)
      z.object({
        type: z.literal('principles'),
        items: z.array(z.object({ title: z.string(), text: z.string() })).min(1).max(4),
      }),
      // swatches: brand colours built in code, with their print and screen values
      z.object({
        type: z.literal('swatches'),
        colours: z.array(z.object({
          name: z.string(),
          hex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
          pms: z.string().optional(),
          cmyk: z.string().optional(),
          rgb: z.string().optional(),
        })).min(1).max(4),
      }),
      // palette: a full brand palette built in code, after the owner's palette board. `core` are the tall cards
      // (the first is the wide lead colour), `support` the short chips, `brands` one column per sub-brand with its
      // colour, two tints (light, dark) and gradient. `ink` is the text colour on a card (white by default).
      z.object({
        type: z.literal('palette'),
        label: z.string().optional(),
        core: z.array(colour).min(1).max(4),
        support: z.array(colour).max(5).default([]),
        brands: z.array(z.object({
          name: z.string(),
          line: z.string(),
          inspired: z.string().optional(),
          colour,
          tints: z.array(hex).length(2),
          gradient: z.array(hex).min(2).max(5),
        })).max(3).default([]),
      }),
      // trio: one main image (8 columns) beside two stacked images (4 columns). The pair sets the height;
      // the main image is centred on a panel of colour `bg`, so flat-background cards line up seamlessly.
      z.object({
        type: z.literal('trio'),
        main: z.object({ image: image(), alt: z.string() }),
        top: z.object({ image: image(), alt: z.string() }),
        bottom: z.object({ image: image(), alt: z.string() }),
        bg: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
        // row: all three in one line at the same height (main, top, bottom), widths set by each image's shape
        layout: z.enum(['stack', 'row']).default('stack'),
      }),
      // video: a film from public/media, full width. Plays muted on a loop while on screen, with Play/Pause and
      // Sound buttons. Reduced motion: no autoplay, the poster shows until the visitor presses Play.
      z.object({
        type: z.literal('video'),
        src: z.string().startsWith('/media/'),
        poster: z.string().startsWith('/media/'),
        label: z.string(),            // what the film shows, for screen readers
        ratio: z.string().regex(/^\d+ \/ \d+$/).default('16 / 9'),
      }),
      // mosaic: a bento of rows. Each row holds its images at equal height, each at its own shape (no crop);
      // rows sit a gutter apart. Phones: one image per line.
      z.object({
        type: z.literal('mosaic'),
        rows: z.array(z.array(z.object({ image: image(), alt: z.string() })).min(1)).min(1),
      }),
      // story: a frame-by-frame animation (e.g. a GIF split into frames) on one side, a heading and paragraphs on the
      // other. Uses the same player as 'sequence' (pauses off-screen, still for reduced motion, Pause button).
      z.object({
        type: z.literal('story'),
        frames: z.array(image()).min(1),
        alt: z.string(),
        interval: z.number().default(1500),          // ms per frame
        ratio: z.string().regex(/^\d+ \/ \d+$/).default('1 / 1'),
        heading: z.string().optional(),
        paragraphs: z.array(z.string()).default([]),
        // several headed sections beside one image (used instead of heading + paragraphs)
        sections: z.array(z.object({ heading: z.string().optional(), paragraphs: z.array(z.string()) })).default([]),
        mediaSide: z.enum(['left', 'right']).default('left'),
      }),
      // board: one presentation board, full width or half. The image is optional: with none, a labelled grey
      // stand-in shows (used while a project's boards are still being exported).
      z.object({
        type: z.literal('board'),
        label: z.string(),                      // what the board shows (stand-in label, and alt text if no alt)
        image: image().optional(),
        alt: z.string().optional(),
        ratio: z.string().regex(/^\d+ \/ \d+$/).default('16 / 9'),
        size: z.enum(['full', 'half']).default('full'),
      }),
      // tiles: a board's panels as separate images (see BoardBento), straight in the story.
      //  pair: two side by side (e.g. the two type cards) · pair-tall: two stacked left, one tall right
      //  quad: a wide tile and two small ones on top, two wide tiles below · six: six 16:10 photos, three across
      z.object({
        type: z.literal('tiles'),
        label: z.string(),
        layout: z.enum(['pair', 'pair-tall', 'quad', 'six']),
        tiles: z.array(z.object({ image: image(), alt: z.string() })).min(2).max(6),
      }),
      // subbrands: a brand family. A heading band, then one card per sub-brand. Each card opens that sub-brand's
      // section underneath (one at a time; all shown without JavaScript). Each section has its own link (#id).
      // A section is a list of items, in order: text bands, single boards, tiles, and a still + film pair.
      z.object({
        type: z.literal('subbrands'),
        heading: z.string().optional(),
        paragraphs: z.array(z.string()).default([]),
        open: z.string().optional(),                              // id of the section open on arrival (none: all closed)
        brands: z.array(z.object({
          id: z.string().regex(/^[a-z0-9-]+$/),
          name: z.string(),
          card: image(),                                            // the 4:5 card that opens the section
          items: z.array(z.union([
            // still + film side by side at the same size (e.g. a kiosk mockup and the film that plays on it).
            // The film plays muted on a loop while on screen, with a Pause button; reduced motion: poster + Play.
            z.object({
              label: z.string(),
              image: image(),
              alt: z.string(),
              video: z.string().startsWith('/media/'),
              poster: z.string().startsWith('/media/'),
              videoLabel: z.string(),                               // what the film shows, for screen readers
            }),
            // text band: heading on the left, copy on the right (sits under the image it describes)
            z.object({ heading: z.string(), paragraphs: z.array(z.string()).min(1) }),
            // tiles (as above)
            z.object({
              label: z.string(),
              layout: z.enum(['pair', 'pair-tall', 'quad', 'six']),
              tiles: z.array(z.object({ image: image(), alt: z.string() })).min(2).max(6),
            }),
            // a single full-width board (checked last, as it would otherwise swallow the others)
            z.object({ label: z.string(), image: image(), alt: z.string() }),
          ])).min(1),
        })).min(2),
      }),
      // sequence: two frame-by-frame animations side by side, driven by one clock so they change on the same
      // tick (two GIFs drift). Both sides need the same number of frames. Pauses off-screen; static for reduced motion.
      z.object({
        type: z.literal('sequence'),
        interval: z.number().default(1000),          // ms per frame
        ratio: z.string().regex(/^\d+ \/ \d+$/).default('4 / 3'),
        // A side with one frame is a still (e.g. a poster beside an animated social post)
        left: z.object({ frames: z.array(image()).min(1), alt: z.string(), label: z.string().optional() }),
        right: z.object({ frames: z.array(image()).min(1), alt: z.string(), label: z.string().optional() }),
      }).refine((b) => b.left.frames.length === 1 || b.right.frames.length === 1 || b.left.frames.length === b.right.frames.length,
        { message: 'sequence: animated sides need the same number of frames' }),
    ]);

    return z.object({
      title: z.string(),            // the campaign line
      client: z.string(),
      product: z.string().optional(),
      year: z.union([z.number(), z.string()]).optional(),   // not shown on the site at the moment
      sector: z.string(),
      role: z.string(),
      channels: z.array(z.string()),
      summary: z.string(),          // one or two sentences for the homepage card
      tags: z.array(z.string()).default([]),   // pill tags along the bottom of the homepage card
      // Which capabilities the project used (shown as marks under the intro), and client work vs personal project
      capabilities: z.array(z.enum(['strategy', 'art-direction', 'illustration', 'branding'])).default([]),
      kind: z.enum(['client', 'personal']).optional(),
      order: z.number(),            // position on the homepage
      cover: image().optional(),    // homepage card + project hero
      coverAlt: z.string().optional(),
      theme: z.enum(['dark', 'light']).optional(),  // lock the project page to one theme (toggle hidden there)
      accent: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),  // project colour, e.g. the carousel bars
      carousel: z.array(image()).max(3).default([]),             // homepage card slideshow (up to 3; cover is used if empty)
      // wireframe 2 homepage card: one vertical (4:5) image per campaign; focus = CSS object-position for the crop
      // video: optional looping MP4 in public/media (silent, 4:5). The image shows until it plays, and for reduced motion.
      homeCard: z.object({ image: image(), focus: z.string().default('50% 50%'), video: z.string().startsWith('/media/').optional() }).optional(),
      // wireframe 2 homepage reel: images with a channel label, plus optional statement cards (one big line of copy)
      reel: z.array(z.union([
        z.object({ image: image(), label: z.string() }),
        z.object({ quote: z.string() }),
      ])).default([]),
      overviewHeading: z.string().optional(),      // label beside the intro text (default "Overview")
      overview: z.array(z.string()).default([]),   // opening paragraphs under the hero
      insight: z.object({                          // strategy text beside an image
        paragraphs: z.array(z.string()),
        image: image().optional(),
        alt: z.string().optional(),
      }).optional(),
      brief: z.string().optional(),
      idea: z.string().optional(),
      note: z.string().optional(),                 // small closing context note
      gallery: z.array(block).default([]),
      results: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
      credits: z.array(z.string()).default([]),          // footnote at the end: people who worked on it
    });
  },
});

export const collections = { projects };
