(function(){var H=[].slice.call(document.querySelectorAll("#ways,#svc"));
H.forEach(function(h){var t=h.querySelector("template");if(!h.shadowRoot&&t)h.attachShadow({mode:"open"}).appendChild(t.content)});
function go(){var k=location.hash.slice(1);if(k==="market-leadership")k="pk-branding";if(!k)return;H.some(function(h){var e=h.shadowRoot&&h.shadowRoot.querySelector('[data-a="'+k+'"]');if(e)e.scrollIntoView();return!!e})}
addEventListener("hashchange",go);document.readyState==="complete"?go():addEventListener("load",go)})();