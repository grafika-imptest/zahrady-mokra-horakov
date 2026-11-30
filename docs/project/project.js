/* Zahrady Mokrá–Horákov — chování projektu: tooltip domů v interaktivní situaci. */
(function () {
	'use strict';
	var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

	/* Situace: najetí / fokus na dům → karta s parametry; klik → detail domu */
	$$('.zmhSit').forEach(function (sit) {
		var frame = sit.querySelector('.zmhSit__frame');
		var tips = $$('.zmhSit__tip', sit);
		// mobil: situace se posouvá vodorovně — začít u domů SO.01–SO.04 (vpravo), SO.07/08 jsou mimo nabídku
		function toHouses() { if (frame.scrollWidth > frame.clientWidth + 4) frame.scrollLeft = frame.scrollWidth - frame.clientWidth; }
		toHouses(); window.addEventListener('load', toHouses);
		frame.addEventListener('pointerdown', function () { sit.classList.add('is-touched'); }, { once: true });
		function hide() { tips.forEach(function (t) { t.hidden = true; }); $$('.zmhSit__house', sit).forEach(function (a) { a.classList.remove('is-hover'); }); }
		function show(a, x, y) {
			hide();
			var t = sit.querySelector('[data-tip="' + a.getAttribute('data-house') + '"]');
			if (!t) return;
			a.classList.add('is-hover');
			t.hidden = false;
			var fr = frame.getBoundingClientRect();
			if (x == null) { var r = a.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top; }
			var left = Math.min(Math.max(x - fr.left + 14, 8), fr.width - t.offsetWidth - 8);
			var top = y - fr.top - t.offsetHeight - 12;
			if (top < 8) top = y - fr.top + 24;
			t.style.left = left + 'px';
			t.style.top = top + 'px';
		}
		$$('.zmhSit__house', sit).forEach(function (a) {
			a.addEventListener('mousemove', function (e) { show(a, e.clientX, e.clientY); });
			a.addEventListener('mouseleave', hide);
			a.addEventListener('focus', function () { show(a); });
			a.addEventListener('blur', hide);
		});
	});

	/* Poptávka z detailu domu: tlačítko „Mám zájem“ posune k formuláři a zaměří první pole */
	$$('a[href="#rf-visit-form"]').forEach(function (a) {
		a.addEventListener('click', function () {
			var f = document.getElementById('rf-visit-form');
			if (!f) return;
			setTimeout(function () { var i = f.querySelector('input:not([type=hidden]), textarea'); if (i) i.focus({ preventScroll: true }); }, 500);
		});
	});
})();
