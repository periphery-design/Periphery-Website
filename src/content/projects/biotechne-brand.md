---
# Bio-Techne brand identity and strategy: the masterbrand and its sub-brands.
# Structure: the high-level strategy first (audit, moodboard, architecture, system, icons), then one tab per
# sub-brand, each in the same layout (title board, its own type pairing, then its boards), then the family together.
# Boards: the owner's Layout_Ideation-01…42 exports, renamed (see the list in the commit), resized to 3200px wide.
# Copy quoted from the boards is the owner's; lines marked DRAFT are written for the site and need the owner's check.
title: "A new genetic blueprint."   # from the cover board: "Building a New Genetic Blueprint for the Bio-Techne Brand"
client: "Bio-Techne"
year: 2026
sector: "Life sciences"
role: "Brand strategy, identity design"      # DRAFT: confirm role
channels: ["Brand identity", "Web", "Print literature", "Packaging", "Events"]
summary: "From 27 fragmented brands to one family: a shared system for Bio-Techne and its sub-brands, with a colour and type voice for each."   # DRAFT
tags: ["Brand Identity", "Strategy"]
order: 0            # first on the homepage and the Work page
capabilities: [branding, strategy]
kind: client
accent: "#0053df"   # masterbrand blue, sampled from the title board
cover: "../../assets/projects/biotechne-brand/cover.jpg"
coverAlt: "Title board on a blue gradient with rendered DNA strands: “Building a New Genetic Blueprint for the Bio-Techne Brand”, with a line from 2022, Fragmented Identities, to 2026, Brand Unification."
homeCard:   # portrait crop of a 16:9 board: the petri-dish shot crops cleanly (the title boards clip the wordmark)
  image: "../../assets/projects/biotechne-brand/bt-lab.jpg"
  focus: "62% 50%"
carousel:
  - "../../assets/projects/biotechne-brand/bt-title.jpg"
  - "../../assets/projects/biotechne-brand/rd-title.jpg"
  - "../../assets/projects/biotechne-brand/sp-title.jpg"

overview:
  - "In 2022, Bio-Techne’s growth through strategic acquisitions had left it with a complex landscape of more than 27 brands. Without a cohesive visual language or unified design standards, it struggled to stay consistent, build recognition and speak as one organization."   # from board 2, lightly edited
  - "We built a new blueprint for the whole family: one masterbrand, three sub-brands, and a shared system underneath them all, launched in 2026. Every brand keeps its own colour and voice, and the family resemblance is always there."   # DRAFT

