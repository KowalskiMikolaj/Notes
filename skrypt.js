const KLUCZ_STORAGE = 'planerZadania';

function pobierzStanElementu(li) {
    const tekstSpan = li.querySelector('.tekst-zadania');
    const przyciskWykonane = li.querySelector('button.przycisk-wykonane');

    return {
        tresc: tekstSpan ? tekstSpan.textContent : '',
        przekreslony: tekstSpan ? tekstSpan.classList.contains('przekreslony') : false,
        cofniecia: Number(li.dataset.cofniecia || 0),
        wykonaneZablokowane: przyciskWykonane ? przyciskWykonane.disabled : false,
        dodane: li.dataset.dodane === 'true'
    };
}

function zapiszListe() {
    const elementy = document.querySelectorAll('#listaZadan li');
    const dane = [];

    elementy.forEach(function(li) {
        dane.push(pobierzStanElementu(li));
    });

    localStorage.setItem(KLUCZ_STORAGE, JSON.stringify(dane));
}

function przekresl(przycisk) {
    const elementListy = przycisk.parentElement;
    const tekstZadania = elementListy.querySelector('.tekst-zadania');

    if (tekstZadania) {
        tekstZadania.classList.add('przekreslony');
    }

    przycisk.disabled = true;

    const cofniecia = Number(elementListy.dataset.cofniecia || 0);

    if (cofniecia < 2 && !elementListy.querySelector('.przycisk-cofnij')) {
        const przyciskCofnij = document.createElement('button');
        przyciskCofnij.textContent = "Cofnij";
        przyciskCofnij.className = "przycisk-cofnij";

        przyciskCofnij.onclick = function() {
            cofnij(this);
        };

        przycisk.insertAdjacentElement('afterend', przyciskCofnij);
    }

    zapiszListe();
}

function cofnij(przyciskCofnij) {
    const elementListy = przyciskCofnij.parentElement;
    const tekstZadania = elementListy.querySelector('.tekst-zadania');
    const przyciskWykonane = elementListy.querySelector('button.przycisk-wykonane');

    if (tekstZadania) {
        tekstZadania.classList.remove('przekreslony');
    }

    let cofniecia = Number(elementListy.dataset.cofniecia || 0);
    cofniecia++;
    elementListy.dataset.cofniecia = cofniecia;

    if (przyciskWykonane) {
        przyciskWykonane.disabled = false;
    }

    przyciskCofnij.remove();
    zapiszListe();
}

function usunZadanie(przyciskUsun) {
    const elementListy = przyciskUsun.parentElement;
    elementListy.remove();
    zapiszListe();
}

function utworzElementZadania(dane) {
    const nowyElement = document.createElement('li');
    nowyElement.dataset.cofniecia = String(dane.cofniecia || 0);
    nowyElement.dataset.dodane = dane.dodane ? 'true' : 'false';

    const spanTekst = document.createElement('span');
    spanTekst.className = "tekst-zadania";
    spanTekst.textContent = dane.tresc;
    if (dane.przekreslony) {
        spanTekst.classList.add('przekreslony');
    }

    const przyciskWykonane = document.createElement('button');
    przyciskWykonane.textContent = "Wykonane";
    przyciskWykonane.className = "przycisk-wykonane";
    przyciskWykonane.disabled = Boolean(dane.wykonaneZablokowane);
    przyciskWykonane.onclick = function() {
        przekresl(this);
    };

    nowyElement.appendChild(spanTekst);
    nowyElement.appendChild(przyciskWykonane);

    if (dane.przekreslony && (dane.cofniecia || 0) < 2) {
        const przyciskCofnij = document.createElement('button');
        przyciskCofnij.textContent = "Cofnij";
        przyciskCofnij.className = "przycisk-cofnij";
        przyciskCofnij.onclick = function() {
            cofnij(this);
        };
        przyciskWykonane.insertAdjacentElement('afterend', przyciskCofnij);
    }

    if (dane.dodane) {
        const przyciskUsun = document.createElement('button');
        przyciskUsun.textContent = "Usuń";
        przyciskUsun.className = "przycisk-usun";
        przyciskUsun.onclick = function() {
            usunZadanie(this);
        };
        nowyElement.appendChild(przyciskUsun);
    }

    return nowyElement;
}

document.addEventListener('DOMContentLoaded', function() {
    const lista = document.getElementById('listaZadan');
    const zapisane = localStorage.getItem(KLUCZ_STORAGE);

    if (zapisane) {
        const tablicaZadan = JSON.parse(zapisane);
        lista.innerHTML = "";

        tablicaZadan.forEach(function(zadanie) {
            lista.appendChild(utworzElementZadania(zadanie));
        });
    } else {
        const poczatkowe = lista.querySelectorAll('li');
        poczatkowe.forEach(function(li) {
            const tekst = li.querySelector('.tekst-zadania')?.textContent || li.textContent.replace('Wykonane', '').trim();
            li.replaceWith(utworzElementZadania({
                tresc: tekst,
                przekreslony: false,
                cofniecia: 0,
                wykonaneZablokowane: false,
                dodane: false
            }));
        });
        zapiszListe();
    }
});

document.getElementById('przyciskDodaj').addEventListener('click', function() {
    const poleTekstowe = document.getElementById('noweZadanie');
    const trescZadania = poleTekstowe.value;

    if (trescZadania.trim() !== "") {
        const nowyElement = utworzElementZadania({
            tresc: trescZadania,
            przekreslony: false,
            cofniecia: 0,
            wykonaneZablokowane: false,
            dodane: true
        });

        document.getElementById('listaZadan').appendChild(nowyElement);
        poleTekstowe.value = "";
        zapiszListe();
    }
});