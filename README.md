# Project Alpha: marketing & download site

A single-page site for Project Alpha: hero, story, features, screenshots/trailer,
system requirements, a troubleshooting section, and an OS-aware split download
button. Plain HTML/CSS/JS, no build step, no dependencies besides the Google
Fonts loaded via a `<link>` tag (Anton, IBM Plex Sans Condensed, IBM Plex Sans).

```
index.html
styles.css
script.js
trailer.mp4
downloads/                   (local only, see below, not committed to git)
  ProjectAlpha-mac.zip
  ProjectAlpha-windows.zip
images/
  favicon.svg
  og-image.svg
  trailer-poster.jpg         (poster frame shown before the trailer plays)
```

## Swapping the download files

Everything about downloads lives in one object at the top of `script.js`:

```js
const DOWNLOADS = {
  mac:     { label: "Mac",     url: "https://github.com/shreetheman2011/projectAlphaSite/releases/download/v1.0.0/ProjectAlpha-mac.zip",     version: "1.0.0", size: "823 MB" },
  windows: { label: "Windows", url: "https://github.com/shreetheman2011/projectAlphaSite/releases/download/v1.0.0/ProjectAlpha-windows.zip", version: "1.0.0", size: "832 MB" }
};
```

The actual build zips aren't committed to this repo (they're each 800+ MB,
well past GitHub's 100 MB per-file limit for regular commits). They're
attached as assets on the `v1.0.0` GitHub Release instead, and `.gitignore`
keeps `downloads/*.zip` from ever being tracked locally.

To ship a new build:

1. Create a new GitHub Release (or edit the existing one) and attach the
   updated `.zip` files as release assets. Releases support assets up to
   2 GB each, well clear of these file sizes.
2. Update each `url` above to point at the new release's asset links, and
   update `version` and `size` for each platform (e.g. `"1.1.0"`, `"142 MB"`).
   These show up as the small text under the download button and don't
   affect anything else.

Nothing else in the page needs to change: the button's label, icon, link,
and the dropdown's "other platform" option are all generated from this object
at page load.

## How the download button decides what to show

`script.js` detects the visitor's OS using, in order of preference:
`navigator.userAgentData?.platform`, then `navigator.platform`, then
`navigator.userAgent`. Only two signals matter: does it say "mac", or does it
say "win"? Anything else falls through to the Windows default.

- Platform string says "mac" (or the UA contains "Macintosh") → Mac, main
  button offers Mac, dropdown offers Windows.
- Platform string says "win" (or the UA contains "Windows") → Windows, main
  button offers Windows, dropdown offers Mac.
- Anything else (phone, tablet, Linux, unrecognized) → the button defaults to
  Windows, and a small note appears: "Project Alpha is for Mac and Windows
  computers."

Note: modern iPadOS deliberately sends the exact same platform string and
user-agent as desktop macOS Safari (it requests the "desktop" experience by
default), so an iPad will resolve as Mac here with no fallback note. There's
no reliable string-only way to tell them apart, and this site intentionally
doesn't try. An iPhone's user-agent contains the substring "like Mac OS X"
but never "Macintosh", which is what keeps it correctly falling back to the
Windows/unsupported path instead of being misread as a Mac.

The detection logic is a single pure function, `detectPlatform(info)`, that
takes a plain object instead of reading `navigator` directly, which is what
makes it possible to test without a browser (see below).

### Re-running the OS detection tests

The logic was verified against nine simulated environments: macOS desktop
(with and without `userAgentData`), Windows desktop (with and without
`userAgentData`), iPhone Safari, Android Chrome, iPad Safari (resolves as
Mac, per the note above), Linux desktop, and an unknown/empty navigator. All
nine resolved to the expected platform and `supported` flag.

To re-run that check yourself with Node (no browser needed):

```bash
node -e '
const { detectPlatform } = require("./script.js");
console.log(detectPlatform({ platform: "MacIntel", userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)" }));
console.log(detectPlatform({ platform: "Win32", userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" }));
console.log(detectPlatform({ platform: "iPhone", userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X)" }));
'
```

## Swapping the trailer and screenshots

**Trailer:** `trailer.mp4` at the project root is embedded directly in the
`<video>` element in the media section, with `images/trailer-poster.jpg` (a
frame extracted from the video) as its poster. To replace it, drop a new file
in as `trailer.mp4` (or update the `<source>` `src` in `index.html` if you'd
rather name it something else or host it off-site), and regenerate the poster
with something like:

```bash
ffmpeg -ss 8 -i trailer.mp4 -frames:v 1 -vf "scale=1600:-1" -update 1 images/trailer-poster.jpg
```

If you'd rather embed a YouTube/Vimeo trailer instead of a self-hosted file,
replace the whole `<video>...</video>` block with an iframe embed, worth
considering if your trailer file is large, since a 30+ MB video committed
directly to a git repo adds up over time (GitHub's hard limit is 100 MB per
file, but it's still not free storage).

**Screenshots:** the four placeholders are marked with an HTML comment
above `.media__strip` in `index.html`. Replace each `.media__shot` div with
a real image:

```html
<img src="images/screenshot-1.jpg" alt="Mason aiming down the M4 sight in a subway tunnel" class="media__shot">
```

Drop your actual screenshot files into `images/`. Keep writing a real `alt`
description for each one. It's what screen reader users get instead of the
picture.

## Favicon and social preview image

`images/favicon.svg` and `images/og-image.svg` are simple placeholder marks
drawn in SVG so the repo doesn't need any binary assets. Swap them for real
artwork whenever you have it. For `og-image.svg`, note that some platforms
(notably Facebook) don't support SVG for link previews, so you'll eventually
want a real `.png` or `.jpg` at roughly 1200×630 and to update the
`og:image` `<meta>` tag in `index.html` to match.

## Deploying

No build step: these files can be served as-is.

**GitHub Pages**

1. Push this folder to a GitHub repo.
2. Repo Settings → Pages → Source → deploy from the branch containing these
   files (root, or a `/docs` folder if you move them there).
3. Your site goes live at `https://<username>.github.io/<repo>/`.

**Netlify**

1. Drag-and-drop this folder onto [app.netlify.com/drop](https://app.netlify.com/drop),
   or connect the repo and set the publish directory to the project root
   with no build command.
2. Netlify serves `index.html` automatically.

**Vercel**

1. Import the repo at [vercel.com/new](https://vercel.com/new).
2. Framework preset: "Other". No build command, output directory is the
   project root.
