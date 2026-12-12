# ShotCheck

ShotCheck is a free, lightweight tool that helps you find out whether an image you were sent is original or has been edited.

These days anyone can change an image in a few minutes, and scammers use that to fool people. I built ShotCheck to help cut down on that, one image at a time.

## Please read this first

ShotCheck gives a **risk estimate, not a verdict**. It can be wrong, and it can miss a careful edit.

It is also **not proof of payment**. If someone sends you a payment screenshot, the only real confirmation is the money showing up in your own bank or payment app. Always check there.

## What it does

You pick an image, and ShotCheck:

- Shows a preview along with basic details like its name, type, size, and dimensions
- Reads the image's metadata (the hidden information stored inside the file)
- Warns you if editing software such as Photoshop or Canva is named in it

## Privacy

Your images stay in your browser. They are not uploaded, not stored, and there is no database behind this. ShotCheck doesn't collect anything about you.

## Good to know

ShotCheck works from metadata, so it can only be as useful as the metadata in the image.

- Many screenshots have little or none
- Chat apps like WhatsApp and Telegram often strip metadata
- Metadata can be removed on purpose

If an image has no metadata, there isn't much for ShotCheck to look at, so "nothing found" never means "this is genuine."

## How to run it

There's nothing to install.

1. Download or clone this project
2. Open `index.html` in your browser
3. Choose an image

You need an internet connection, since the metadata library loads from a CDN.

## Built with

- HTML, CSS, and JavaScript
- [exifr](https://github.com/MikeKovarik/exifr) for reading metadata

## Files

```
index.html   the page
style.css    how it looks
script.js    what it does
```

## Where it's going

This is a learning project and I'm adding to it step by step. Things I'd like to add:

- [ ] ELA (Error Level Analysis) to highlight edited areas
- [ ] Reading text from screenshots with OCR
- [ ] A simple Low / Medium / High risk result with reasons

If you find a bug or have an idea, I'd be glad to hear it.