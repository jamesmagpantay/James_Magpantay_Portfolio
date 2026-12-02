/* Blog behaviour, for the index and the posts alike. Each block checks for
   its own element and does nothing when it is not on this page.
   Reads window.BLOG_POSTS from posts.js, which must load first. */
(function(){
  var POSTS = window.BLOG_POSTS || [];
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
  function copy(text, done){
    if(navigator.clipboard && window.isSecureContext){
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
    function fallback(){
      var t = document.createElement('textarea');
      t.value = text; t.setAttribute('readonly', '');
      t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try{ document.execCommand('copy'); done(); }catch(e){}
      document.body.removeChild(t);
    }
  }
  function flash(btn, label){
    var was = btn.textContent;
    btn.textContent = label; btn.classList.add('done');
    setTimeout(function(){ btn.textContent = was; btn.classList.remove('done'); }, 1600);
  }

  /* ================= INDEX ================= */
  var list = document.getElementById('bx-list');
  if(list){
    var filters = document.getElementById('bx-filters'),
        count   = document.getElementById('bx-count'),
        empty   = document.getElementById('bx-empty');

    var nPosts = document.getElementById('bx-n-posts'),
        nTags  = document.getElementById('bx-n-tags');

    /* tag -> how many posts carry it, in first-seen order */
    var tags = [], seen = {};
    POSTS.forEach(function(p){
      (p.tags || []).forEach(function(t){
        if(!seen[t]){ seen[t] = 0; tags.push(t); }
        seen[t]++;
      });
    });
    if(nPosts) nPosts.textContent = POSTS.length;
    if(nTags)  nTags.textContent  = tags.length;

    POSTS.forEach(function(p){
      var li = el('li', 'bx-item');
      li.dataset.tags = '|' + (p.tags || []).join('|') + '|';
      var a = el('a', 'bx-link');
      a.href = '/blog/' + p.slug;
      a.style.setProperty('--acc', 'var(--' + (p.accent || 'cyan') + ')');

      var d = el('time', 'bx-date', fmt(p.date)); d.dateTime = p.date;
      var main = el('div', 'bx-main');
      var meta = el('div', 'bx-meta');
      meta.appendChild(el('span', 'bx-kind', p.kind));
      if(p.demo) meta.appendChild(el('span', 'demo-badge', 'Demo'));
      main.appendChild(meta);
      main.appendChild(el('h2', null, p.title));
      main.appendChild(el('p', 'bx-dek', p.dek));
      main.appendChild(el('span', 'bx-tags', (p.tags || []).map(function(t){ return '#' + t.toLowerCase(); }).join('  ')));

      var go = el('span', 'bx-go', p.mins + ' min read');
      go.appendChild(el('i', null, '→'));
      go.lastChild.setAttribute('aria-hidden', 'true');

      a.appendChild(d); a.appendChild(main); a.appendChild(go);
      li.appendChild(a);
      list.appendChild(li);
    });

    function apply(tag){
      var shown = 0;
      [].forEach.call(list.children, function(li){
        var on = !tag || li.dataset.tags.indexOf('|' + tag + '|') !== -1;
        li.hidden = !on;
        if(on) shown++;
      });
      [].forEach.call(filters.querySelectorAll('button'), function(b){
        b.setAttribute('aria-pressed', String((b.dataset.tag || '') === (tag || '')));
      });
      count.textContent = shown + (shown === 1 ? ' writeup' : ' writeups');
      empty.hidden = shown !== 0;
      var url = tag ? '?tag=' + encodeURIComponent(tag) : location.pathname;
      try{ history.replaceState(null, '', url); }catch(e){ /* file:// in some browsers */ }
    }

    function chip(label, tag, n){
      var b = el('button', null, label);
      b.type = 'button';
      b.dataset.tag = tag;
      b.appendChild(el('span', 'n', String(n)));
      b.addEventListener('click', function(){ apply(tag); });
      filters.appendChild(b);
    }
    chip('All', '', POSTS.length);
    tags.forEach(function(t){ chip(t, t, seen[t]); });

    var want = new URLSearchParams(location.search).get('tag');
    apply(want && seen[want] ? want : '');
  }

  /* ================= POST ================= */
  var article = document.querySelector('.prose');
  if(!article) return;
  var root = document.documentElement;

  /* reading progress: how far through the article, not the page */
  var ticking = false;
  function paint(){
    ticking = false;
    var r = article.getBoundingClientRect();
    var total = r.height - window.innerHeight * .6;
    var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
    root.style.setProperty('--read', p.toFixed(4));
    spy();
  }
  function onScroll(){ if(!ticking){ ticking = true; requestAnimationFrame(paint); } }
  addEventListener('scroll', onScroll, {passive:true});
  addEventListener('resize', onScroll);

  /* heading ids, numbered h2s, hover anchors, and the table of contents */
  var heads = [].slice.call(article.querySelectorAll('h2, h3'));
  var tocList = document.getElementById('toc-list');
  var tocLinks = [], tocTargets = [], n = 0;
  function slugify(s){ return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  heads.forEach(function(h){
    var text = h.textContent.trim();
    if(!h.id) h.id = slugify(text);
    if(h.tagName === 'H2'){
      n++;
      var num = el('span', 'num', String(n).padStart(2, '0'));
      num.setAttribute('aria-hidden', 'true');
      h.insertBefore(num, h.firstChild);
      if(tocList){
        var li = el('li'), a = el('a', null, text);
        a.href = '#' + h.id;
        li.appendChild(a); tocList.appendChild(li);
        tocLinks.push(a); tocTargets.push(h);
      }
    }
    var an = el('a', 'anchor', '#');
    an.href = '#' + h.id;
    an.setAttribute('aria-label', 'Link to this section');
    h.appendChild(an);
  });
  function spy(){
    var mid = window.innerHeight * .3, active = -1;
    tocTargets.forEach(function(h, i){ if(h.getBoundingClientRect().top <= mid) active = i; });
    tocLinks.forEach(function(a, i){ a.setAttribute('aria-current', i === active ? 'true' : 'false'); });
  }
  /* phones: "On this page" starts collapsed so the story starts on the
     first screen; the heading becomes a toggle (desktop is unaffected) */
  var toc = document.querySelector('.toc'), tocH = toc && toc.querySelector('.toc-h');
  if(toc && tocH && tocList){
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'toc-h toc-toggle';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'toc-list');
    btn.textContent = tocH.textContent;
    tocH.replaceWith(btn);
    btn.addEventListener('click', function(){
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      toc.classList.toggle('open', open);
    });
    /* jumping to a section closes it again on a phone */
    tocList.addEventListener('click', function(e){
      if(e.target.closest('a')){ btn.setAttribute('aria-expanded', 'false'); toc.classList.remove('open'); }
    });
  }
  var toTop = document.getElementById('toc-top');
  if(toTop) toTop.addEventListener('click', function(){ scrollTo({top:0, behavior:'smooth'}); });

  /* code blocks: copy without the prompt characters */
  [].forEach.call(article.querySelectorAll('.code'), function(box){
    var btn = box.querySelector('.code-copy'), pre = box.querySelector('pre');
    if(!btn || !pre) return;
    btn.addEventListener('click', function(){
      var clone = pre.cloneNode(true);
      [].forEach.call(clone.querySelectorAll('.p'), function(p){ p.remove(); });
      copy(clone.textContent.replace(/\n$/, ''), function(){ flash(btn, 'Copied'); });
    });
  });

  /* flags: reveal on request */
  [].forEach.call(article.querySelectorAll('.flag'), function(f){
    var btn = f.querySelector('button');
    if(!btn) return;
    btn.addEventListener('click', function(){
      var open = f.classList.toggle('open');
      btn.textContent = open ? 'Hide' : 'Reveal';
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* share: copy this page's address */
  var share = document.getElementById('pe-share');
  if(share) share.addEventListener('click', function(){
    copy(location.href.split('#')[0], function(){ flash(share, 'Link copied'); });
  });

  /* read next: the other posts, newest first, padded with a "soon" card */
  var slug = document.body.dataset.slug;
  var grid = document.getElementById('nextp-grid');
  if(grid){
    var others = POSTS.filter(function(p){ return p.slug !== slug; }).slice(0, 2);
    others.forEach(function(p){
      var a = el('a', 'np');
      a.href = '/blog/' + p.slug;
      a.style.setProperty('--acc', 'var(--' + (p.accent || 'cyan') + ')');
      a.appendChild(el('span', null, p.kind + ' · ' + fmt(p.date)));
      a.appendChild(el('b', null, p.title));
      grid.appendChild(a);
    });
    if(others.length < 2){
      var s = el('div', 'np soon');
      s.appendChild(el('span', null, 'Next up'));
      s.appendChild(el('b', null, 'Next writeup in progress'));
      grid.appendChild(s);
    }
  }

  paint();
})();
