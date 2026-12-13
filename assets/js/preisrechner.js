// Preisrechner im Pop-up "Preise": Bereich wählen, Stunden einstellen, Schätzung ablesen.
(function () {
	var box = document.getElementById('rechner');
	if (!box) return;
	var knoepfe = box.querySelectorAll('.rechner-wahl button');
	var regler = document.getElementById('rechner-std');
	var stdWert = document.getElementById('rechner-std-wert');
	var netto = document.getElementById('rechner-netto');
	var brutto = document.getElementById('rechner-brutto');
	var anfrage = document.getElementById('rechner-anfrage');
	var aktiv = knoepfe[0];
	var euro = function (n) { return n.toLocaleString('de-DE', { maximumFractionDigits: 2 }) + ' €'; };

	function rechnen() {
		var satz = +aktiv.getAttribute('data-satz');
		var std = +regler.value;
		var n = satz * std;
		stdWert.textContent = std;
		netto.textContent = euro(n);
		brutto.textContent = euro(Math.round(n * 1.19 * 100) / 100);
		regler.style.setProperty('--fill', ((std - regler.min) / (regler.max - regler.min) * 100) + '%');
		var betreff = 'Anfrage: ' + aktiv.getAttribute('data-name') + ', ca. ' + std + ' Std.';
		var text = 'Hallo Katharina,\n\nich interessiere mich für ' + aktiv.getAttribute('data-name') + ' im Umfang von etwa ' + std +
			' Stunden (Schätzung laut Preisrechner: ' + euro(n) + ' netto).\n\nWorum es geht:\n\n\nViele Grüße';
		anfrage.href = 'mailto:info@katharinagreb.de?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(text);
	}

	Array.prototype.forEach.call(knoepfe, function (k) {
		k.addEventListener('click', function () {
			Array.prototype.forEach.call(knoepfe, function (x) { x.setAttribute('aria-checked', 'false'); });
			k.setAttribute('aria-checked', 'true');
			aktiv = k;
			rechnen();
		});
	});
	regler.addEventListener('input', rechnen);
	rechnen();
})();

// Links mit data-faq: Pop-up "Kontakt" öffnen, passende FAQ-Frage aufklappen und hinscrollen.
(function () {
	// main.js stoppt Klicks innerhalb der Pop-ups, darum direkt am Link lauschen.
	var links = document.querySelectorAll('a[data-faq]');
	Array.prototype.forEach.call(links, function (link) {
		link.addEventListener('click', function () {
			var ziel = document.getElementById(link.getAttribute('data-faq'));
			if (!ziel) return;
			ziel.open = true;
			// Warten, bis main.js das Pop-up gewechselt und nach oben gescrollt hat.
			setTimeout(function () { ziel.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 900);
		});
	});
})();
