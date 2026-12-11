# THE WOK — COMPLETE REFERENCE BUNDLE

Source repo: https://github.com/alagappan567/restaurant-premium
Goal: exact frame-by-frame replica of the site shown in the attached video and screenshots, desktop + mobile, including all 3D/interactive states.


---
# FILE: README.md

# The Wok — Chinese Kitchen & Cocktail Bar website (making of)

A one-page restaurant website for **The Wok — Chinese kitchen by the sea**: a rotating dinner table you can spin, a menu book whose pages turn as you scroll, a cocktail reel, a build-your-own-table pre-order and a one-screen booking form.

This repo shows **how it was made**: screenshots of every section, the prompts used to design and build each part, the process, and pseudocode for the interactive pieces. The source code itself is private.

| | |
|---|---|
| **What** | Static one-page site: HTML, CSS and vanilla JavaScript (no framework, no build step) |
| **Built with** | An AI coding agent (Claude Code) driven by short prompts and screenshots, section by section |
| **Images** | Food flat-lays made with an image model in one chat so they share one style; venue photos from the restaurant |
| **Video** | Three short kitchen clips (wok fire, steam station, line cooks) |

**Read next:**
- [PROMPTS.md](PROMPTS.md): the realistic prompt for every section, plus the image prompts
- [HOW-WE-MADE.md](HOW-WE-MADE.md): the process, decisions and performance work
- [PSEUDOCODE.md](PSEUDOCODE.md): how the interactive parts work, in plain pseudocode

---

## Screenshots

### 1. Hero: the rotating table
A round table seen from above. The table turns to each signature dish, with its name, price and a "view the dish" button.
![Hero rotating table](screenshots/01-hero-rotating-table.png)

### 2. Set your own table
Tap dishes to place them on the table. A live "Your table" ticket adds up the total, and the order carries into the booking form as a pre-order.
![Set your own table](screenshots/02-set-your-own-table.png)

### 3. The kitchen
A full-width kitchen video with the brand line, then combo cards (party box, roast duck feast, wok & spritz for two, sunset table for six).
![Kitchen](screenshots/03-kitchen.png)

### 4. Dining at The Wok
Expanding photo strips. Hover on a laptop, tap on a phone (on phones, scrolling also opens them one after another).
![Dining strips](screenshots/04-dining-strips.png)

### 5. Cocktail reel
A pinned section. Vertical scroll moves the cocktail cards sideways, the cards wobble with the scroll speed, and a jelly ribbon of cocktail names stays with the section.
![Cocktail reel](screenshots/05-cocktail-reel.png)

### 6. Offers
A promo slider: dim sum brunch feast, happy hour, and more.
![Offers](screenshots/06-offers.png)

### 7. The menu book
"Open the book": a 3D menu whose pages turn as you scroll, with chapter chips (Cover, Dim Sum, From the Wok, Roast, Noodles & Rice, Bar & Tea, Tasting).
![Menu book](screenshots/07-menu-book.png)

### 8. Fire & Steam
Two kitchen stations in one frame. A drag handle wipes between the fire video and the steam video.
![Fire and steam](screenshots/08-fire-and-steam.png)

### 9. Every night has a mood
An auto-scrolling strip of bar nights. Hover or tap a card and it lifts, and its details open underneath.
![Every night has a mood](screenshots/09-every-night-has-a-mood.png)

---

*Restaurant name and content are the client's. Shared as a portfolio case study.*


---
# FILE: PROMPTS.md

# Prompts

Below are the prompts, one per section, the way they were actually given to the coding agent: short, specific, usually with a reference screenshot attached. After each first build came a few rounds of "fix this" prompts. The useful ones are listed too, because most of the quality came from those rounds.

The image prompts for the food photos are at the end.

---

## 0. Brief (first message)

