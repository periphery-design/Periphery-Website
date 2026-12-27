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
    image: "../../assets/projects/biotechne-brand/audit.png"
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
    image: "../../assets/projects/biotechne-brand/architecture.png"
    alt: "The 2026 brand launch lockup on a blue gradient: Bio-Techne, R&D Systems by Bio-Techne, Bio-Techne Spatial and Bio-Techne Diagnostics, divided by orange, cyan and violet slashes."
  - type: text
    heading: "One system"
    paragraphs:
      - "Underneath every brand runs the same toolkit: the palette, the gradient, the layout of a cover, a box or a business card, and one icon library. Change the colour and the display face, and the same system becomes a different brand."   # DRAFT
  # Colour palette built in code (Palette.astro), switched off 2026-12-27 in favour of the owner's own boards below.
  # To turn it back on, uncomment this block.
  # - type: palette
  #   label: "Colour palette"
  #   core:
  #     - { name: "Bio-Techne Blue", pms: "293 C", cmyk: "100, 80, 12, 3", rgb: "0, 52, 183", hex: "#0034B7" }   # board label reads #00347B (digits swapped); the swatch and RGB are #0034B7
  #     - { name: "Midnight Blue", pms: "2147 C", cmyk: "100, 93, 24, 15", rgb: "0, 33, 115", hex: "#002173" }
  #     - { name: "Protocol Blue", pms: "2194 C", cmyk: "86, 51, 0, 0", rgb: "3, 115, 255", hex: "#0373FF" }
  #     - { name: "Light Gray", pms: "Cool Gray 1C", cmyk: "0, 0, 0, 7", rgb: "237, 237, 237", hex: "#EDEDEE", ink: "#8C8C8C" }
  #   support:
  #     - { name: "Clarity Cyan", pms: "2198 C", cmyk: "63, 0, 10, 0", rgb: "48, 209, 255", hex: "#30D1FF", ink: "#002173" }
  #     - { name: "Quantum Green", pms: "2297 C", cmyk: "21, 0, 100, 0", rgb: "201, 255, 0", hex: "#C9FF00", ink: "#002173" }
  #     - { name: "Black", pms: "Black C", cmyk: "60, 60, 60, 100", rgb: "0, 0, 0", hex: "#000000" }
  #     - { name: "50% Black", pms: "Black C, 50%", cmyk: "30, 30, 30, 50", rgb: "108, 109, 113", hex: "#6C6D71" }   # board repeated solid Black values; CMYK = 50% tint of the Black build, RGB from the swatch
  #     - { name: "25% Black", pms: "Black C, 25%", cmyk: "15, 15, 15, 25", rgb: "167, 169, 173", hex: "#A7A9AD", ink: "#111111" }   # as above, 25% tint
  #   brands:
  #     - name: "R&D Systems"
  #       line: "Balances trust with empathy and care."
  #       inspired: "ProteinSimple"
  #       colour: { name: "R&D Orange", pms: "1645 C", cmyk: "0, 64, 79, 0", rgb: "255, 91, 53", hex: "#FF5B35" }   # board repeated Clarity Cyan's CMYK; this is converted from the RGB, confirm against the Pantone 1645 C bridge
  #       tints: ["#FF8266", "#FF390F"]
  #       gradient: ["#0B3FBF", "#5B2E9D", "#B5456D", "#F57752"]
  #     - name: "Bio-Techne Spatial"
  #       line: "Rooted in fluorescence and light-based discovery."
  #       inspired: "Lunaphore"
  #       colour: { name: "BTS Teal", pms: "319 C", cmyk: "52, 0, 17, 0", rgb: "0, 255, 246", hex: "#00FFF6", ink: "#002173" }
  #       tints: ["#00E0D9", "#02A09A"]
  #       gradient: ["#0130A7", "#166AEB", "#3DB8FA", "#5DF8F4"]
  #     - name: "Bio-Techne Diagnostics"
  #       line: "Confidence through clinical precision."
  #       inspired: "BiosPacific"
  #       colour: { name: "BTD Purple", pms: "7442 C", cmyk: "63, 81, 0, 0", rgb: "138, 43, 226", hex: "#8A2BE2" }
  #       tints: ["#A660EA", "#6917B2"]
  #       gradient: ["#0138B3", "#6F30D2", "#A237DF", "#C74EE6"]
  - type: board
    label: "Colour palette"
    image: "../../assets/projects/biotechne-brand/palette.png"
    alt: "The Bio-Techne colour tint table: each core colour, Bio-Techne Blue, Midnight Blue, Protocol Blue, Clarity Cyan and grey, stepped from light tints to dark shades with hex values."
    size: full
  - type: board
    label: "Gradient"
    image: "../../assets/projects/biotechne-brand/gradient.jpg"
    alt: "The masterbrand gradient, Midnight Blue through Bio-Techne Blue and Protocol Blue to Clarity Cyan, with each colour marked by a circle."
    size: full
  - type: board
    label: "The system"
    image: "../../assets/projects/biotechne-brand/system.jpg"
    alt: "System overview: the colour palette, sub-brand lockups, the brand hierarchy, packaging, a tote bag, business cards in four gradients and three sub-brand brochure covers."
  - type: board
    label: "Icons"
    image: "../../assets/projects/biotechne-brand/icons.png"
    alt: "The icon library on blue: a grid of line-drawn primary icons on pale tiles, beside a navy panel of matching mini icons for interface use."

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
          - { label: "Bio-Techne: typography", image: "../../assets/projects/biotechne-brand/bt-typography.png", alt: "Type specimens on blue: Inter, the primary typeface in 9 weights, and PX Grotesk Italic, the display typeface in 2 weights, set in yellow-green.", size: full }
          - { label: "Bio-Techne: brand highlights", image: "../../assets/projects/biotechne-brand/bt-highlights.jpg", alt: "Four brand applications: a blue business card, a LinkedIn page, a tote bag reading “Tools that move science forward” and a brochure spread.", size: full }
          - label: "Bio-Techne: lab photography"
            layout: six
            tiles:
              - { image: "../../assets/projects/biotechne-brand/bt-lab-grid-1.jpg", alt: "A gloved hand holding a small sample tube under a pipette." }
              - { image: "../../assets/projects/biotechne-brand/bt-lab-grid-2.jpg", alt: "A scientist in safety glasses holding a sample tube up to her eye." }
              - { image: "../../assets/projects/biotechne-brand/bt-lab-grid-3.jpg", alt: "A scientist at a microscope, seen through lab shelving." }
              - { image: "../../assets/projects/biotechne-brand/bt-lab-grid-4.jpg", alt: "A scientist looking up at a well plate held overhead." }
              - { image: "../../assets/projects/biotechne-brand/bt-lab-grid-5.jpg", alt: "A multichannel pipette dispensing blue liquid into a dish beside a well plate." }
              - { image: "../../assets/projects/biotechne-brand/bt-lab-grid-6.jpg", alt: "A gloved hand labelling a vial above rows of blue-capped vials." }
          - { label: "Bio-Techne: website", image: "../../assets/projects/biotechne-brand/bt-website.jpg", alt: "A laptop on dark navy showing the new Bio-Techne homepage, “Empowering Scientists and Clinicians to Reach Better Answers”, with DNA strands around it.", size: full }
          - { label: "Bio-Techne: mobile", image: "../../assets/projects/biotechne-brand/bt-mobiles.jpg", alt: "Rows of phones showing Bio-Techne mobile pages and product content.", size: half }
          - { label: "Bio-Techne: tablets", image: "../../assets/projects/biotechne-brand/bt-tablets.jpg", alt: "Three tablets showing Bio-Techne digital content: product design, “The Environment” and a facility story.", size: half }
          - { label: "Bio-Techne: event stage", image: "../../assets/projects/biotechne-brand/bt-event.jpg", alt: "A conference stage with a huge blue screen showing the Bio-Techne wordmark over 3D cell imagery, an audience in silhouette.", size: full }
          - { label: "Bio-Techne: tradeshow", image: "../../assets/projects/biotechne-brand/bt-tradeshow.jpg", alt: "A Bio-Techne tradeshow booth built from tall glowing blue rings, with white counters and screens.", size: full }
          - label: "Bio-Techne: product"
            layout: pair-tall
            tiles:
              - { image: "../../assets/projects/biotechne-brand/bt-product-1.jpg", alt: "A tray of clear lab tubes on blue." }
              - { image: "../../assets/projects/biotechne-brand/bt-product-2.jpg", alt: "Rendered blue cells inside a glass dish." }
              - { image: "../../assets/projects/biotechne-brand/bt-product-3.jpg", alt: "A glass bottle with a molecular structure inside, on dark blue." }
          - label: "Bio-Techne: science imagery"
            layout: pair-tall
            tiles:
              - { image: "../../assets/projects/biotechne-brand/bt-science-1.jpg", alt: "Rendered blue proteins on a cell surface." }
              - { image: "../../assets/projects/biotechne-brand/bt-science-2.jpg", alt: "Clusters of blue cells under glass." }
              - { image: "../../assets/projects/biotechne-brand/bt-science-3.jpg", alt: "A green branching molecular structure on blue." }
          - { label: "Bio-Techne: brochure covers", image: "../../assets/projects/biotechne-brand/bt-brochures.jpg", alt: "Three report covers on blue: an Annual Report, “Advancing Science, Powering Growth” and a Corporate Sustainability Report.", size: full }
          - { label: "Bio-Techne: literature", image: "../../assets/projects/biotechne-brand/bt-literature.jpg", alt: "A brochure spread in blue: “Better Solutions for Better Science”, with blue cell renders.", size: full }
      - id: rnd-systems
        name: "R&D Systems"
        line: "The warmest of the family: orange into magenta, with Tiempos Text Italic for an editorial voice."   # DRAFT
        gradient: ["#0068fb", "#c0245a", "#fe7b5f"]
        type: { display: "Tiempos Text Italic", text: "Inter" }
        related: biotechne-immunology
        boards:
          - { label: "R&D Systems: title board", image: "../../assets/projects/biotechne-brand/rd-title.jpg", alt: "The R&D Systems by Bio-Techne logo in white on an orange, magenta and blue gradient.", size: full }
          - label: "R&D Systems: type"
            layout: pair
            tiles:
              - { image: "../../assets/projects/biotechne-brand/rd-type-1.png", alt: "Type specimen: Inter, the primary typeface, 9 weights and 18 styles." }
              - { image: "../../assets/projects/biotechne-brand/rd-type-2.png", alt: "Type specimen: Tiempos Text Italic, the display typeface, set in light blue on navy." }
          - label: "R&D Systems: digital and people"
            layout: pair-tall
            tiles:
              - { image: "../../assets/projects/biotechne-brand/rd-digital-1.jpg", alt: "A phone showing R&D Systems social content, held over an orange shirt." }
              - { image: "../../assets/projects/biotechne-brand/rd-digital-2.jpg", alt: "A laptop on orange showing the R&D Systems site: “Combining Reliable Reagents and Automated Instruments”." }
              - { image: "../../assets/projects/biotechne-brand/rd-digital-3.jpg", alt: "A scientist loading a sample into an R&D Systems Ella instrument." }
          - { label: "R&D Systems: lab photography", image: "../../assets/projects/biotechne-brand/rd-lab.jpg", alt: "Two scientists in a lab looking closely at a sample, one holding it up to the light." }
          - { label: "R&D Systems: instruments", image: "../../assets/projects/biotechne-brand/rd-instruments.jpg", alt: "A row of R&D Systems instruments on a lab bench." }
          - { label: "R&D Systems: Simple Western", image: "../../assets/projects/biotechne-brand/rd-screen.jpg", alt: "A large screen in a dark room showing “Simple Western” on a pale blue lab scene, a scientist walking across it.", size: full }
          - label: "R&D Systems: product and packaging"
            layout: quad
            tiles:
              - { image: "../../assets/projects/biotechne-brand/rd-product-1.jpg", alt: "A Leo Simple Western instrument with orange and blue R&D Systems boxes." }
              - { image: "../../assets/projects/biotechne-brand/rd-product-2.jpg", alt: "A fan of orange and blue R&D Systems guides." }
              - { image: "../../assets/projects/biotechne-brand/rd-product-3.jpg", alt: "A bottle of GMP Human AB Serum with an R&D Systems label, on orange." }
              - { image: "../../assets/projects/biotechne-brand/rd-product-4.jpg", alt: "A row of white Maurice cartridges on blue." }
              - { image: "../../assets/projects/biotechne-brand/rd-product-5.jpg", alt: "R&D Systems GMP vials on white." }
          - label: "R&D Systems: science imagery"
            layout: pair-tall
            tiles:
              - { image: "../../assets/projects/biotechne-brand/rd-science-1.jpg", alt: "A rendered blue protein structure." }
              - { image: "../../assets/projects/biotechne-brand/rd-science-2.jpg", alt: "A translucent protein ribbon on white." }
              - { image: "../../assets/projects/biotechne-brand/rd-science-3.jpg", alt: "A blue and orange molecule on an orange-to-blue gradient." }
          - { label: "R&D Systems: literature", image: "../../assets/projects/biotechne-brand/rd-literature.jpg", alt: "A brochure spread: “Gentle, Fluorescent Single Cell Isolation Made Simple”, with magenta cell renders.", size: full }
      - id: diagnostics
        name: "Diagnostics"
        line: "Violet into blue: clinical and calm, with the same serif pairing in a quieter register."   # DRAFT
        gradient: ["#0076fa", "#5e27dc", "#e661f0"]
        type: { display: "Tiempos Text Italic", text: "Inter" }
        boards:
          - { label: "Diagnostics: title board", image: "../../assets/projects/biotechne-brand/dx-title.jpg", alt: "The Bio-Techne Diagnostics logo in white on a violet and blue gradient.", size: full }
          - label: "Diagnostics: type"
            layout: pair
            tiles:
              - { image: "../../assets/projects/biotechne-brand/dx-type-1.png", alt: "Type specimen: Inter, the primary typeface, 9 weights and 18 styles." }
              - { image: "../../assets/projects/biotechne-brand/dx-type-2.png", alt: "Type specimen: Tiempos Text Italic, the display typeface, set in light blue on blue." }
          - label: "Diagnostics: digital and people"
            layout: pair-tall
            tiles:
              - { image: "../../assets/projects/biotechne-brand/dx-digital-1.jpg", alt: "A monitor on violet showing the Bio-Techne Diagnostics promotions page." }
              - { image: "../../assets/projects/biotechne-brand/dx-digital-2.jpg", alt: "A phone showing a QuantideX qPCR JAK2 Kit page." }
              - { image: "../../assets/projects/biotechne-brand/dx-digital-3.jpg", alt: "Two scientists in a lab reviewing data at a screen." }
          - { label: "Diagnostics: lab photography", image: "../../assets/projects/biotechne-brand/dx-lab.jpg", alt: "A gloved hand holding a tube of blood up to the light." }
          - { label: "Diagnostics: in the lab", image: "../../assets/projects/biotechne-brand/dx-lab-2.jpg", alt: "Rows of glass vials on a production line, gloved hands behind." }
          - { label: "Diagnostics: digital kiosk", image: "../../assets/projects/biotechne-brand/dx-kiosk.jpg", alt: "A freestanding digital screen in a pale room showing a violet Diagnostics poster.", size: full }
          - label: "Diagnostics: product and packaging"
            layout: pair-tall
            tiles:
              - { image: "../../assets/projects/biotechne-brand/dx-product-1.jpg", alt: "Violet Bio-Techne Diagnostics boxes." }
              - { image: "../../assets/projects/biotechne-brand/dx-product-2.jpg", alt: "A violet glass prism over a rendered molecule." }
              - { image: "../../assets/projects/biotechne-brand/dx-product-3.jpg", alt: "Hematology control vials and a Liquid QC bottle on blue." }
          - label: "Diagnostics: science imagery"
            layout: pair-tall
            tiles:
              - { image: "../../assets/projects/biotechne-brand/dx-science-1.jpg", alt: "A rendered coral-pink cell structure on blue." }
              - { image: "../../assets/projects/biotechne-brand/dx-science-2.jpg", alt: "Dark rendered cells with blue molecules." }
              - { image: "../../assets/projects/biotechne-brand/dx-science-3.jpg", alt: "Rendered white cells, red blood cells and violet spheres on a violet gradient." }
          - { label: "Diagnostics: literature", image: "../../assets/projects/biotechne-brand/dx-literature.jpg", alt: "A Diagnostics price list and brochure spread in violet and blue.", size: full }
      - id: spatial
        name: "Spatial"
        line: "Cyan into blue, the coolest of the family, built around the imaging spatial biology is known for."   # DRAFT
        gradient: ["#0013a6", "#007ee7", "#00f5fa"]
        type: { display: "PX Grotesk Italic", text: "Inter" }   # "Artboard 39 copy": teal on black
        related: biotechne-multiomics
        boards:
          - { label: "Spatial: title board", image: "../../assets/projects/biotechne-brand/sp-title.jpg", alt: "The Bio-Techne Spatial logo in white on a cyan and blue gradient.", size: full }
          - label: "Spatial: type"
            layout: pair
            tiles:
              - { image: "../../assets/projects/biotechne-brand/sp-type-1.png", alt: "Type specimen: Inter, the primary typeface, 9 weights and 18 styles." }
              - { image: "../../assets/projects/biotechne-brand/sp-type-2.png", alt: "Type specimen: PX Grotesk Italic, the display typeface, set in teal on black." }
          - label: "Spatial: digital and people"
            layout: pair-tall
            tiles:
              - { image: "../../assets/projects/biotechne-brand/sp-digital-1.jpg", alt: "A monitor on teal showing the Bio-Techne Spatial promotions page." }
              - { image: "../../assets/projects/biotechne-brand/sp-digital-2.jpg", alt: "A phone on steel bars showing “The library of COMET markers”." }
              - { image: "../../assets/projects/biotechne-brand/sp-digital-3.jpg", alt: "A scientist holding a glass slide up to the light." }
          - { label: "Spatial: instrument", image: "../../assets/projects/biotechne-brand/sp-instrument.jpg", alt: "A scientist working at a teal COMET instrument in a bright lab." }
          - { label: "Spatial: in the lab", image: "../../assets/projects/biotechne-brand/sp-lab.jpg", alt: "A gloved hand pipetting into tubes in front of fluorescent tissue imagery." }
          - { label: "Spatial: RNAscope poster", image: "../../assets/projects/biotechne-brand/sp-poster.jpg", alt: "A backlit poster in a dark corridor: “RNAscope for Life”, with a portrait of a scientist.", size: full }
          - label: "Spatial: product and packaging"
            layout: pair-tall
            tiles:
              - { image: "../../assets/projects/biotechne-brand/sp-product-1.jpg", alt: "Teal Bio-Techne Spatial boxes." }
              - { image: "../../assets/projects/biotechne-brand/sp-product-2.jpg", alt: "A teal COMET instrument." }
              - { image: "../../assets/projects/biotechne-brand/sp-product-3.jpg", alt: "A tissue slide in a clear holder on white." }
          - label: "Spatial: tissue imaging"
            layout: pair-tall
            tiles:
              - { image: "../../assets/projects/biotechne-brand/sp-imaging-1.jpg", alt: "Fluorescent tissue imaging in purple and blue." }
              - { image: "../../assets/projects/biotechne-brand/sp-imaging-2.jpg", alt: "A stained tissue section in pink, blue and yellow." }
              - { image: "../../assets/projects/biotechne-brand/sp-imaging-3.jpg", alt: "A fluorescent brain section in green and magenta on black." }
          - { label: "Spatial: literature", image: "../../assets/projects/biotechne-brand/sp-literature.jpg", alt: "A Spatial brochure spread: “Empowering Scalable Spatial Biology Research. With Unmatched Precision.”", size: full }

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
