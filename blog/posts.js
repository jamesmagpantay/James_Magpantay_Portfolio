/* The one list of writeups. The homepage strip (scripts/19-writeups.js), the
   blog index and every post's "read next" footer all render from this, so a
   new post is: write its HTML file in blog/, then add one entry here.
   Newest first. Dates are ISO (YYYY-MM-DD) so they sort and parse cleanly.

   slug     the post's file name in blog/, without .html
   kind     the short label on the card: "CTF", "Lab notes", "Project", ...
   tags     free-form; the blog index builds its filter chips from these
   accent   cyan | yellow | pink | green - the card's colour, from the tokens
   demo     true while it is placeholder content; shows a "Demo" badge */
window.BLOG_POSTS = [
  {
    slug:   'demo-recon-to-root',
    title:  'Recon to root on a fictional box',
    dek:    'A demo writeup that walks a made-up lab machine from first scan to final flag, written to show off every piece of the post layout.',
    date:   '2026-12-01',
    kind:   'CTF',
    tags:   ['CTF', 'Walkthrough', 'Web'],
    mins:   6,
    accent: 'cyan',
    demo:   true
  }
];
