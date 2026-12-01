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
    slug:   'isc2-cc-after-a-flood',
    title:  'Passing ISC2 CC after a flood',
    dek:    'In August, a flooded Gil Puyat Avenue cost me my ISC2 CC exam slot. On December 1, 2026, I passed it.',
    date:   '2026-12-02',
    kind:   'Certification',
    tags:   ['Certification', 'ISC2', 'Exam prep'],
    mins:   3,
    accent: 'green'
  }
];