> Build a one-page website for "The Wok – Chinese kitchen by the sea", a premium Chinese restaurant with a cocktail bar on the beach. Colours: deep crimson, sun yellow, cream, white. Fonts: a wide heavy sans for headings (Archivo Expanded), a condensed poster font for dish and cocktail names (Anton). Plain HTML, CSS and JS only, no framework. Everything has to look very realistic and premium, load fast, and work perfectly on phones. Keep all content (dishes, prices, nights, hours) in one data file so I can edit it.

## 1. Hero: rotating table

> The first screen is a round dinner table seen straight from above, on a cream linen cloth. Put 8 dishes in a ring. The table rotates so one dish at a time faces the reader, with its name in big condensed letters on the left, the price, and a "View the dish" button. Arrows and a drag both rotate it. When a dish is opened, small loose ingredients (chilli, star anise, garlic, lime) fly out around it. Use my transparent dish PNGs. No 3D engine, just CSS transforms.

Follow-ups:
> The dish photos look soft on a big screen. Load a small version first and swap in the big one after it's decoded.
> Add an "Open now · until 23:30" pill that reads the real opening hours.

## 2. Set your own table

> New section "Set your own table". White background, 16:9. Big round table on the left, a one-column dish list on the right with tabs (To start, From the wok, From the roast, Noodles & rice, Something sweet). Tapping + puts the dish on the table with a little drop animation and a ×2 badge if added twice. A sticky "Your table" ticket shows the items and a live total in ₹. "Order with my booking" scrolls to the booking form and carries the order along.

## 3. Kitchen