gallery:
  # ---- The high-level strategy ----
  - type: text
    heading: "27+ fragmented brands"
    paragraphs:
      - "We started with the 2022 state of the brand: every logo, brochure, ad and stand from across the company, side by side. Lots of good creative, and no cohesion."   # DRAFT, built on boards 2 and 3
  - type: board
    label: "The audit"
    image: "../../assets/projects/biotechne-brand/audit.jpg"
    alt: "Board titled “2022 State of the Brand: 27+ Fragmented Brands Co-Existing”, with a grid of legacy logos including Cliniqa, Lunaphore, ACD, Eurocell, PrimeGene, Bionostics, Boston Biochem and Atlanta Biologicals."
  - type: board
    label: "Creative without cohesion"
    image: "../../assets/projects/biotechne-brand/moodboard.jpg"
    alt: "A wall of legacy Bio-Techne brand ads, brochures and covers in clashing styles, around the line “Creative without Cohesion”."
  - type: text
    heading: "One family"
    paragraphs:
      - "Bio-Techne leads as the masterbrand. The legacy brands move down to the product level, and three sub-brands sit beside it: R&D Systems, Spatial and Diagnostics. Each one gets its own colour, set off by a single slash."   # DRAFT, built on boards 4 and 5 ("Shifting the legacy brands to the product brand level")
  - type: board
    label: "The architecture"
    image: "../../assets/projects/biotechne-brand/architecture.jpg"
    alt: "The 2026 brand launch lockup on a blue gradient: Bio-Techne, R&D Systems by Bio-Techne, Bio-Techne Spatial and Bio-Techne Diagnostics, divided by orange, cyan and violet slashes."
  - type: text
    heading: "One system"
    paragraphs:
      - "Underneath every brand runs the same toolkit: the palette, the gradient, the layout of a cover, a box or a business card, and one icon library. Change the colour and the display face, and the same system becomes a different brand."   # DRAFT
  - type: board
    label: "The system"
    image: "../../assets/projects/biotechne-brand/system.jpg"
    alt: "System overview: the colour palette, sub-brand lockups, the brand hierarchy, packaging, a tote bag, business cards in four gradients and three sub-brand brochure covers."
  - type: board
    label: "Icons"
    image: "../../assets/projects/biotechne-brand/icons.jpg"
    alt: "The icon library on blue: a grid of line-drawn primary icons designed for 96px and above, and a matching set of mini icons for 32 to 96px, built for use across all portfolio brands."

  # ---- The sub-brands (one tab each, same layout in every panel) ----
  - type: subbrands
    heading: "The family"
    text: "Four brands, one system. Choose a brand to see the same structure take on its own colour and type."   # DRAFT
    brands:
      - id: bio-techne
        name: "Bio-Techne"
        line: "The masterbrand. Deep blue, with Px Grotesk Italic as a modern, visionary display face."   # DRAFT (display face description from board 40)
        gradient: ["#01268e", "#0053df", "#01c1ff"]
        type: { display: "Px Grotesk Italic", text: "Inter" }
        related: biotechne-emea-murals
        boards:
          - { label: "Bio-Techne: title board", image: "../../assets/projects/biotechne-brand/bt-title.jpg", alt: "The Bio-Techne wordmark in white on a deep blue gradient.", size: full }
          - { label: "Bio-Techne: type", image: "../../assets/projects/biotechne-brand/bt-type.jpg", alt: "Type specimen boards: Inter as the primary typeface on bright blue, Px Grotesk Italic as the display face in yellow-green on navy.", size: full }
          - { label: "Bio-Techne: digital and people", image: "../../assets/projects/biotechne-brand/bt-digital.jpg", alt: "A phone and a laptop showing the Bio-Techne website, beside a close portrait of a scientist in safety glasses lit in blue." }
          - { label: "Bio-Techne: lab photography", image: "../../assets/projects/biotechne-brand/bt-lab.jpg", alt: "A gloved hand reaching across rows of petri dishes filled with blue liquid." }
          - { label: "Bio-Techne: event stage", image: "../../assets/projects/biotechne-brand/bt-event.jpg", alt: "A conference stage with a huge blue screen showing the Bio-Techne wordmark over 3D cell imagery, an audience in silhouette.", size: full }
          - { label: "Bio-Techne: product", image: "../../assets/projects/biotechne-brand/bt-product.jpg", alt: "Blue 3D renders of cells and molecules beside a lab vial and a tray of tubes." }
          - { label: "Bio-Techne: in the lab", image: "../../assets/projects/biotechne-brand/bt-lab-2.jpg", alt: "A multichannel pipette dispensing blue liquid into a dish beside a well plate." }
          - { label: "Bio-Techne: science imagery", image: "../../assets/projects/biotechne-brand/bt-science.jpg", alt: "Rendered blue cells, a dense cell cluster and a green branching structure on blue." }
          - { label: "Bio-Techne: literature", image: "../../assets/projects/biotechne-brand/bt-literature.jpg", alt: "A brochure spread in blue: “Better Solutions for Better Science”, with blue cell renders." }
      - id: rnd-systems
        name: "R&D Systems"
        line: "The warmest of the family: orange into magenta, with Tiempos Text Italic for an editorial voice."   # DRAFT
        gradient: ["#0068fb", "#c0245a", "#fe7b5f"]
        type: { display: "Tiempos Text Italic", text: "Inter" }
        related: biotechne-immunology
        boards:
          - { label: "R&D Systems: title board", image: "../../assets/projects/biotechne-brand/rd-title.jpg", alt: "The R&D Systems by Bio-Techne logo in white on an orange, magenta and blue gradient.", size: full }
          - { label: "R&D Systems: type", image: "../../assets/projects/biotechne-brand/rd-type.jpg", alt: "Type specimen boards: Inter on orange, Tiempos Text Italic on navy.", size: full }
          - { label: "R&D Systems: digital and people", image: "../../assets/projects/biotechne-brand/rd-digital.jpg", alt: "A phone and laptop showing R&D Systems pages on orange, beside a scientist at an instrument." }
          - { label: "R&D Systems: lab photography", image: "../../assets/projects/biotechne-brand/rd-lab.jpg", alt: "Two scientists in a lab looking closely at a sample, one holding it up to the light." }
          - { label: "R&D Systems: Simple Western", image: "../../assets/projects/biotechne-brand/rd-screen.jpg", alt: "A large screen in a dark room showing “Simple Western” on a pale blue lab scene, a scientist walking across it.", size: full }
          - { label: "R&D Systems: product and packaging", image: "../../assets/projects/biotechne-brand/rd-product.jpg", alt: "R&D Systems packaging, vials, cartridges and printed guides in orange and blue." }
          - { label: "R&D Systems: instruments", image: "../../assets/projects/biotechne-brand/rd-instruments.jpg", alt: "A row of R&D Systems instruments on a lab bench." }
          - { label: "R&D Systems: science imagery", image: "../../assets/projects/biotechne-brand/rd-science.jpg", alt: "Rendered proteins and molecules in blue and orange." }
          - { label: "R&D Systems: literature", image: "../../assets/projects/biotechne-brand/rd-literature.jpg", alt: "A brochure spread: “Gentle, Fluorescent Single Cell Isolation Made Simple”, with magenta cell renders." }
      - id: diagnostics
        name: "Diagnostics"
        line: "Violet into blue: clinical and calm, with the same serif pairing in a quieter register."   # DRAFT
        gradient: ["#0076fa", "#5e27dc", "#e661f0"]
        type: { display: "Tiempos Text Italic", text: "Inter" }
        boards:
          - { label: "Diagnostics: title board", image: "../../assets/projects/biotechne-brand/dx-title.jpg", alt: "The Bio-Techne Diagnostics logo in white on a violet and blue gradient.", size: full }
          - { label: "Diagnostics: type", image: "../../assets/projects/biotechne-brand/dx-type.jpg", alt: "Type specimen boards: Inter on violet, Tiempos Text Italic on blue.", size: full }
          - { label: "Diagnostics: digital and people", image: "../../assets/projects/biotechne-brand/dx-digital.jpg", alt: "Diagnostics web pages on a laptop and a phone in violet and blue, beside two scientists at a screen." }
          - { label: "Diagnostics: lab photography", image: "../../assets/projects/biotechne-brand/dx-lab.jpg", alt: "A gloved hand holding a tube of blood up to the light." }
          - { label: "Diagnostics: digital kiosk", image: "../../assets/projects/biotechne-brand/dx-kiosk.jpg", alt: "A freestanding digital screen in a pale room showing a violet Diagnostics poster.", size: full }
          - { label: "Diagnostics: product and packaging", image: "../../assets/projects/biotechne-brand/dx-product.jpg", alt: "Diagnostics boxes, control vials and bottles in violet and blue, with rendered cells." }
          - { label: "Diagnostics: in the lab", image: "../../assets/projects/biotechne-brand/dx-lab-2.jpg", alt: "Rows of glass vials on a production line, gloved hands behind." }
          - { label: "Diagnostics: science imagery", image: "../../assets/projects/biotechne-brand/dx-science.jpg", alt: "Rendered cells and blood cells in coral, violet and white." }
          - { label: "Diagnostics: literature", image: "../../assets/projects/biotechne-brand/dx-literature.jpg", alt: "A Diagnostics price list and brochure spread in violet and blue." }
      - id: spatial
        name: "Spatial"
        line: "Cyan into blue, the coolest of the family, built around the imaging spatial biology is known for."   # DRAFT
        gradient: ["#0013a6", "#007ee7", "#00f5fa"]
        # type: no type board for Spatial in the layout; confirm with the owner
        related: biotechne-multiomics
        boards:
          - { label: "Spatial: title board", image: "../../assets/projects/biotechne-brand/sp-title.jpg", alt: "The Bio-Techne Spatial logo in white on a cyan and blue gradient.", size: full }
          - { label: "Spatial: digital and people", image: "../../assets/projects/biotechne-brand/sp-digital.jpg", alt: "Spatial web pages on a laptop and phone in teal, beside a scientist holding a glass slide to the light." }
          - { label: "Spatial: instrument", image: "../../assets/projects/biotechne-brand/sp-instrument.jpg", alt: "A scientist working at a teal COMET instrument in a bright lab." }
          - { label: "Spatial: RNAscope poster", image: "../../assets/projects/biotechne-brand/sp-poster.jpg", alt: "A backlit poster in a dark corridor: “RNAscope for Life”, with a portrait of a scientist.", size: full }
          - { label: "Spatial: product and packaging", image: "../../assets/projects/biotechne-brand/sp-product.jpg", alt: "Spatial boxes and an instrument in teal, beside a tissue slide in its holder." }
          - { label: "Spatial: in the lab", image: "../../assets/projects/biotechne-brand/sp-lab.jpg", alt: "A gloved hand pipetting into tubes in front of fluorescent tissue imagery." }
          - { label: "Spatial: tissue imaging", image: "../../assets/projects/biotechne-brand/sp-imaging.jpg", alt: "Fluorescent and stained tissue sections: purple, green and pink microscopy." }
          - { label: "Spatial: literature", image: "../../assets/projects/biotechne-brand/sp-literature.jpg", alt: "A Spatial brochure spread: “Empowering Scalable Spatial Biology Research. With Unmatched Precision.”" }

  # ---- The family together ----
  - type: text
    heading: "Together"
    paragraphs:
      - "Side by side, the brands are clearly different, and clearly one company."   # DRAFT
  - type: board
    label: "The family together"
    image: "../../assets/projects/biotechne-brand/family-websites.jpg"
    alt: "A fan of website pages from across the Bio-Techne family on an orange, magenta and blue gradient."
---
