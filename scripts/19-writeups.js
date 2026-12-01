/* Writeups strip. Renders the three newest entries of window.BLOG_POSTS
   (blog/posts.js) as cards. With fewer than three, the rest of the row is
   closed with one dashed "next up" card, so a young blog still
   reads as a deliberate row instead of a lonely card. */
(function(){
  var grid = document.getElementById('wr-grid');
  var posts = window.BLOG_POSTS;
  if(!grid || !posts || !posts.length) return;

  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function fmt(iso){
    var p = iso.split('-');
    return MONTHS[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0];
  }
  function el(tag, cls, text){
    var n = document.createElement(tag);
    if(cls) n.className = cls;
    if(text != null) n.textContent = text;
    return n;
  }

  var SHOW = 3;
  grid.innerHTML = '';

  posts.slice(0, SHOW).forEach(function(p){
    var a = el('a', 'wr-card');
    a.href = 'blog/' + p.slug + '.html';
    a.style.setProperty('--acc', 'var(--' + (p.accent || 'cyan') + ')');

    var top = el('div', 'wr-top');
    top.appendChild(el('span', 'wr-kick', p.kind));
    if(p.demo) top.appendChild(el('span', 'wr-demo', 'Demo'));
    var t = el('time', 'wr-date', fmt(p.date));
    t.dateTime = p.date;
    top.appendChild(t);

    var h = el('h3', null, p.title);
    var d = el('p', 'wr-dek', p.dek);

    var foot = el('div', 'wr-foot');
    var tags = el('span', 'wr-tags', (p.tags || []).join(' · '));
    var go = el('span', 'wr-go', p.mins + ' min read');
    go.appendChild(el('span', 'wr-arrow', '→'));
    foot.appendChild(tags);
    foot.appendChild(go);

    a.appendChild(top); a.appendChild(h); a.appendChild(d); a.appendChild(foot);
    grid.appendChild(a);
  });

  // one "next up" card at most: a row of empty slots reads as unfinished
  if(posts.length < SHOW){
    var ph = el('div', 'wr-card wr-soon');
    ph.setAttribute('aria-hidden', 'true');
    ph.appendChild(el('span', 'wr-kick', 'Next up'));
    ph.appendChild(el('p', 'wr-soon-t', 'Next writeup in progress'));
    grid.appendChild(ph);
  }
})();
