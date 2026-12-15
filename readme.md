# ShotCheck

ShotCheck is a small, free tool that tells you whether an image someone sent you looks original or has been edited.

Editing an image takes a few minutes now, and scammers take advantage of that. I made ShotCheck to make their job a bit harder, one image at a time.


## What it does

You pick an image, and ShotCheck will:

- Show a preview with the basics: name, type, size, and dimensions
- Read the image's metadata (the hidden info stored inside the file)
- Warn you if the metadata mentions editing software like Photoshop or Canva

## Privacy

Your images never leave your browser. Nothing is uploaded or stored, and there's no database behind this. ShotCheck doesn't collect anything about you.

## Things to know

ShotCheck only looks at metadata, so it's only as useful as the metadata the image happens to have.
If there's no metadata, there's not much for ShotCheck to go on. So "nothing found" doesn't mean "this is genuine."

## How to run it

There's nothing to install.

1. Download or clone this project
2. Open `index.html` in your browser
3. Choose an image

You'll need an internet connection, because the metadata library loads from a CDN.

## Built with

- HTML, CSS, and JavaScript
- [exifr](https://github.com/MikeKovarik/exifr) for reading metadata

## Files

```
index.html   the page
style.css    how it looks
script.js    what it does
```


