document.addEventListener("DOMContentLoaded", function () {
    const input = document.getElementById("userInput");
    input.addEventListener("keypress", function (e) {
        if (e.key === "Enter") {
            e.preventDefault();
            sendTypedMessage();
        }
    });
});


function suggest(text) {
    const input = document.getElementById("userInput");
    input.value = text;
    document.getElementById("suggestionBox").style.display = "none";
    sendTypedMessage();
}


function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== "") {
        const cookies = document.cookie.split(";");
        for (let cookie of cookies) {
            cookie = cookie.trim();
            if (cookie.startsWith(name + "=")) {
                cookieValue = decodeURIComponent(cookie.slice(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}


function toggleChatbot() {
    const widget = document.getElementById("chatbotWidget");
    const input = document.getElementById("userInput");
    const backdrop = document.getElementById("chatbotBackdrop");
    const toggle = document.querySelector(".chatbot-toggle");

    const isOpen = widget.classList.contains("show");

    if (isOpen) {
        widget.classList.remove("show");
        backdrop.classList.remove("show");
        toggle.style.display = "block"; // show icon
    } else {
        widget.classList.add("show");
        backdrop.classList.add("show");
        // toggle.style.display = "none"; // hide icon
        setTimeout(() => {
            input.focus();
            input.select(); // select existing text if any
        }, 100); // slight delay for smoother focus
    }
}

function sendTypedMessage() {
    // ... (existing code for message, typing indicator)

    const kendraKeywords = ['near', 'nearest', 'nearby', 'kendra', 'eseva', 'maha', 'maha eseva', 'e-seva', 'E-seva'];
    const isKendraQuery = kendraKeywords.some(keyword => message.toLowerCase().includes(keyword));

    console.log("User message:", message);
    console.log("Is Kendra query?", isKendraQuery);

    if (isKendraQuery) {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                function (position) {
                    console.log("Geolocation success! Position:", position);
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;

                    console.log("Sending fetch request with lat:", lat, "lng:", lng); // NEW LOG

                    // ... the fetch request block starts here ...
                    fetch("/chatbot/", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "X-CSRFToken": getCookie("csrftoken")
                        },
                        body: JSON.stringify({ question: message, lat: lat, lng: lng })
                    })
                        // ... the rest of the .then() and .catch()
                        .then(res => res.json())
                        .then(data => {
                            typing.remove();
                            const bot = document.createElement("div");
                            bot.className = "chat-bubble bot";
                            bot.innerHTML = data.reply || "I didn't understand that.";
                            box.appendChild(bot);
                            box.scrollTop = box.scrollHeight;
                        })
                        .catch((error) => {
                            typing.remove();
                            console.error("Fetch error:", error);
                            const errorMsg = document.createElement("div");
                            errorMsg.className = "chat-bubble bot";
                            errorMsg.innerText = "An error occurred while fetching data.";
                            box.appendChild(errorMsg);
                            box.scrollTop = box.scrollHeight;
                        });
                },
                function (error) {
                    // ... (existing error handling)
                }
            );
        } else {
            // ... (existing geolocation not supported)
        }
    } else {
        // ... (existing code for non-kendra queries)
    }
}