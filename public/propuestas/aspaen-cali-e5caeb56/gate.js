// Abre la propuesta cifrada: deriva la clave de la contraseña, descifra data.bin y la guarda solo en esta pestaña.
(function () {
  var form = document.getElementById('gate'), input = document.getElementById('pass'), msg = document.getElementById('msg'), btn = document.getElementById('go');
  var KEY = 'aspaen-k';
  function b64(u) { var s = ''; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  async function open(key) {
    var buf = new Uint8Array(await (await fetch('data.bin', { cache: 'no-store' })).arrayBuffer());
    var docs = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(16, 28) }, key, buf.slice(28))));
    var v = new URLSearchParams(location.search).get('v') === 'm' ? 'm' : 'p';
    document.open(); document.write(docs[v]); document.close();
  }
  var saved = sessionStorage.getItem(KEY);
  if (saved) {
    msg.textContent = 'Abriendo…';
    crypto.subtle.importKey('raw', Uint8Array.from(atob(saved), function (c) { return c.charCodeAt(0); }), 'AES-GCM', false, ['decrypt'])
      .then(open).catch(function () { sessionStorage.removeItem(KEY); msg.textContent = ''; });
  }
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    btn.disabled = true; msg.textContent = 'Abriendo la propuesta…';
    try {
      var head = new Uint8Array(await (await fetch('data.bin', { cache: 'no-store', headers: { Range: 'bytes=0-15' } })).arrayBuffer()).slice(0, 16);
      var base = await crypto.subtle.importKey('raw', new TextEncoder().encode(input.value.trim()), 'PBKDF2', false, ['deriveKey']);
      var key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: head, iterations: 600000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
      sessionStorage.setItem(KEY, b64(new Uint8Array(await crypto.subtle.exportKey('raw', key))));
      await open(key);
    } catch (err) {
      sessionStorage.removeItem(KEY);
      btn.disabled = false;
      msg.textContent = 'La contraseña no es correcta. Revísala e inténtalo de nuevo.';
      input.select();
    }
  });
})();
