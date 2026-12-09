/* Zahrady Mokrá–Horákov — chování projektu: výběr domu ve vizualizaci (obrysy + karta domu). */
(function () {
	'use strict';
	var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
	var touch = window.matchMedia('(hover: none)').matches;
	var narrow = window.matchMedia('(max-width: 767px)');

	/* Vizualizace: najetí / fokus na dům → zvýraznění obrysu a karta domu vedle něj; klik → detail.
	   Dotyk: první klepnutí ukáže kartu (s tlačítkem Detail domu), druhé na stejný dům otevře detail. */
	$$('.zmhViz').forEach(function (viz) {
		var stage = viz.querySelector('.zmhViz__stage');
		var scroll = viz.querySelector('.zmhViz__scroll');
		var houses = $$('.zmhViz__house', viz);
		var active = null;

		function hide() {
			$$('.zmhViz__card', viz).forEach(function (c) { c.hidden = true; c.classList.remove('is-in'); });
			houses.forEach(function (a) { a.classList.remove('is-hover'); });
			active = null;
		}
		function show(a) {
			var n = a.getAttribute('data-house');
			if (active === n) return;
			hide();
			active = n;
			viz.classList.add('is-touched');
			a.classList.add('is-hover');
			var card = viz.querySelector('[data-card="' + n + '"]');
			if (!card) return;
			card.hidden = false;
			// mobil: výřez je užší než karta, takže by dům zakryla — karta jde pod vizualizaci
			if (narrow.matches) {
				if (card.parentNode !== scroll.parentNode) scroll.parentNode.insertBefore(card, scroll.nextSibling);
				card.classList.add('is-below'); card.style.left = card.style.top = '';
				requestAnimationFrame(function () { card.classList.add('is-in'); card.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
				return;
			}
			if (card.parentNode !== stage) { stage.appendChild(card); card.classList.remove('is-below'); }
			// karta do horního rohu viditelné části na opačné straně než dům — nezakrývá vybraný ani sousední dům
			var st = stage.getBoundingClientRect(), r = a.getBoundingClientRect(), sc = scroll.getBoundingClientRect();
			var cw = card.offsetWidth, ch = card.offsetHeight, pad = 16;
			var visL = sc.left - st.left, visR = visL + sc.width;
			var houseX = r.left - st.left + r.width / 2;
			var left = houseX < (visL + visR) / 2 ? visR - cw - pad : visL + pad;
			var top = Math.min(pad, Math.max(st.height - ch - pad, 0));
			card.style.left = left + 'px';
			card.style.top = top + 'px';
			requestAnimationFrame(function () { card.classList.add('is-in'); });
		}

		houses.forEach(function (a) {
			if (!touch) {
				a.addEventListener('mouseenter', function () { show(a); });
				a.addEventListener('focus', function () { show(a); });
			}
			a.addEventListener('click', function (e) {
				if (touch && active !== a.getAttribute('data-house')) { e.preventDefault(); show(a); }
			});
		});
		stage.addEventListener('mouseleave', function () { if (!touch) hide(); });
		document.addEventListener('click', function (e) { if (touch && !e.target.closest('.zmhViz__house, .zmhViz__card')) hide(); });
		viz.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });

		// mobil: vizualizace je širší než displej → začít na domech SO.01–SO.04 (vpravo od středu)
		function center() { if (scroll.scrollWidth > scroll.clientWidth + 4) scroll.scrollLeft = (scroll.scrollWidth - scroll.clientWidth) * 0.6; }
		center(); window.addEventListener('load', center);
	});

	/* Nabídka: přepínač Seznam / Dlaždice (volba v URL ?zobrazeni=dlazdice a v prohlížeči) */
	$$('[data-zmh-view]').forEach(function (box) {
		var btns = $$('.zmhViewBar__switch button', box);
		function set(v, save) {
			box.setAttribute('data-zmh-view', v);
			btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === v)); });
			if (!save) return;
			try { localStorage.setItem('zmhView', v); } catch (e) {}
			var u = new URL(location.href);
			if (v === 'grid') u.searchParams.set('zobrazeni', 'dlazdice'); else u.searchParams.delete('zobrazeni');
			history.replaceState(null, '', u);
		}
		var q = new URLSearchParams(location.search).get('zobrazeni'), saved = null;
		try { saved = localStorage.getItem('zmhView'); } catch (e) {}
		set(q === 'dlazdice' ? 'grid' : q === 'seznam' ? 'list' : (saved || 'list'), false);
		btns.forEach(function (b) { b.addEventListener('click', function () { set(b.getAttribute('data-view'), true); }); });
	});

	/* Úvod: prolínání pracovních vizualizací (dočasně místo videa) */
	$$('[data-rf-slides]').forEach(function (box) {
		var slides = $$('.rfSlide', box), i = 0;
		if (slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		setInterval(function () { if (document.hidden) return; slides[i].classList.remove('is-active'); i = (i + 1) % slides.length; slides[i].classList.add('is-active'); }, 6000);
	});

	/* Formulář nad patičkou: karta prodejce (vzniká až po načtení) — iniciála a kontakty K DOPLNĚNÍ */
	(function () {
		var tries = 0;
		(function wait() {
			var card = document.querySelector('section.rfLead .rfLead__card');
			if (!card) { if (++tries < 40) setTimeout(wait, 150); return; }
			if (card.querySelector('.zmhLeadSeller')) return;
			card.classList.add('zmhLeadCard');
			card.insertAdjacentHTML('afterbegin', '<span class="zmhPerson__avatar zmhLeadSeller" aria-hidden="true">D</span>');
			var info = card.querySelector('div');
			if (info) info.insertAdjacentHTML('beforeend', '<p class="zmhSellerRow"><i class="mdi mdi-phone-outline" aria-hidden="true"></i><span>Telefon <mark class="zmhKd">K DOPLNĚNÍ</mark></span></p><p class="zmhSellerRow"><i class="mdi mdi-email-outline" aria-hidden="true"></i><span>E-mail <mark class="zmhKd">K DOPLNĚNÍ</mark></span></p>');
		})();
	})();

	/* Poptávka z detailu domu: tlačítko „Mám zájem“ posune k formuláři a zaměří první pole */
	$$('a[href="#rf-visit-form"]').forEach(function (a) {
		a.addEventListener('click', function () {
			var f = document.getElementById('rf-visit-form');
			if (!f) return;
			setTimeout(function () { var i = f.querySelector('input:not([type=hidden]), textarea'); if (i) i.focus({ preventScroll: true }); }, 500);
		});
	});
})();

