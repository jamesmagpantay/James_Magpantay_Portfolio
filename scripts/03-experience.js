/* Organizations: each row is an accordion header (WAI-ARIA pattern: a button
   inside a heading, aria-expanded + aria-controls). Rows open independently.
   Delegated, so the clones in the "See all" overlay toggle too. The
   professional timeline has no toggle - it is always open. */
(function(){
  document.addEventListener('click', function(e){
    var head = e.target.closest && e.target.closest('.xpo-head');
    if(!head) return;
    var open = head.getAttribute('aria-expanded') === 'true';
    head.setAttribute('aria-expanded', open ? 'false' : 'true');
  }, true);  /* capture: flip first, so the guide and sound (09/16) read the new state */
})();
