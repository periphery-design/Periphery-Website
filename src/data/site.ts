import strategyImg from '../assets/projects/biotechne-multiomics/social-triptych.jpg';
import artDirectionImg from '../assets/projects/biotechne-multiomics/billboard.jpg';
import illustrationImg from '../assets/projects/biotechne-immunology/dictionary.jpg';
import brandingImg from '../assets/projects/biotechne-multiomics/literature.jpg';


// Four disciplines. Home: hover-reveal list (name + image). About: Spiegel-style panel (line + tags).
// Images are stand-ins from the case studies; swap for a dedicated image per discipline when ready.
// Capability icons: the owner's illustrated marks (Periphery_Studio-marks-04/05/06, branding-07).
import strategyIcon from '../assets/icons/strategy-bolt.svg';
import artDirectionIcon from '../assets/icons/art-direction-eye.svg';
import illustrationIcon from '../assets/icons/illustration-nib.svg';
import brandingIcon from '../assets/icons/branding-badge.svg';

export const capabilities = [
  {
    name: 'Branding', icon: brandingIcon,
    line: 'Identity systems built from one clear idea, so a brand is unmistakable at every size and on every surface.',
    tags: ['Identity systems', 'Brand guidelines', 'Literature', 'Packaging'],
    image: brandingImg, alt: 'A spread of printed brochures with researcher portraits and fluorescent imagery',
  },
  {
    name: 'Illustration', icon: illustrationIcon,
    line: 'Drawing that does the heavy lifting: characters, icons and visual storytelling that fit your brand, help you stand out from the crowd and hold your audience’s attention.',
    tags: ['Hand-drawn systems', 'Icons', 'Scientific illustration', 'Lettering'],
    image: illustrationImg, alt: 'Dictionary-style card for immunology with a hand-written definition and cell sketches',
  },
  {
    name: 'Art Direction', icon: artDirectionIcon,
    line: 'Making the idea look as sharp as it reads, in every format it has to live in.',
    tags: ['Visual direction', 'Photo & film direction', 'Design systems', 'Typography'],
    image: artDirectionImg, alt: 'Digital billboard of a scientist with fluorescent cells reflected in their safety glasses',
  },
  {
    name: 'Strategy', icon: strategyIcon,
    line: 'Finding the truth about a brand that nobody has used yet, and the audience who needs to hear it.',
    tags: ['Insight & research', 'Positioning', 'Audience mapping', 'Campaign platforms'],
    image: strategyImg, alt: 'Three social posts reading “Same Slide.”, “Same Section.” and “Same Moment.”',
  },
];

export const process = [
  { title: 'Listen', body: 'Placeholder: getting under the brief — the business problem, the audience, and what the brand can say that nobody else can.' },
  { title: 'Find the idea', body: 'Placeholder: lots of routes, quickly, then one idea worth backing, sharpened until it fits in a sentence.' },
  { title: 'Make it', body: 'Placeholder: bringing the idea to life across every channel it needs, with craft that matches the ambition.' },
  { title: 'Launch & learn', body: 'Placeholder: putting it into the world, watching what lands, and feeding that back into the next move.' },
];

/** How we work: four principles (About: title, a "No ___" line and two plain sentences; Home cards: homeTitle/homeBody, one short line each) */
export const principles = [
  { title: 'Look wide first', no: 'No tunnel vision.', homeBody: 'We take in everything around a brand. The best ideas rarely sit in the middle.', body: 'Every project starts by taking in everything around a brand: the people it serves, the places it lives, the culture it’s part of. The best ideas rarely sit in the middle of the brief.' },
  { title: 'Stand out', homeTitle: 'Make it unmistakable', no: 'No beige. No safe bets.', homeBody: 'We find the one thing only your brand can say, and we turn it up loud.', body: 'Every brand has something only it can say, and it’s rarely the safe part. We find it and turn it up, because the brands people remember stand out instead of blending in.' },
  { title: 'One idea, everywhere', no: 'No orphaned assets.', homeBody: 'One idea, built as a system that works on a billboard and a sticker alike.', body: 'Strategy, illustration and design move together from the first sketch. One idea, built as a system that works on a billboard, a wall and a sticker alike.' },
  { title: 'Keep it moving', homeTitle: 'Speed is a feature', no: 'No endless rounds.', homeBody: 'You work directly with the person making it, so decisions happen fast.', body: 'Momentum is a competitive advantage. You work directly with the person making the work, so decisions happen fast, ideas get in front of people early and every unnecessary step gets cut. Fast is never an excuse for careless.' },
];

export const faqs = [
  { title: 'What kind of work do you take on?', body: 'Brand identities, campaigns and illustration, mostly for brands with something unique to say. A lot of our work currently lives in the life science and corporate space, and we also work with smaller, more personal brands and companies that want to be different and show it.' },
  { title: 'How long does a project take?', body: 'A focused identity or campaign usually takes six to ten weeks from brief to final files. Smaller pieces, like an illustration set or a single campaign asset, can take two to three. The biggest factor is how fast decisions get made, which is why you work directly with the person doing the work.' },
  { title: 'Do you work with agencies as well as brands?', body: 'Yes. We work directly with brands and in-house teams, and we partner with agencies that need a strategist, illustrator or art director who can plug in and move fast.' },
  { title: 'How do we get started?', body: 'Send a note with the brief, or even a half-formed idea. We’ll set up a short call about the goal, timing and budget, then come back with a plan and a quote.' },
];

/** Capability id (as used in project files) → its name and mark, for the case-study strip */
export const capabilityById = {
  'branding': capabilities[0],
  'illustration': capabilities[1],
  'art-direction': capabilities[2],
  'strategy': capabilities[3],
} as const;
