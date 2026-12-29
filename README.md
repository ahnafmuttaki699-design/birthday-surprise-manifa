# Birthday Surprise for Manifa

A mobile-friendly romantic birthday surprise web app, published with GitHub Pages.

## Live app
https://ahnafmuttaki699-design.github.io/birthday-surprise-manifa/

## Flow
1. Secret code screen (default code: 888) with a cute try-again message
2. Her photo floats up with falling rose petals
3. "Happy Birthday, Manifa!" typed letter by letter, with background music and a mute button
4. Photo memory gallery with captions
5. "Why I love you" - 10 hearts, each revealing one reason
6. Birthday cake - tap every candle to blow it out, make a wish, confetti
7. Final surprise - your video plus a love letter

## How to personalize (easy)
Everything personal is in **`config.js`** at the top of the repo:

- `secretCode` - change the 3-digit code (default `888`)
- `girlfriendName` - her name in the typed message
- `heroPhoto` / `heroCaption` - her main photo
- `gallery` - photo paths + captions for the memory gallery
- `reasons` - the 10 love reasons, one per heart
- `musicSrc` - leave empty for the built-in Happy Birthday melody, or upload
  `assets/music.mp3` and set `musicSrc: "assets/music.mp3"`
- `videoSrc` - upload your video as `assets/my-video.mp4` and set
  `videoSrc: "assets/my-video.mp4"`
- `loveLetter`, `loveLetterTitle`, `signature` - your letter text

Upload replacement photos into the `assets/` folder (keep the same file names
like `hero.svg`, or update the paths in `config.js`). Commit the change and
GitHub Pages updates the live site automatically.

## Privacy note
This is a public GitHub Pages site. Anyone with the link can view the page
source, photos and video, so the secret code is a sweet surprise gate, not
real password protection. Only publish photos/video you are happy to share.

## Files
- `index.html` - all 7 steps
- `style.css` - soft pink/purple design and animations
- `app.js` - code check, petals, typing, music, hearts, cake, confetti
- `config.js` - every personal setting in one place
- `assets/` - placeholder photos/video poster to replace
