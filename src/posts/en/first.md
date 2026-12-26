---
title: "Exploiting XSS"
date: "2024-12-01"
summary: "Breve introducción a Cross-Site Scripting."
author: "Lilith"
---

Cross-Site Scripting (XSS) permite inyectar **JavaScript malicioso** en páginas web.

## Tipos de XSS

Existen *tres tipos principales*:

1. **Reflected XSS** - La más común
2. **Stored XSS** - La más peligrosa
3. **DOM-based XSS** - Ocurre en el cliente

### Ejemplo de código vulnerable

Un ejemplo común es cuando una aplicación muestra datos del usuario sin sanitizarlos:
```html
<input value="<script>alert('XSS')</script>">
```

También en JavaScript:
```javascript
const userInput = document.getElementById('search').value;
document.getElementById('result').innerHTML = userInput; // ¡Peligroso!
```

### Prevención

> Siempre valida y escapa la entrada del usuario.

La mejor práctica es usar funciones como:
```javascript
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}
```

## Conclusión

El XSS es ***extremadamente peligroso*** y debe tomarse en serio. Para más información visita [OWASP](https://owasp.org).