> Kitchen section: full-width looping video of the wok station, dark overlay, headline "Clean flavours, fierce fire, honest ingredients", a "See the menu" button. Under it, 4 combo cards with photo, tag (Chef's pick, Signature, Date night, Group), rating, old price crossed out and the saving.

## 4. Dining at The Wok

> "Dining at The Wok": a row of tall photo strips (roast duck, dim sum, wok station, hand-pulled noodles, oolong service, Sichuan pantry, dumpling bar, the bar, long tables). One is open wide with its name; the others are thin with vertical labels. Hover opens on laptop. On mobile stack them vertically.

Follow-up:
> On mobile, when I tap a strip it should open that one, but it jumps back to another one.
*(Cause: scroll-driven opening overrode the tap. Fix: after a tap, scroll-opening stays off until you scroll about a third of a screen.)*

## 5. Cocktail reel

> Cocktail section: huge headline "Wildly / Seriously / Deliciously" typing and deleting the first word, then "DELICIOUS." Below, 8 cocktail cards with big orange numbers 01–08. Pin the section and turn vertical scroll into horizontal movement of the cards; the cards tilt a little with the scroll speed. A progress bar "01 / 08" at the bottom.

Follow-up:
> The jelly ribbon with cocktail names should stay with this section on laptop and mobile.

## 6. Offers

> A promo slider in a rounded card: "Hand-folded dim sum brunch feast, Saturday & Sunday, save 30%", "Happy hour", etc. Dish photo on the right, arrows, dots.

## 7. Menu book

> Make the menu a real book. Section "The Menu – Open the book". A closed leather cover with the logo; scroll and the cover opens; keep scrolling and pages turn one by one like paper (slight bend, shadow on the turning page). Left page is a full photo with the chapter name, right page is the dish list with Chinese characters, veg/non-veg marks and dotted leaders to the price. Chapter chips under the book jump to a spread. On phones show one page width and bigger text.

Follow-ups:
> On mobile there's empty space under the book. Remove it and bring the next section up.
> On laptop and mobile the menu text must be sharp and clear.
*(Cause: pages lying flat still had a tiny 3D depth, which scales the text under perspective. Fix: flat pages go to exactly zero depth and only the top page of each pile is drawn.)*

## 8. Fire & Steam

> Two stations, one frame: the fire video on one side and the steam video on the other, with a round drag handle to wipe between them (it sweeps gently by itself until touched). Labels "02 Fire – wok hei at 400°" and "03 Steam – bamboo, slow & soft". Big outlined marquee text "Fire & Steam · Wok Hei · Dim Sum" behind. Add a "Book a reservation" button and a small "Pick your seat in 3D" card.

## 9. Every night has a mood

> Crimson rounded section "At the bar this week – Every night has a mood." An endless auto-scrolling strip of tilted photo cards, each with a day pill and the night's name (Sunset Sessions, Neon Fridays, Ladies Night, Live Sets…). Pause on hover.

Follow-up (with a screenshot of a reference site):
> The explanation should come like this: card = photo + white title bar with a round arrow; the active card lifts and opens a details panel underneath (Category / value, then the description).

## 10. Booking

> One-screen booking card: "Book a table." Date chips (today plus the next days, closed days greyed out), time chips, seat zones with photos (Bar counter, Terrace, Lounge, Sunset deck), guests stepper, name, phone. "Request my table" and "Book in 3D view". On laptop a rotating photo panel with a live ticket that fills in as you choose.

Follow-up:
> On mobile it's too congested. Make it next level with an image.
*(Phones now get the rotating photo as a short cover with the title sitting on it.)*

## 11. Performance pass

> Now optimise load time. Everything should be smooth on mobile, laptop and all devices. All photos and videos stay high quality, but the site has to be fast.

---

## Image prompts (food flat-lays)

All 10 images were made **in one chat** so the light, plates and colour match. Each is placed separately in code.

> I'm building a premium Chinese restaurant website ("The Wok – Chinese Kitchen"). It has an interactive section showing a round dinner table from directly above: 8 dishes sit in a ring on a cream linen tablecloth, the table rotates to each dish, and when a dish is opened, small loose ingredients appear around it. I place every image separately in code, so I need 10 SEPARATE images, one after another, all in exactly the same style. Make image 1 now, then continue with the next each time I say "next".
>
> **Rules for every image**
> - Camera exactly straight down from above (90° top-down flat lay). No perspective, no tilt, no angle.
> - Soft warm daylight from the top-left, soft short shadow toward the bottom-right. Same light in every image.
> - High-end editorial food photography, photorealistic, rich natural colours, very sharp, appetising.
> - Tableware: round, handmade matte off-white speckled stoneware with a thin dark-brown rim, the same set in every image.
> - Images 2–10: transparent background (PNG with alpha). Only the object and its own soft shadow. No tablecloth, no hands, no text, no logos, no chopsticks crossing the edge.
> - Dishes: plate/bowl perfectly round, centred, filling ~90% of a 1024×1024 square.
>
> **The 10 images**
> 1. **linen**: a seamless tileable texture of cream/beige woven linen, flat and evenly lit, fine visible weave, no folds, no shadows, no vignette.
> 2. **dish-xlb**: round bamboo steamer, lid off, lined with a cabbage leaf, 6 xiao long bao with fine pleats, a shaving of black truffle on each.
> 3. **dish-wontons**: shallow bowl of 8 silky red oil wontons in glossy Sichuan chilli oil and black vinegar, crushed peanuts, sesame, spring onion.
> 4. **dish-kungpao**: kung pao prawns: glossy tiger prawns, dried red chillies, roasted cashews, spring onion, Sichuan peppercorns, dark shiny sauce.
> 5. **dish-greens**: fire-tossed baby pak choi, wok-charred edges, golden fried garlic, a few dried chillies.
> 6. **dish-duck**: sliced Cantonese roast duck, mahogany lacquered skin fanned in an arc, plum sauce, cucumber and spring-onion batons.
> 7. **dish-dandan**: deep bowl of dan dan noodles in red chilli-sesame sauce, crispy minced chicken, peanuts, spring onion, 2 bok choy leaves, not yet mixed.
> 8. **dish-friedrice**: prawn wok fried rice, smoky golden jasmine rice, egg, pink prawns, spring onion, a spoon of XO sauce on top.
> 9. **dish-mango**: mango pomelo sago: bright mango cream, sago pearls, mango cubes, pomelo bits, a small mint leaf.
> 10. **props**: one square image with 14 small loose ingredients in a 4×4 grid, none touching: dried chilli, fresh red chilli, star anise, garlic bulb, halved lime, ginger, spring onion, coriander, bok choy leaf, Sichuan peppercorns, 3 cashews, lychee, mint sprig, mango cubes.
>
> If you cannot make a transparent background, use a perfectly flat solid pure black background instead.


---
# FILE: HOW-WE-MADE.md

# How we made it

## 1. Start from content, not layout
Every dish, price, cocktail, bar night, opening hour and offer lives in one data file. Sections read from it. The owner can change a price without touching any layout, and the same dish data feeds the hero table, the "Set your own table" list, the menu book and the pre-order total.

## 2. One section at a time, with screenshots
Each section was built from a short prompt (see [PROMPTS.md](PROMPTS.md)). Then we looked at a real screenshot on a laptop and a phone, and sent a "fix this" prompt. Most sections took 2–4 rounds. Reference screenshots from other sites ("the explanation should come like this") were the fastest way to describe an interaction.

## 3. Images that belong together
- **Food flat-lays:** all 10 were made in one image-model chat with fixed rules (top-down camera, light from top-left, the same stoneware, transparent background), so they sit on the same table without looking pasted. Each dish ships in two sizes: a small one for the first paint, then a large one swapped in after it decodes.
- **Venue and bar photos:** the restaurant's own photos, converted to WebP and sized for where they appear.
- **Video:** three short kitchen clips. Each has a poster image so the frame is never empty.

## 4. Motion without a 3D engine
Everything moves with CSS transforms driven by small scripts:
- the **hero table** is a rotated circle with counter-rotated dishes;
- the **menu book** is a stack of page "leaves" with 3D rotateY flips, driven by scroll position;
- the **cocktail reel** is a pinned section where vertical scroll becomes horizontal movement;
- the **jelly ribbons** are SVG text on a wavy path that ripples and reacts to the mouse.

## 5. Mobile is its own design
Not just "shrink it":
- the dining strips stack vertically and open as you scroll (a tap wins over the scroll);
- the menu book shows one page width with larger text, and the next section slides up into the empty space under it;
- the booking card becomes one screen with the photo as a short cover;
- the bar-night cards open their details on tap.

## 6. Performance pass
We measured with a headless browser: bytes per section, and frame rate while scrolling, on a laptop profile and a slowed-down phone profile (slow 4G, 4× slower CPU). Then we fixed what the numbers showed:

| Problem found | Fix |
|---|---|
| A 3.5 MB kitchen video downloaded on page open (phones) | Videos load only when scrolled near, play only while visible, and pause off-screen |
| Full-size videos on phones | A separate 540p phone version of each clip (35–55% smaller); laptops keep full quality |
| A hidden animated ribbon under the bottom ticker redrew its shadow every frame | Removed. Same-section scroll test went from 19–43 fps to a steady 48–54 fps |
| Scroll scripts re-measured the page layout every frame (reel, nav, book, parallax) | Positions measured once and re-measured only when the page size changes; loops skip frames where nothing moved |
| Embers drew a canvas blur on every particle | One pre-blurred glow sprite, drawn many times |
| Two unused font families were downloaded | Removed; the remaining fonts load in one request |
| Menu text looked soft | Pages lying flat use exactly zero 3D depth; the book snaps to whole pixels |

What we did **not** do: squeeze the photos harder. They were already near the limit, and more compression would have shown.

## 7. Checks before each hand-off
- Screenshot at 1600×900 (laptop) and 390×844 (phone) after every change.
- Tap tests on the touch profile for strips, cards and the booking flow.
- A load-and-scroll run that lists the biggest downloads, so nothing heavy slips in unnoticed.


---
# FILE: PSEUDOCODE.md

# Pseudocode

Plain-language pseudocode for the interactive parts. It's not the real code; it shows the logic.

---

## Hero: rotating table
```
dishes = DATA.signatureDishes            // 8 dishes
place each dish on a circle at angle i * 360/8
current = 0

function goTo(i):
    current = wrap(i, 0..7)
    table.rotation = -current * 45deg    // bring dish i to the front
    each dish.rotation = +table.rotation // dishes stay upright
    show name, price, description of dishes[current]

arrows      -> goTo(current ± 1)
drag        -> rotate with the pointer; on release snap to the nearest dish
"View dish" -> zoom the plate, fly ingredient sprites out around it

image loading:
    show small dish image first
    load the big one in the background; swap it in only after it has decoded
```

## Set your own table
```
order = {}                              // dishId -> quantity
on "+" for dish d:
    order[d] += 1
    drop the dish onto the next free spot on the table (small fall + bounce)
    if order[d] > 1: show "×n" badge on that plate
    update ticket: list lines, total = Σ price * qty
on "Order with my booking":
    save order summary
    scroll to booking form; show "Pre-order · ₹total · items…" line there
```

## Menu book (scroll-driven page turns)
```
leaves = all page sheets (front + back face each)
section height = viewport * (1 + pages * 0.8)        // room to scroll
measure section top/height once; re-measure on resize

every animation frame (only while the section is near the screen):
    target = (scrollY - sectionTop) / (sectionHeight - viewport) mapped to 0..pages
    p = p + (target - p) * 0.09                      // smooth follow
    if p and the hover peek haven't changed: skip the frame
    for each leaf i:
        t = ease(clamp((p - i - 0.1) / 0.8, 0, 1))  // 0 = right side, 1 = turned
        if t is exactly 0 or 1:
            lay it flat with NO depth (keeps the text pixel-sharp)
            draw it only if it is the top page of its pile
        else:
            lift = sin(pi * t)
            rotateY(-180 * t), raise by lift, small bend, darken while lifted
    centre the book: closed cover centred, open spread centred (rounded to whole px)

chapter chip click -> smooth-scroll to that spread's scroll position
phones: when the pin ends, pull the next section up into the empty space below the book
```

## Cocktail reel (vertical scroll -> horizontal cards)
```
reel height = viewport + (trackWidth - viewport) + extra hold
cache reelTop, reelSpan (re-measure when the page size changes)

every frame:
    if the reel is off screen and settled: do nothing
    p = clamp((scrollY - reelTop - hold) / (reelSpan - 2*hold), 0, 1)
    x = x + (-p * maxX - x) * 0.1                    // eased
    track.translateX(x)
    wobble = (target - x) * small factor             // cards tilt with speed
    update progress bar and "0n / 08" only when p changed
```

## Jelly ribbon
```
centre line = chain of points with a slow sine sway
text flows along the path and scrolls sideways at a constant speed
the mouse pulls nearby points and pushes them apart as it crosses
runs only while the ribbon is on screen
```

## Dining strips (mobile tap vs scroll)
```
open(strip): mark it open, others closed
laptop: hover -> open
phone:
    on scroll: open the strip under 55% of the screen height
    on tap: open it and remember scrollY
        ignore scroll-opening until the user has scrolled ~1/3 screen further
```

## Every night has a mood (cards)
```
items = 4 weekly nights + extra bar photos with captions
render the list twice side by side; CSS animates translateX(-50%) forever (seamless loop)
card = photo + day pill | white bar: title + round arrow | hidden details panel
hover (laptop) or tap (phone):
    straighten + lift the card, fill the arrow red
    open details panel (When: day, description)
    pause the strip while a card is open
```

## Lazy videos
```
for each video with data-src:
    when within 600px of the screen:
        src = (small screen or data-saver) ? phone version : full version
    when ≥15% visible: play
    when not visible: pause
```

## Booking card
```
days  = today + next N days; closed days disabled (from opening hours)
times = slots for the chosen day
zones = Bar counter / Terrace / Lounge / Sunset deck (photo chips)
guests stepper 1..20, name, phone
every change -> update the live ticket (date, time, guests, seat)
submit -> validate -> stamp "Requested" on the ticket
```

