// ============================================================
// CZAT - ten kod działa w przeglądarce.
//
// Co się dzieje po kliknięciu "Wyślij":
//   1. Bierzemy tekst z pola i czyścimy pole.
//   2. Pokazujemy pytanie i loader (kręcące się kółko).
//   3. Wysyłamy całą rozmowę do serwera (index.py, adres /api/chat).
//   4. Serwer pyta model AI i odsyła odpowiedź.
//   5. Zapisujemy pytanie i odpowiedź, a potem rysujemy rozmowę od nowa.
// ============================================================

// Czekamy, aż przeglądarka wczyta cały HTML.
// Bez tego kod mógłby szukać elementów, których jeszcze nie ma na stronie.
document.addEventListener("DOMContentLoaded", function() {

    // querySelector znajduje element na stronie. Znak # oznacza szukanie po id.
    var chatbot = document.querySelector("#chatbot")
    var chatHistory = document.querySelector("#chat_history")

    // Odczytuje historię rozmowy.
    // W HTML-u jest zapisana jako tekst, a JSON.parse zamienia ten tekst na listę.
    function readHistory() {
        return JSON.parse(chatHistory.textContent)
    }

    // Dodaje na stronie jedną wiadomość, np. addMessage("Ty: ", "Cześć")
    function addMessage(author, content) {
        // Tworzymy nowy, pusty akapit <p>...
        var p = document.createElement("p")
        // ...wpisujemy do niego tekst...
        // Używamy textContent, a nie innerHTML. innerHTML potraktowałby wiadomość
        // jak kod HTML i ktoś mógłby w ten sposób uruchomić na stronie własny kod.
        // Taki atak nazywa się XSS.
        p.textContent = author + content
        // ...i wstawiamy go na koniec rozmowy.
        document.querySelector("#chat_content").appendChild(p)
        return p
    }

    // Rysuje całą rozmowę od nowa: najpierw czyści miejsce na wiadomości,
    // a potem dodaje po kolei każdą wiadomość z historii.
    function showHistory() {
        document.querySelector("#chat_content").textContent = ""

        readHistory().forEach(function(message) {
            // warunek ? a : b  to krótki zapis if/else:
            // jeśli napisał to użytkownik, podpis to "Ty: ", a jeśli nie, to "Bot: "
            addMessage(message.role === "user" ? "Ty: " : "Bot: ", message.content)
        })
    }

    // Pokazuje loader, czyli znak, że czekamy na odpowiedź.
    function showLoader() {
        var spinner = document.createElement("span")
        // Klasa z Bootstrapa, która rysuje kręcące się kółko.
        spinner.className = "spinner-border"
        // Opis dla osób niewidomych - przeczyta go czytnik ekranu.
        spinner.setAttribute("role", "status")
        spinner.setAttribute("aria-label", "Czekam na odpowiedź")
        addMessage("Bot: ", "").appendChild(spinner)
    }

    // Ta funkcja uruchamia się za każdym razem, gdy ktoś wyśle formularz.
    chatbot.addEventListener("submit", function(e){
        // Normalnie formularz przeładowuje stronę. Tutaj tego nie chcemy.
        e.preventDefault()
        var chatInput = document.querySelector("#chat_input")
        var button = chatbot.querySelector("button[type=submit]")
        // Wiadomość w formacie, którego oczekuje OpenAI: kto napisał i co napisał.
        var question = { role: "user", content: chatInput.value }

        // Tekst mamy już w zmiennej question, więc możemy wyczyścić pole.
        chatInput.value = ""
        // Blokujemy przycisk, żeby nie wysłać drugiej wiadomości przed odpowiedzią.
        button.disabled = true
        addMessage("Ty: ", question.content)
        showLoader()

        // fetch wysyła dane do serwera bez przeładowania strony.
        fetch('/api/chat', {
            method: "POST",
            // Informujemy serwer, że wysyłamy JSON. Bez tego Flask zwróci błąd 415.
            headers: { "Content-Type": "application/json" },
            // concat dokleja pytanie do historii, a JSON.stringify zamienia listę na tekst.
            // Wysyłamy całą rozmowę, bo model AI nie pamięta poprzednich pytań.
            body: JSON.stringify(readHistory().concat(question))
        })
        // Na odpowiedź trzeba poczekać, a strona nie może się w tym czasie zawiesić.
        // Dlatego w .then podajemy funkcję, która uruchomi się dopiero, gdy dane przyjdą.
        .then(function(res){
            // console.log pokazuje dane w konsoli przeglądarki (klawisz F12).
            console.log(res)
            // Zamieniamy odpowiedź serwera z JSON-a na obiekt JavaScript.
            return res.json()
        })
        // Tutaj res to już gotowy obiekt, np. { answer: "Cześć!" }
        .then(function(res){
            console.log(res)
            // Historię zapisujemy dopiero teraz, gdy wiemy, że wszystko się udało.
            var answer = { role: "assistant", content: res.answer }
            chatHistory.textContent = JSON.stringify(readHistory().concat(question, answer))
        })
        // .catch uruchamia się tylko wtedy, gdy coś poszło nie tak,
        // np. nie ma internetu albo serwer zwrócił stronę z błędem zamiast JSON-a.
        .catch(function(error) {
            console.log(error)
            // Oddajemy tekst do pola, żeby można było wysłać go ponownie.
            // Wykrzyknik znaczy "nie": robimy to tylko wtedy, gdy pole jest puste.
            if (!chatInput.value) {
                chatInput.value = question.content
            }
        })
        // .finally uruchamia się zawsze na końcu: i po sukcesie, i po błędzie.
        .finally(function() {
            button.disabled = false
            // Rysujemy rozmowę od nowa z historii. Loadera w niej nie ma, więc znika.
            showHistory()
        })
    })

})