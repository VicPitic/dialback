// The archive. Every year has a one-line note (shown in the UI) and four styles
// that really coexisted that year. A style is a brief for the generator, so it names
// structure, type, colour and furniture rather than a mood.
// Regenerating walks to a style that has not been used yet.

/** @type {Record<number, { note: string, styles: string[][] }>} */
export const YEARS = {
  1995: {
    note: 'Grey pages, blue links, and a horizontal rule wherever a thought ends.',
    styles: [
      ['The Grey Document', 'Default #c0c0c0 background, Times, one column running the full window width. Centred H1 above an inline logo, then paragraphs, bulleted link lists and <hr> dividers. Blue underlined links, purple once visited. Links sit in [ square brackets | with pipes ]. Structure comes only from headings and rules.'],
      ['Tiled Wallpaper', 'A small repeating texture (marble, paper, clouds) behind everything, text straight on top in a readable colour, coloured bullet balls instead of list dots, rainbow or engraved divider bars, a centred masthead graphic. Early Netscape 1.1 corporate home page.'],
      ['Imagemap Front Door', 'The page opens on one big centred illustrated panel that is the navigation: a drawn scene, signboard or control panel with labelled hot areas, 500px wide. A text-only link row repeats underneath for browsers with images off, then a short welcome and a what is new list.'],
      ['The Directory', 'Early Yahoo logic: a small logo bar, a search field, then two columns of bold category links each followed by a line of smaller comma-separated sublinks. Dense, white or grey, no decoration. The product is presented as an index of everything it contains.'],
    ],
  },
  1996: {
    note: 'Table layouts arrive. So do black backgrounds and planets for buttons.',
    styles: [
      ['Starfield Orbit', 'Black background with tiled stars, navigation as illustrated objects arranged in a ring around a central logo, bright yellow and red lettering, small centred legal text. The Space Jam model: the menu is a picture and the page barely scrolls.'],
      ['Left Rail Frameset', 'A narrow coloured column on the left with a stack of rectangular buttons, a wide white page on the right, a thin banner along the top. Visible grey seams between the regions as if they were frames. Times for text, bold Arial for the rail.'],
      ['HotWired Neon', 'Wired-school colour: flat fluorescent orange, lime, magenta and cyan blocks set edge to edge in a table, oversized lowercase words as graphics, tiny Courier captions, sections named like magazine departments. Clashing on purpose, very flat.'],
      ['Magazine Table', 'A 600px table splits into a narrow marginal column of small links and a wide story column. Large serif headline graphic, drop cap, coloured table cells as sidebars, thin black rules. Early Salon, Slate and Word: print editorial squeezed into HTML 3.2.'],
    ],
  },
  1997: {
    note: 'Bevels, drop shadows and teal. Everything wants to look pressable.',
    styles: [
      ['Beveled Teal', 'Teal, navy and silver. Every button is a grey or teal slab with light top-left and dark bottom-right edges, table borders are visible and raised, headings are bold Arial with a hard drop shadow. A 600px table with a button column on the left.'],
      ['Killer Splash', 'David Siegel third-generation site: an entry panel of a single image and one line of text on a flat colour, then a core page with generous margins, a slim 465px text column, white space held open by spacer gifs, muted earthy palette, elegant serif title graphic.'],
      ['Channel Bar', 'DHTML push-era: a vertical stack of black channel tiles with bright logos, collapsible menus, a scrolling ticker of headlines across the top, black and primary colours. The product is offered as a channel to subscribe to.'],
      ['Corporate Brochure', 'White page, a curved coloured swoosh separating a dark-blue left margin from the content, a collage of faded stock photos merged in the masthead, small Arial, italic serif tagline, rollover text menu with little triangle markers.'],
    ],
  },
  1998: {
    note: 'The portal. Everything the company does, above the fold, in 10 point.',
    styles: [
      ['The Portal', 'Excite and Netcenter density: a tab row, a search box in a coloured strip, then three columns of small boxes with solid coloured title bars and bullet links. Yellow, navy and white, bold Arial headings, 10 to 12px text. Every feature gets its own box.'],
      ['Translucent Bondi', 'Apple in the iMac year: pure white page, one huge product image floating with a soft shadow, Apple Garamond-like condensed light serif headline, a short clever line, bondi blue accents, a row of four small promo tiles at the bottom.'],
      ['Layered Photoshop', 'Soft drop shadows under everything, a tabbed folder interface drawn as an image, brushed gradients, orange and dark blue, embossed logo, side menu with glow rollovers. The whole layout reads as one sliced PSD on a 640px canvas.'],
      ['Net.art Raw', 'jodi and early designer portfolios: black or white void, monospaced green or red text, ASCII diagrams, blinking fragments, tiny links scattered at odd coordinates, a scroll that goes sideways as well as down. Still lists what the product does.'],
    ],
  },
  1999: {
    note: 'Verdana at 10 pixels, tabs across the top, and a dot-com to sell.',
    styles: [
      ['Tabbed Storefront', 'Amazon-era: a row of rounded folder tabs in muted colours over a dark-blue bar, a search strip, three columns with a narrow left browse list, a centre of product blurbs with small thumbnails, a right column of ranked lists. Verdana small, orange arrows, blue links.'],
      ['Dot-com Launch', 'White page, saturated orange and navy, a bold lowercase logo with a swoosh or orbit, a hero strip with a cut-out person on a flat colour, three numbered steps, a yellow sign-up box on the right, press logos as text. Verdana 11px throughout.'],
      ['Search and Nothing Else', 'A radical act against portals: a white page with a centred colourful serif wordmark, one input, two grey system buttons, a few centred text links, and the rest of the content kept to very short centred lines far below.'],
      ['Loading, Please Wait', 'Full-window dark stage with a centred 700x400 movie panel: metallic interface parts, a circular sci-fi menu, sections that slide open with easing, thin technical lines, tiny caps labels, a loading bar that precedes the entrance. Built with SVG, CSS and small JS.'],
    ],
  },
  2000: {
    note: 'Y2K chrome: blobs, lozenges, and interfaces from a friendly spaceship.',
    styles: [
      ['Chrome Blobject', 'Ice-blue and silver, liquid-metal lettering, capsule shapes with inner highlights, translucent plastic panels, concentric circles and crosshairs in the background, wide extended sans in the Bank Gothic or Eurostile family. Rounded cut-out frames hold the content.'],
      ['Vector Isometric', 'Flat pastel isometric city or office drawn in crisp vectors, with content labels attached to buildings by thin leader lines. White background, 45-degree rules, tiny pixel captions, a small palette of lime, orange and sky. eBoy meets the design portals.'],
      ['Usability Blue', 'Jakob Nielsen approved: no graphics to speak of, liquid full-width layout, pale yellow and light-blue table cells, black Verdana, blue underlined links, a breadcrumb line, a clear one-sentence tagline, summary first and links to details.'],
      ['Boo Boutique', 'Fashion e-commerce ambition: many small grey pop-up style windows with pixel title bars overlapping on a cool grey stage, a product viewer in the middle, an illustrated host giving advice in a small panel, magenta and grey, tiny uppercase sans.'],
    ],
  },
  2001: {
    note: 'Pixel fonts, 1px lines, and designers making sites for designers.',
    styles: [
      ['Pixel Portal', 'Kaliber10000 school: a small fixed panel in the middle of a large muted grey-green field, 1px borders, 8px pixel type, tiny icons, news in narrow scrolling columns, diagonal hatch patterns. Dusty blue, olive and one orange.'],
      ['2Advanced Hangar', 'Flash sci-fi: wide cinematic panel with clouds and machinery in blue-orange dusk tones, angled tech frames, animated counters, tiny white uppercase labels with wide spacing, sections docked in a console at the bottom.'],
      ['XP Luna', 'Friendly Windows XP chrome: rounded blue gradient title bars, a light-blue task pane on the left with collapsible boxes, green start-style action button, sky and hill colours, Tahoma and Franklin Gothic-like headings in soft white.'],
      ['Swiss Flash', 'Strict grid on white with red: Helvetica-like type at two sizes only, large cropped numerals, a horizontal timeline as navigation, blocks that slide on axis, generous emptiness. International Style rebuilt for the browser, no texture at all.'],
    ],
  },
  2002: {
    note: 'Aqua pinstripes and gel buttons. Also the year of the tidy news grid.',
    styles: [
      ['Aqua Gel', 'White page with faint horizontal pinstripes, tabs as glossy translucent pills, blue jelly buttons with a bright upper highlight, soft shadows, Lucida Grande and Myriad-like type, product image large and centred. Mac OS X 10.2 on the web.'],
      ['Standards Pioneer', 'The Wired News redesign: no tables, a flat colour scheme with one strong hue across header, links and rules, Verdana body, simple two or three columns drawn by background colours, a text-resize control, visible pride in clean structure.'],
      ['Photographic Collage', 'Agency Flash with torn photos, scanned textures, tape and handwritten notes, a warm brown and off-white palette, navigation hidden among collage objects, one large horizontal composition that pans.'],
      ['Weblog Three Column', 'Movable Type early template: centred masthead with a small tagline, a middle column of dated entries with permalinks, side columns of links in tiny type, dotted 1px separators, slate and pale-grey palette, Georgia titles over Verdana text.'],
    ],
  },
  2003: {
    note: 'CSS Zen Garden. Same HTML, and suddenly style sheets can be art.',
    styles: [
      ['Zen Garden Botanical', 'A fixed 760px column floating over an illustrated scene, cherry-blossom or leaf drawings creeping in from the corners, parchment and moss colours, Georgia italic headings replaced by lettering, a narrow list on one side styled like a scroll.'],
      ['iPod Silhouette', 'Flat fluorescent panels in lime, pink, yellow and purple, black silhouettes with white product details, almost no text, Myriad-like clean white lettering, one panel after another in equal blocks. Bold, empty and rhythmic.'],
      ['Corporate Liquid', 'Header with a photo strip of smiling professionals under a curved blue gradient edge, horizontal dropdown menu, three equal promo boxes with small icons and more links, grey footer, Arial 12px, navy and silver.'],
      ['Dark Gallery', 'A charcoal page with a small centred portfolio panel, thumbnail strip, thin light-grey text, one saturated accent, date stamps, and thick empty margins. Content sits in a 700px frame with a subtle drop shadow and a pixel icon set.'],
    ],
  },
  2004: {
    note: 'Blogs settle on a rounded blue header and a sidebar on the right.',
    styles: [
      ['Kubrick', 'WordPress default thinking: a 760px white sheet with rounded corners on a light-grey page, a tall blue gradient header block with centred white Trebuchet bold title, Lucida Grande body, one main column and a right sidebar of lists.'],
      ['Faux Column Craft', 'Dan Cederholm period: warm oranges and olive, faux columns, bulletproof tabs, tiny 16px icons beside headings, dotted rules, Georgia headings with Lucida body, everything neat inside a 740px centred box with a hairline border.'],
      ['Early Basecamp', '37signals sales page: long single column of plain confident copy, big black Verdana or Arial headlines, yellow highlighted phrases, hand-cropped screenshots with thin grey borders, quotes from customers down the side, one green sign-up button.'],
      ['Firefox Launch', 'Mozilla product page: blue-to-white gradient header, a large glossy icon overlapping the edge, one huge rounded download button with file size beneath, three feature blurbs with small detailed icons, friendly Trebuchet headlines.'],
    ],
  },
  2005: {
    note: 'Web 2.0 opens for business. Rounded corners, big type, starburst badge.',
    styles: [
      ['Starburst Beta', 'Lime green, sky blue and hot orange on white, a rounded VAG-like logo, a giant one-sentence headline, a starburst seal, diagonal pinstripes in the header, oversized form with huge input, three rounded pastel boxes under it.'],
      ['Tag Cloud Social', 'Flickr and del.icio.us plainness: white page, blue and pink wordmark, small Arial, a photo grid of squares, a weighted tag cloud, lots of blue text links, friendly greetings, almost no chrome. Community data is the design.'],
      ['Ruby Screencast', 'Rails-era project page: white, deep-red accents, a large logo, a numbered path to get started in four oversized coloured blocks, code samples in a dark box, a screenshot of a video player, short boastful sentences in bold Helvetica or Lucida.'],
      ['Newsprint Grid', 'Khoi Vinh and Subtraction: black, white and grey only with one orange accent, an eight-column visible grid, Helvetica and Arial small, strong horizontal rules, dates in the margins, large empty modules left deliberately open.'],
    ],
  },
  2006: {
    note: 'Gloss on everything, and a reflection underneath it.',
    styles: [
      ['Wet Floor', 'Large rounded lettering and icons mirrored on a shiny surface that fades to white, glossy pill buttons with a hard midline highlight, a blue or green radial gradient header, big friendly text, one plump call to action with an arrow.'],
      ['Gradient App Shell', 'Software as a service in its first suit: a dark gradient header with tabs, a hero split into headline and tilted screenshot, a price table with a raised middle column and badge, checklists with green ticks, soft grey gradients behind every box.'],
      ['Vector Swirl', 'Flourishes, floral curls and paint splats growing out of a photo cut-out, sunburst rays behind it, hot pink, brown and turquoise, chunky script or rounded sans lettering, grungy halftone dots at the edges.'],
      ['MySpace Loud', 'Dark tiled background, content modules with thick coloured title bars, a profile box at top left, contact buttons as a grid of icons, a music player panel, glitter accents, centred everything. Affectionate but organised enough to sell the product.'],
    ],
  },
  2007: {
    note: 'The iPhone page: black, silver, reflective, and very sure of itself.',
    styles: [
      ['Black Keynote', 'Black page, product glowing on a reflective floor, silver gradient Myriad-like headline, a thin glossy metallic nav bar with inset separators, small grey copy in three columns under the hero, blue links with a tiny arrow.'],
      ['Badge and Ribbon SaaS', 'Leopard-era software page: a purple-to-blue space aurora header, a big detailed 3D app icon, a glossy download button with price and version, a screenshot with a heavy window shadow, a feature grid with 32px icons, subtle page-curl.'],
      ['Tumblelog Minimal', 'A narrow 500px column on a single flat dusty-blue colour, mixed post types stacked with different treatments (large quote, photo, link, chat), Georgia and Helvetica bold, rounded white cards, small notes on the side.'],
      ['Widget Desktop', 'Netvibes and iGoogle: a themed illustrated header, a three-column board of draggable-looking modules with coloured title bars and tiny minimise icons, tabs above, each piece of content presented as a widget with its own controls.'],
    ],
  },
  2008: {
    note: 'Wood grain, torn paper and coffee stains. The desk is the page.',
    styles: [
      ['Grunge Desk', 'Dark wood or cork background with paper sheets, tape, paperclips, stamps and stains, headings in worn typewriter or hand-drawn type, a notebook page as the content area, navigation as sticky labels. Browns, cream and one faded red.'],
      ['Watercolour Header', 'A tall painted header with washes of teal and orange, birds and foliage, a hand-lettered logo, below it a calm two-column blog layout with Georgia headings, an oversized illustrated footer that ends in a landscape.'],
      ['Big Typography Grid', '960.gs with a strict twelve-column grid, enormous tight Helvetica bold headlines in black, a red accent, wide margins, justified small text, numbered sections, everything on white. Swiss revival led by Jason Santa Maria-style art direction.'],
      ['Single Page Slider', 'jQuery arrives: a centred 960px panel with a coda-slider of tabs and arrow handles, a dark glossy gradient frame, sections sliding horizontally, lightbox thumbnails, tooltips with rounded corners. Charcoal, cyan and white.'],
    ],
  },
  2009: {
    note: 'Letterpress text, subtle noise, and a very large footer.',
    styles: [
      ['Letterpress Dark', 'Charcoal page with fine noise, text pressed in with a 1px light shadow beneath, hairline double borders, a glow behind the hero screenshot, a tidy 960px grid, Helvetica bold headings, muted blue or orange button with inner highlight.'],
      ['Twitter Sidebar', 'Sky-blue cloud background, a white rounded content panel with a pale tinted sidebar on the right, large input at the top asking a question, a stream of short items with square avatars, small grey metadata, Lucida Grande.'],
      ['Illustrated Mascot', 'A cheerful character in a full-width scene with layered hills and clouds, chunky rounded headline, big orange or green button, ribbon labels, a cutaway underground footer where the scene continues. MailChimp and Silverback territory.'],
      ['Magazine Post', 'Art-directed article: every section gets its own background colour and layout, oversized serif ampersands, mixed type sizes locked together, pull quotes, a horizontal colour band. Dustin Curtis and Jason Santa Maria spirit, 900px wide.'],
    ],
  },
  2010: {
    note: 'Web fonts finally work, so everybody sets a headline in Lobster.',
    styles: [
      ['Lobster and Ribbon', 'Script headline in Lobster on a folded 3D ribbon that wraps around the content box, stitched dashed borders, vintage badge seals, a cream textured page, teal, mustard and brick red, League Gothic subheads in capitals.'],
      ['HTML5 Show-off', 'Bold black, white and orange, a shield-like emblem, CSS3 rotated labels, multiple text shadows, border-radius everywhere, a demo area that responds to the mouse, code excerpts as decoration, chunky slab headlines.'],
      ['Parallax Story', 'Nike Better World: full-height scenes of cut-out photography and huge condensed capitals moving at different speeds as you scroll, saturated flat backgrounds, one sentence per scene, dot navigation fixed at the side.'],
      ['App Store Page', 'A large phone mock-up on the right with a real-looking screen, blurred bokeh or linen backdrop, app icon with gloss next to the name, a black store badge button, three short features with embossed glyphs, a tweet quote bar.'],
    ],
  },
  2011: {
    note: 'Linen, leather, stitching. Then somebody resizes the window and it adapts.',
    styles: [
      ['Skeuomorphic Leather', 'A stitched leather header, linen backdrop, paper with torn edge, metal knobs and toggles, real lighting on every control, embossed labels. The feature list becomes a physical object such as a notebook, a mixing desk or an index card box.'],
      ['Bootstrap One', 'Twitter Bootstrap 1 and 2: black gradient top bar, a pale-grey rounded hero unit with huge bold Helvetica headline, one blue gradient button, three columns of heading, paragraph and small button, hairline rules. Honest and unmodified.'],
      ['Responsive Editorial', 'The Boston Globe year: proportional columns, off-white page, Georgia-like news serif and Franklin-like sans, thin rules, content that visibly reflows, large images with captions, quiet red links. Ethan Marcotte tweed and hats restraint.'],
      ['Condensed Poster', 'League Gothic at gigantic size filling the width line by line, two flat colours with a halftone or paper texture, thin decorative rules and stars between lines, content below in tidy columns with small-cap headings. A letterpress gig poster.'],
    ],
  },
  2012: {
    note: 'Tiles, pinned cards, and the first pages with nothing pretending to be paper.',
    styles: [
      ['Metro Tiles', 'Windows 8: a horizontally flowing board of square and double-width flat tiles in cyan, magenta, green, purple and orange, thin Segoe-like type in lower case, simple white glyphs bottom left, no shadows, no radius, huge light section titles cropped at the edge.'],
      ['Pinned Masonry', 'Pinterest: a pale-grey page, five narrow columns of white cards at uneven heights with a faint shadow, image on top, small text and attribution beneath, red script-like logo centred in a white header, everything content and no hero.'],
      ['Subtle Pattern Startup', 'A fixed top bar, a headline in Proxima-like semibold over a softly blurred photo, an email field joined to a bright button, a browser mock-up rising from the fold, light noise pattern sections, circular team photos, a logo strip in grey.'],
      ['Big Photo Retina', 'Full-width photography at double resolution, small white navigation over it, slab serif headline (Museo Slab or Adelle type), sections alternating picture and text at 960 to 1100px, warm filter look, generous line height. Squarespace 6 mood.'],
    ],
  },
  2013: {
    note: 'Flat. iOS 7 strips the texture and long shadows take over.',
    styles: [
      ['Long Shadow Flat', 'Flat UI palette (turquoise, emerald, amethyst, sunflower, alizarin, midnight), full-width colour bands, circular icons with 45-degree long shadows, Lato bold headings, square-cornered solid buttons, simple geometric illustrations, zero gradients.'],
      ['iOS 7 Thin', 'Helvetica Neue ultra-light headline, white and frosted translucent layers, vivid pink-orange and blue-cyan gradients in small doses, hairline separators, text-only buttons in blue, a thin outlined phone, lots of white.'],
      ['Scroll Cinema', 'Snow Fall: a full-screen opening scene with a slow moving background, a serif title at the bottom, then a narrow text column interrupted by full-bleed media and animated maps or diagrams that play as they enter. Black, white, cold blue.'],
      ['Slab and Hipster Mark', 'Crossed-arrows badge logo holding initials, muted photo with dark overlay, wide-tracked uppercase sans mixed with slab serif, thin line dividers with a centred icon, circle-cropped images, cream and slate colours.'],
    ],
  },
  2014: {
    note: 'Full-screen photo, ghost button, thin white type. You remember the hero.',
    styles: [
      ['Ghost Button Hero', 'A 100vh photo or video backdrop with a dark overlay, a centred thin or semibold white headline, one line under it, a transparent button with 1 to 2px white outline, a bouncing down chevron, then three line-icon columns and alternating image rows.'],
      ['Material Paper', 'Google Material at launch: bold indigo, teal or deep orange app bar, a pink floating round button straddling two surfaces, paper sheets with precise shadows, Roboto on an 8px rhythm, ink ripples, large geometric colour planes meeting at edges.'],
      ['Medium Reading Room', 'White page, one 700px column, a large serif body near 21px, bold sans title, huge full-bleed image breaks, pull quotes with a side rule, a tiny fixed bar, a green accent. The landing page is written as an essay.'],
      ['Card Interface', 'Everything is a rectangular card of uniform width: photo, title, meta, action. Pale grey page, 2 to 3px radius, fine shadows that lift on hover, filter pills above, hamburger icon, blue and coral accents, Open Sans or Proxima-like type.'],
    ],
  },
  2015: {
    note: 'The SaaS template hardens: hero, logos, three icons, testimonial, footer.',
    styles: [
      ['Stripe Diagonal', 'Slanted section dividers cutting through clean blue-to-violet and green gradients, a precise product illustration or device on the seam, white space, small uppercase labels, Camphor-like humanist sans, code sample next to copy, pill buttons with a slight lift.'],
      ['Split Screen', 'The viewport divided into two equal halves with contrasting colours or a photo beside a solid field, each with its own headline and action, halves swapping sides as you go down, large Brandon or Gotham-like capitals.'],
      ['Hand-drawn Line Icon', 'Slack-like friendliness: a plum or teal hero with a tilted product shot, a confident Lato headline, playful multicolour accents, thin two-tone line icons in circles, a testimonial with a round portrait, rounded 4px buttons.'],
      ['Monochrome Agency', 'Black and white only, a very large grotesk statement as the hero, project tiles full-bleed with colour only on hover, a hamburger menu that opens to a full-screen list, custom cursor, smooth page wipes, tiny text in corners of the viewport.'],
    ],
  },
  2016: {
    note: 'Duotone photos and Montserrat capitals. Spotify colours leak everywhere.',
    styles: [
      ['Duotone', 'Photography mapped to two hot colours such as magenta and navy or green and violet using blend modes, huge heavy geometric sans, blocks of a single vivid flat colour, big quotes over imagery, circular crops. Spotify Year in Music energy.'],
      ['Geometric Memphis', 'Squiggles, dots, triangles and thick zigzags scattered in the margins, pastel pink, mint and yellow with black outlines, a bold sans headline, tilted photo cards, patterned section dividers. The eighties revival as every start-up knew it.'],
      ['Chat Interface', 'Conversational landing page: the story unfolds as message bubbles with avatars and typing dots, quick-reply chips act as navigation and calls to action, a single narrow column, soft blue and grey, friendly emoji used sparingly.'],
      ['Cinemagraph Luxury', 'Near-black page with one slow, almost still moving scene, wide-tracked thin capitals, a vertical text label on the edge, slide numbers 01 / 04, content revealed by horizontal wipes, gold or cream accents, Playfair-like high-contrast serif.'],
    ],
  },
  2017: {
    note: 'Pilot-turquoise gradients on one side, giant plain Grotesk on the other.',
    styles: [
      ['Plain Grotesk Poster', 'Integrated 2017: white page, all text in one large tightly set neo-grotesk capital size, stacked in two or three columns that double as navigation, one uncropped colour photo placed off-centre, tiny capitals for links in a corner. No buttons, no icons, no decoration.'],
      ['Turquoise Line Icons', 'A full-bleed blue-to-turquoise-to-lime diagonal gradient, outlined white numerals or headline with stroke only, thin lime and blue line illustrations of tools overlapping the letters, Poppins-like geometric sans, white content sections beneath.'],
      ['Broken Grid', 'Overlapping images and type: a headline crossing the edge of a photo, offset columns, small vertical captions, geometric colour blocks in yellow sliding behind pictures, plenty of white, parallax offsets on scroll. CSS Grid used in anger.'],
      ['Outdoor Editorial', 'Epicurrence: a warm sunlit photograph bleeding off one corner, an orange condensed headline overlapping it in short stacked lines, a round enamel-pin badge, off-white paper background, narrow centred copy, one small red rectangular button.'],
    ],
  },
  2018: {
    note: 'Illustrated people with tiny heads discover the purple gradient.',
    styles: [
      ['Big-limb Illustration', 'A hero scene of flat characters with long limbs and small heads in purple, coral and navy, potted plants, floating interface panels, a rounded sans such as Circular, organic blob shapes behind each section, soft coloured shadows beneath buttons.'],
      ['Variable Brutalism', 'Bloomberg and Balenciaga bluntness: default-looking Arial or Times, black borders, plain tables, raw blue links, stretched or distorted headline type, marquee strips, abrupt colour changes, no radius, no shadow. Content presented as a system listing.'],
      ['Isometric Tech', 'Dark indigo page, glowing isometric servers, chips and blocks linked by dotted light paths, violet-to-cyan gradients, a two-column hero, numbered protocol steps, token-sale style stat row using only real figures, geometric sans.'],
      ['Dropbox Clash', 'The rebrand look: loud unexpected pairs (maroon on sky blue, mustard on lilac), a very wide or very condensed grotesk at mixed widths, colour-field split layouts, art-school photos with one flat colour removed, wobbly pencil illustrations.'],
    ],
  },
  2019: {
    note: 'Soft serifs, oat-milk palettes, and a sans that everyone calls friendly.',
    styles: [
      ['Direct-to-consumer Serif', 'A warm soft serif in the Cooper or Recoleta family at large size, muted terracotta, sage, blush and cream colour blocks, product shot on a plinth with hard sunlight and shadow, arched image frames, pill buttons, a scrolling strip of short claims.'],
      ['Dark Mode Product', 'Near-black grey page, a crisp interface shot with thin borders, one electric accent, medium-weight sans at 56 to 72px, feature rows with small animated diagrams, muted secondary text. macOS Mojave and early developer tools.'],
      ['Kinetic Type', 'Oversized outlined and filled words repeating in rows that move opposite ways on scroll, black on one saturated background, a round draggable cursor label, images revealed under words when hovered, almost everything made of text.'],
      ['Notion Sketch', 'White page, black ink illustrations of people with minimal shading, a heavy black sans or serif headline centred, one small solid button, a plain product screenshot with rounded corners, understated grey text and hand-made charm.'],
    ],
  },
  2020: {
    note: 'Neumorphism is announced, admired, and used by almost nobody.',
    styles: [
      ['Neumorphic', 'One pale grey-blue surface from which every card, toggle and button is extruded or pressed using paired light and dark soft shadows, one saturated accent, rounded 24px shapes, dial and slider motifs. Keep text dark enough to read.'],
      ['Big Sur Colour', 'Rich multi-stop gradient waves, translucent sidebar panels, rounded-square icons with depth, a large SF-like tight headline, generous centred product window, colour mesh leaking from behind it, smooth sticky scroll sequences.'],
      ['Community Cream', 'Off-white page, chunky black serif headline, hand-drawn squiggles, underlines and stars around words, stickers rotated a few degrees, bright primary spots, overlapping avatars, black pill button. The no-code and newsletter economy look.'],
      ['Hey Manifesto', 'A letter as a landing page: narrow column of opinionated copy in large bold sans, a signed ending, blue-violet and yellow highlights, multicolour gradient logo mark, feature list as long scroll of titled paragraphs and annotated screens.'],
    ],
  },
  2021: {
    note: 'Glass cards float over an aurora. 3D hands hold the phone.',
    styles: [
      ['Glass Aurora', 'Blurred orbs in violet, blue and pink on a deep or pale background, frosted translucent cards with a 1px light edge, large geometric sans, floating overlapping panels of interface, glowing button, noise over the gradient.'],
      ['Clay 3D', 'Soft matte 3D objects and rounded hands with pastel lighting, drawn here as layered CSS and SVG forms, lilac, peach and butter backgrounds, bubbly heavy sans, big-radius cards of different colours, playful tilt on hover.'],
      ['Web3 Holographic', 'Black page with iridescent foil gradients, a wide extended sans in capitals, thin grid lines and coordinates, rotating emblem, ticker strip, large rounded outline containers, numbered roadmap. Use only the source facts.'],
      ['Neo Grotesk Editorial', 'Off-white and black with one acid colour, an elegant narrow serif italic mixed inside a grotesk headline, large rounded image containers, small arrow-in-circle buttons, index numbers, wide 12-column spacing, smooth inertia feel.'],
    ],
  },
  2022: {
    note: 'Gumroad turns pink, borders turn black, and shadows lose their blur.',
    styles: [
      ['Neobrutalist', 'Flat pink, yellow, blue and mint blocks, 2px black borders on everything, hard offset black shadows that collapse on press, heavy grotesk headline, sticker shapes and starbursts, uneven grid. Loud but strictly organised.'],
      ['Linear Gradient Dark', 'Near-black page, headline with a white-to-grey fade, a thin glowing horizon arc, product window tilted in perspective with light sweeping along its border, keyboard key motifs, tight Inter-like type, purple-blue haze kept low.'],
      ['Y2K Return', 'Chrome stars, lens flares, bubble lettering, low-res photo cut-outs, lime and icy lilac, sticker sheets, browser-window frames, a mix of pixel and wide type. Made by people who were toddlers the first time, so cleaner and more ironic.'],
      ['Anti-design Index', 'A portfolio-like plain list: small system-sized text in a corner, huge emptiness, table rows with thin rules, images that appear next to the pointer, one very large word at the bottom cropped by the edge. Black, white and link blue.'],
    ],
  },
  2023: {
    note: 'Every start-up page is dark, tight, and lit from behind.',
    styles: [
      ['Lit From Behind', 'Black page, spotlight cone above the headline, cards with gradient hairline borders that follow the pointer, dotted or grid backdrop fading at the edges, metallic text, small pill announcement above the title, sequence of product close-ups.'],
      ['Bento Keynote', 'An Apple-event summary slide as a page: one large rounded grid of unequal tiles, each making a single claim with a big number, icon or cropped interface, tight bold type, light-grey or black tiles with a few vivid ones. The grid is the whole page.'],
      ['Warm Human Serif', 'A reaction to dark tech: cream or clay page, large quiet serif headline, simple hand-cut shapes or line drawings, muted orange and ink colours, comfortable 18px text, few sections. Early AI-lab and slow-software mood.'],
      ['Type Foundry Utility', 'Oversized neutral grotesk, monospaced labels, visible column lines, small technical metadata in the corners, single orange or signal-green accent, specimen-like tables. Teenage Engineering manuals meet a type specimen.'],
    ],
  },
  2024: {
    note: 'Instrument Serif in italics, one word at a time.',
    styles: [
      ['Italic Serif Accent', 'White or warm grey page, tight sans headline with one phrase in Instrument Serif italic, a soft painted landscape or cloud photo as hero backdrop inside a rounded container, floating navigation pill, quiet logo row, delicate borders.'],
      ['Blueprint Lines', 'Dashed and solid hairlines outlining every section with small crosses at the intersections, white page, black buttons, monospaced captions, diagrams with moving dashes, feature cells divided by rules not cards. Developer-tool precision.'],
      ['Retro Mac Cute', 'PostHog and friends: beige desktop with overlapping windows, chunky illustrated mascots, system-like title bars, visible humour, thick buttons with a pressed bottom edge, tabs and docs-like sidebars, yellow, red and blue on cream.'],
      ['Swiss Super-size', 'One headline word larger than the viewport, white and a single saturated red, blue or orange, extreme contrast between 300px and 14px type, images as small precise rectangles on a grid, hard alignments, page as a set of posters.'],
    ],
  },
  2025: {
    note: 'Dithering, ASCII and pixel type. Also glass again, now liquid.',
    styles: [
      ['Dithered Mono', 'One-bit or two-colour dithered images and gradients made with patterns or canvas, monospaced and pixel display type, off-white with orange or cobalt, square corners, thin rules, small animated ASCII fields, terminal-like install line.'],
      ['Liquid Glass', 'Clear refractive controls floating over full-bleed colour or photography, bright rim highlights, capsule navigation that seems to bend what is behind it, large rounded concentric shapes, bold compact headline, content always visible beneath.'],
      ['Old Money Editorial', 'Engraving-style illustrations or botanical plates, cream stock, dark green or oxblood, a refined high-contrast serif with small caps, wide margins, footnotes, centred title page composition, contents list with leaders. Tech pretending to be a private press.'],
      ['Industrial Instrument', 'A page built like a hardware panel: light-grey casing, engraved labels, dials, LEDs, dot-matrix readouts showing real facts, orange key action, tight grid of modules with screws and part numbers taken from the source headings.'],
    ],
  },
}

export const FIRST = 1995
export const LAST = 2025
