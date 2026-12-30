(function(){
  let tema;
  try { tema=localStorage.getItem('jeici-tema'); } catch {}
  document.documentElement.dataset.tema = ['claro','oscuro'].includes(tema) ? tema :
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro');
})();
