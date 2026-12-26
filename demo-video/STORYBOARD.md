# Tales for Nights: product showcase, storyboard

Length 2:57, 1920 x 1080, 60 frames per second. Every screen is the real app with sample data; nothing in the interface is drawn or invented. Times and moves live in `remotion/edit.mjs`.

## Idea: one lamp left on

The film follows real pieces of writing instead of a list of features. "The Lighthouse Keeper's Last Letter" is found, read, liked, answered and managed by its writer. "The Last Window on Hill Road", sent by a guest, goes from the form to the review queue to the site. The app's own theme switch turns the whole film from night to morning, and the real quote card turns it back.

Two other ideas were put aside: a day in the life of one editor (hides the reader), and a tour by module (reads as a manual).

## Look and movement

- Night `#0E0D0B`, morning `#F4F1E9`, ivory text, antique gold used only for light and for what is pressed. Instrument Serif for titles, Outfit for small text, both from the app.
- A new part starts with the page as a card beside one large word. The camera then moves into the page until the text is easy to read. No tilted screens.
- The cursor is the narrator's hand: a click causes the next picture.
- Scene changes have a cause: scroll, theme switch, page push, the saved quote card, the sent form.

## Scenes

| Time | Scene | On screen | Change into the next scene |
| --- | --- | --- | --- |
| 0:00 | Opening | "Some things can only be said after midnight." Then a wall of loud words, cut to silence | Black, one beat of quiet |
| 0:09 | The name | The landing art builds in layers. "Read. Write. Run it all." | The art lands exactly where the home page draws it |
| 0:20 | Home | Landing page scroll through Tales, Charm and Raw | The scroll brings the next page up |
| 0:28 | Tales | Search by title, tag or author; results change while typing | The click on the tale opens it |
| 0:36 | Reader | Slow reading, then dark to light with the theme switch | The light sweep covers the film |
| 0:48 | Charm | Short lines, theme music button, like | Page push |
| 0:54 | Raw | Confessions, "Download quote card" | The saved card grows until its dark paper fills the frame |
| 1:03 | Conversation | Like, comment; the writer replies and pins | Page moves up |
| 1:18 | Write | Sign up, title, tags, overview, formatting, preview, publish | Publishing opens the dashboard |
| 1:34 | Dashboard | Tales, Raws and Charms with likes and comments; reader responses | Same page |
| 1:42 | Recycle bin | Delete, open the bin, restore | A light page rises |
| 1:48 | Anyone | The guest form, no account | The sent page shrinks into the review queue |
| 1:57 | Review queue | Read, schedule or publish, note to the author, publish | Page moves up |
| 2:11 | Admin | All content; user details, deactivate, reactivate | Fade to night |
| 2:24 | Trust | Four lamps light, one for each promise | Fade |
| 2:36 | Phone | Three real phone screens, app icon, share cover | Fade |
| 2:44 | Close | "Give it a place to stay." Name and the site's own line | Fade to black |

## Sound

- Narration: `narration/script.json`, voice made on this computer with Kokoro.
- Music: written for this film in `audio/score.html` (piano, strings, soft pulse). It is minor at night, moves to F major when the theme turns light, and ends in D major.
- Sounds only for things that are seen: clicks, keys, pages, the quote card.
