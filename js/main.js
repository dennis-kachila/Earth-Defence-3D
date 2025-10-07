import { init, setupEvents } from './loop.js';

// --- Cleanup of accidentally inlined legacy script text ------------------
// Some users reported seeing raw function source (e.g. "function updateDrones(){...}")
// rendered as plain text at the top of the page. That originated from an old
// monolithic build where code was copied into the HTML body. If any stray text
// nodes or elements containing those legacy function names are present, strip them
// before initializing the game so the canvas is clean.
(function scrubLegacyMonolithLeak(){
	const markers = [
		'function updateDrones',
		'function updateEnemies',
		'function checkCollisions',
		'function gameOver',
		'function updateUI',
		'function animate',
		'window.onload'
	];

	// Helper to decide if a node likely contains the leaked source block
	function looksLikeLeak(txt){
		if(!txt) return false;
		const trimmed = txt.trim();
		if(trimmed.length < 40) return false; // avoid deleting tiny whitespace nodes
		return markers.some(m => trimmed.startsWith(m) || trimmed.includes(m));
	}

	// Remove text nodes directly under <body>
	[...document.body.childNodes].forEach(node => {
		if(node.nodeType === Node.TEXT_NODE && looksLikeLeak(node.textContent)){
			node.remove();
		}
	});

	// Remove any element wrappers (e.g. <pre>, <code>, <div>) that contain the leak
	const possible = document.body.querySelectorAll('pre, code, div, section, p');
	possible.forEach(el => {
		const txt = el.innerText || el.textContent;
		if(looksLikeLeak(txt)){
			el.remove();
		}
	});
})();

// Lightweight bootstrap
setupEvents();
init();
