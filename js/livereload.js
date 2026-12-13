// Dev-only live reload for localhost: polls file timestamps, refreshes CSS in place, reloads on HTML/JS change.
(function () {
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  var seen = {};
  function files() {
    var list = [location.pathname === '/' ? '/index.html' : location.pathname];
    document.querySelectorAll('link[rel=stylesheet][href]').forEach(function (l) {
      if (!/^https?:/.test(l.getAttribute('href'))) list.push(l.getAttribute('href').split('?')[0]);
    });
    document.querySelectorAll('script[src]').forEach(function (s) {
      if (!/^https?:/.test(s.getAttribute('src'))) list.push(s.getAttribute('src').split('?')[0]);
    });
    return list;
  }
  function check() {
    files().forEach(function (f) {
      fetch(f, { method: 'HEAD', cache: 'no-store' }).then(function (r) {
        var t = r.headers.get('Last-Modified') + r.headers.get('Content-Length');
        if (seen[f] !== undefined && seen[f] !== t) {
          if (/\.css$/.test(f)) {
            document.querySelectorAll('link[rel=stylesheet]').forEach(function (l) {
              if (l.getAttribute('href').split('?')[0] === f.replace(/^\//, '') || l.getAttribute('href').split('?')[0] === f)
                l.href = f.replace(/^\//, '') + '?v=' + Date.now();
            });
          } else location.reload();
        }
        seen[f] = t;
      }).catch(function () {});
    });
  }
  check();
  setInterval(check, 700);
})();