/* Mapa Lokalita: plocha CHKO Moravský kras (polygon s výplní) a cyklotrasy s popiskem.
   Šablona umí v renderLines jen čáry, proto ji rozšíříme o plochy (kind: 'area') a tooltipy. */
(function () {
	'use strict';
	function patch() {
		if (typeof OsmMapLoader === 'undefined' || OsmMapLoader.prototype.__zmhLines) return;
		OsmMapLoader.prototype.__zmhLines = true;
		OsmMapLoader.prototype.renderLines = function (data) {
			var map = this.map;
			if (!map.getPane('zmhArea')) { map.createPane('zmhArea').style.zIndex = 350; }
			(data || []).forEach(function (it) {
				var ll = it.path.map(function (p) { return [p.lat, p.lng]; });
				var o = { color: it.strokeColor, weight: it.strokeWeight, opacity: it.strokeOpacity, dashArray: it.dashArray || null };
				var layer = it.kind === 'area'
					? L.polygon(ll, Object.assign(o, { fillColor: it.fillColor, fillOpacity: it.fillOpacity, pane: 'zmhArea' }))
					: L.polyline(ll, o);
				if (it.title) layer.bindTooltip(it.title, { sticky: true, direction: 'top', offset: [0, -10], className: 'zmhMapTip' + (it.kind === 'area' ? ' zmhMapTip--area' : '') });
				layer.addTo(map);
			});
		};
	}
	patch();
	document.addEventListener('DOMContentLoaded', patch);
})();

/* Mapy: popup bodu zájmu se otevře už při najetí myší (na dotyku zůstává klepnutí). */
(function () {
	'use strict';
	function patch() {
		if (typeof OsmMapLoader === 'undefined' || OsmMapLoader.prototype.__zmhHover) return;
		OsmMapLoader.prototype.__zmhHover = true;
		var orig = OsmMapLoader.prototype.renderMarkers;
		var canHover = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
		OsmMapLoader.prototype.renderMarkers = function () {
			var r = orig.apply(this, arguments);
			if (!canHover) return r;
			var map = this.map, main = this.mainMarker;
			map.eachLayer(function (m) {
				if (!(m instanceof L.Marker) || m === main || !m.getPopup() || m.__zmhHover) return;
				m.__zmhHover = true;
				var t = null;
				m.getPopup().options.autoPan = false;
				m.on('mouseover', function () { clearTimeout(t); m.openPopup(); });
				m.on('mouseout', function () { t = setTimeout(function () { m.closePopup(); if (main && main.getPopup()) { main.getPopup().options.autoPan = false; main.openPopup(); } }, 150); });
			});
			return r;
		};
	}
	patch();
	document.addEventListener('DOMContentLoaded', patch);
})();

/* Mapy: přibližování kolečkem jen s Ctrl (na Macu ⌘), jinak stránka normálně roluje a ukáže se nápověda. */
(function () {
	'use strict';
	function setup(map) {
		if (!map || map.__zmhCtrlZoom) return;
		map.__zmhCtrlZoom = true;
		var el = map.getContainer(), t = null;
		var hint = document.createElement('div');
		hint.className = 'zmhMapHint';
		hint.textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? 'Pro přiblížení mapy podržte ⌘ a točte kolečkem' : 'Pro přiblížení mapy podržte Ctrl a točte kolečkem';
		el.appendChild(hint);
		map.scrollWheelZoom.enable();
		el.addEventListener('wheel', function (e) {
			if (e.ctrlKey || e.metaKey) { hint.classList.remove('is-on'); return; }
			e.stopPropagation();
			hint.classList.add('is-on');
			clearTimeout(t);
			t = setTimeout(function () { hint.classList.remove('is-on'); }, 1400);
		}, { capture: true, passive: true });
	}
	function patch() {
		if (typeof OsmMapLoader === 'undefined' || OsmMapLoader.prototype.__zmhCtrl) return;
		OsmMapLoader.prototype.__zmhCtrl = true;
		var orig = OsmMapLoader.prototype.renderMarkers;
		OsmMapLoader.prototype.renderMarkers = function () {
			var r = orig.apply(this, arguments);
			setup(this.map);
			return r;
		};
	}
	patch();
	document.addEventListener('DOMContentLoaded', patch);
})();
