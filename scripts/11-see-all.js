/* "See all" overlays. One mechanism, three sections: cards are cloned from the
   live section at open time, so each section stays the single source of truth
   and nothing here needs keeping in sync. */
(function(){
  function el(tag, cls, text){
    var n = document.createElement(tag);
    if(cls) n.className = cls;
    if(text != null) n.textContent = text;
    return n;
  }
  function whenCell(txt){
    var parts = txt.split('·'), p = el('p', 'xpp-when');
    p.appendChild(el('span', null, (parts[0] || '').trim()));
    if(parts[1]) p.appendChild(el('span', 'xpp-dur', parts[1].trim()));
    return p;
  }
  function buildXp(box){
    var groups = document.querySelectorAll('#experience .xp-group');
    [].forEach.call(groups, function(g){
      var wrap = el('div', 'xp-group');
      wrap.appendChild(g.querySelector('.xp-group-h').cloneNode(true));
      var pro = g.querySelector('.xpp-list');
      if(pro){ wrap.appendChild(pro.cloneNode(true)); box.appendChild(wrap); return; }
      var list = el('ol', 'xpp-list');
      [].forEach.call(g.querySelectorAll('.xpo'), function(o){
        var roles = o.querySelectorAll('.xpo-roles > li');
        if(!roles.length) return;
        var first = roles[0];
        var li = el('li', 'xpp');
        li.appendChild(whenCell(first.querySelector('.xpo-rw').textContent));
        var main = el('article', 'xpp-main');
        var org = el('div', 'xpp-org');
        var img = o.querySelector('.xpo-lg').cloneNode(true);
        img.className = 'xpp-lg';
        var name = el('p');
        name.appendChild(el('span', 'xpp-co', o.querySelector('.xpo-co').textContent));
        name.appendChild(el('span', 'xpp-loc', o.querySelector('.xpo-meta').textContent));
        org.appendChild(img); org.appendChild(name);
        main.appendChild(org);
        main.appendChild(el('h4', 'xpp-role', first.querySelector('.xpo-r').textContent));
        main.appendChild(el('p', 'xpp-desc', first.querySelector('.xpo-d').textContent));
        if(roles.length > 1){
          var earlier = el('ol', 'xpp-earlier');
          [].slice.call(roles, 1).forEach(function(r){
            var e = el('li');
            e.appendChild(el('h5', 'xpp-er', r.querySelector('.xpo-r').textContent));
            e.appendChild(el('p', 'xpp-ew', r.querySelector('.xpo-rw').textContent));
            e.appendChild(el('p', 'xpp-ed', r.querySelector('.xpo-d').textContent));
            earlier.appendChild(e);
          });
          main.appendChild(earlier);
        }
        li.appendChild(main);
        list.appendChild(li);
      });
      wrap.appendChild(list);
      box.appendChild(wrap);
    });
  }
  var VIEWS = [
    { btn:'.pa-open-proj', ov:'#pa', box:'#pa-grid', src:'.proj-grid .proj',
      link:'.proj', linkCloses:true },
    /* experience: one coherent timeline in the professional style, split
       into Professional and Organizations. The homepage gives orgs their own
       compact accordion; here each org is re-cast as a timeline entry (its
       current role leads, earlier roles follow), built from the live rows */
    { btn:'.pa-open-xp',   ov:'#xa', box:'#xa-grid', make:buildXp,
      link:null,   linkCloses:false },
    /* photos stay in the grid: the lightbox layers above this overlay */
    { btn:'.pa-open-gal',  ov:'#ga', box:'#ga-grid', src:'#events .gal .ph',
      link:'.ph',  linkCloses:false }
  ];
  VIEWS.forEach(function(v){
    var opens = [].slice.call(document.querySelectorAll(v.btn)),
        ov    = document.querySelector(v.ov),
        box   = document.querySelector(v.box);
    if(!opens.length || !ov || !box) return;
    var close = ov.querySelector('.pa-close');
    var originals = [];

    function build(){
      if(v.make){
        box.innerHTML = ''; originals = [];
        v.make(box);
        if(window.wireHoverSound) window.wireHoverSound(box);
        return;
      }
      box.innerHTML = ''; originals = [];
      var seen = {};
      [].forEach.call(document.querySelectorAll(v.src), function(card){
        var h = card.querySelector('h3') || card.querySelector('figcaption');
        var key = h ? h.textContent.trim() : card.innerHTML.slice(0, 60);
        if(seen[key]) return;          /* the rail holds two copies of its set */
        seen[key] = 1;
        originals.push(card);
        var c = card.cloneNode(true);
        c.removeAttribute('id');
        /* every entry arrives already open - that is the point of the view */
        if(c.hasAttribute('aria-expanded')) c.setAttribute('aria-expanded', 'true');
        [].forEach.call(c.querySelectorAll('[aria-expanded]'), function(x){ x.setAttribute('aria-expanded', 'true'); });
        /* ids and the aria-controls pointing at them must stay unique */
        [].forEach.call(c.querySelectorAll('[id]'), function(x){ x.removeAttribute('id'); });
        [].forEach.call(c.querySelectorAll('[aria-controls]'), function(x){ x.removeAttribute('aria-controls'); });
        box.appendChild(c);
      });
      /* cloning drops event listeners along with everything else - the hover
         tick from 09-sound.js has to be re-wired onto this batch by hand */
      if(window.wireHoverSound) window.wireHoverSound(box);
    }
    function show(){
      build();
      ov.classList.add('on');
      document.body.classList.add('pa-open');
      if(close) close.focus();
    }
    function hide(){
      ov.classList.remove('on');
      document.body.classList.remove('pa-open');
      opens[0].focus();
    }
    opens.forEach(function(b){ b.addEventListener('click', show); });
    if(close) close.addEventListener('click', hide);
    ov.addEventListener('click', function(e){ if(e.target === ov) hide(); });
    addEventListener('keydown', function(e){
      if(e.key === 'Escape' && ov.classList.contains('on')) hide();
    });
    /* a clone stands in for its original, so whatever the original opens
       still opens - the project modal, or the photo lightbox */
    if(v.link) box.addEventListener('click', function(e){
      var c = e.target.closest(v.link);
      if(!c) return;
      var i = [].indexOf.call(box.children, c);
      if(v.linkCloses) hide();
      if(originals[i]) originals[i].click();
    });
  });
})();
