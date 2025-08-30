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
        toggle.style.display = "block";
    } else {
        widget.classList.add("show");
        backdrop.classList.add("show");

        setTimeout(() => {
            input.focus();
            input.select();
        }, 100); // slight delay for smoother focus
    }
}


function sendTypedMessage() {
    const input = document.getElementById("userInput");
    const box = document.getElementById("responseBox");
    const message = input.value.trim();
    if (!message) return;

    const userBubble = document.createElement("div");
    userBubble.className = "chat-bubble user";
    userBubble.innerText = message;
    box.appendChild(userBubble);
    box.scrollTop = box.scrollHeight;

    input.value = "";

    const typing = document.createElement("div");
    typing.className = "chat-bubble bot typing-indicator";
    typing.innerHTML =
        '<svg width="24" height="10"><circle cx="4" cy="5" r="4" fill="#aaa"><animate attributeName="opacity" values="1;0.2;1" dur="1s" repeatCount="indefinite" /></circle><circle cx="12" cy="5" r="4" fill="#aaa"><animate attributeName="opacity" values="0.2;1;0.2" dur="1s" begin="0.2s" repeatCount="indefinite" /></circle><circle cx="20" cy="5" r="4" fill="#aaa"><animate attributeName="opacity" values="1;0.2;1" dur="1s" begin="0.4s" repeatCount="indefinite" /></circle></svg>';
    box.appendChild(typing);
    box.scrollTop = box.scrollHeight;

    const kendraKeywords = ['near', 'nearest', 'nearby', 'kendra', 'eseva', 'maha', 'maha eseva', 'e-seva', 'E-seva'];
    const isKendraQuery = kendraKeywords.some(keyword => message.toLowerCase().includes(keyword));

    if (isKendraQuery) {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                function (position) {
                    // Success: send message with location data
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;

                    fetch("/chatbot/", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "X-CSRFToken": getCookie("csrftoken")
                        },
                        body: JSON.stringify({ question: message, lat: lat, lng: lng })
                    })
                        .then(res => res.json())
                        .then(data => {
                            typing.remove();
                            const bot = document.createElement("div");
                            bot.className = "chat-bubble bot";
                            bot.innerHTML = data.reply || "I didn't understand that.";
                            box.appendChild(bot);
                            box.scrollTop = box.scrollHeight;
                        })
                        .catch(() => {
                            typing.remove();
                            const error = document.createElement("div");
                            error.className = "chat-bubble bot";
                            error.innerText = "I can help you find nearby kendras or show their services.";
                            box.appendChild(error);
                            box.scrollTop = box.scrollHeight;
                        });
                },
                function (error) {
                    // Error: handle permission denial, timeout, etc.
                    typing.remove();
                    const errorBubble = document.createElement("div");
                    errorBubble.className = "chat-bubble bot";
                    errorBubble.innerHTML = "To find the nearest kendra, please enable location services in your browser settings and try again.";
                    box.appendChild(errorBubble);
                    box.scrollTop = box.scrollHeight;
                },
                {
                    enableHighAccuracy: true,
                    timeout: 5000,
                    maximumAge: 0
                }
            );
        } else {
            // Geolocation is not supported
            typing.remove();
            const errorBubble = document.createElement("div");
            errorBubble.className = "chat-bubble bot";
            errorBubble.innerHTML = "Your browser does not support geolocation. Please use a browser that does.";
            box.appendChild(errorBubble);
            box.scrollTop = box.scrollHeight;
        }
    } else {
        // Existing logic for other messages
        setTimeout(() => {
            fetch("/chatbot/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRFToken": getCookie("csrftoken")
                },
                body: JSON.stringify({ question: message })
            })
                .then(res => res.json())
                .then(data => {
                    typing.remove();
                    const bot = document.createElement("div");
                    bot.className = "chat-bubble bot";
                    bot.innerHTML = data.reply || "I didn't understand that.";
                    box.appendChild(bot);
                    box.scrollTop = box.scrollHeight;
                })
                .catch(() => {
                    typing.remove();
                    const error = document.createElement("div");
                    error.className = "chat-bubble bot";
                    error.innerText = "I can help you find nearby kendras or show their services.";
                    box.appendChild(error);
                    box.scrollTop = box.scrollHeight;
                });
        }, 1000);
    }
}












// document.addEventListener("DOMContentLoaded", function () {
//     const input = document.getElementById("userInput");
//     input.addEventListener("keypress", function (e) {
//         if (e.key === "Enter") {
//             e.preventDefault();
//             sendTypedMessage();
//         }
//     });
// });


// function suggest(text) {
//     const input = document.getElementById("userInput");
//     input.value = text;
//     document.getElementById("suggestionBox").style.display = "none";
//     sendTypedMessage();
// }


// function getCookie(name) {
//     let cookieValue = null;
//     if (document.cookie && document.cookie !== "") {
//         const cookies = document.cookie.split(";");
//         for (let cookie of cookies) {
//             cookie = cookie.trim();
//             if (cookie.startsWith(name + "=")) {
//                 cookieValue = decodeURIComponent(cookie.slice(name.length + 1));
//                 break;
//             }
//         }
//     }
//     return cookieValue;
// }


// function toggleChatbot() {
//     const widget = document.getElementById("chatbotWidget");
//     const input = document.getElementById("userInput");
//     const backdrop = document.getElementById("chatbotBackdrop");
//     const toggle = document.querySelector(".chatbot-toggle");

//     const isOpen = widget.classList.contains("show");

//     if (isOpen) {
//         widget.classList.remove("show");
//         backdrop.classList.remove("show");
//         toggle.style.display = "block"; // show icon
//     } else {
//         widget.classList.add("show");
//         backdrop.classList.add("show");
//         // toggle.style.display = "none"; // hide icon
//         setTimeout(() => {
//             input.focus();
//             input.select(); // select existing text if any
//         }, 100); // slight delay for smoother focus
//     }
// }



// function sendTypedMessage() {
//     const input = document.getElementById("userInput");
//     const box = document.getElementById("responseBox");
//     const message = input.value.trim();
//     if (!message) return;

//     // Add user message immediately
//     const userBubble = document.createElement("div");
//     userBubble.className = "chat-bubble user";
//     userBubble.innerText = message;
//     box.appendChild(userBubble);
//     box.scrollTop = box.scrollHeight;

//     input.value = "";

//     // Add typing indicator
//     const typing = document.createElement("div");
//     typing.className = "chat-bubble bot typing-indicator";
//     typing.innerHTML = `
//         <svg width="24" height="10">
//             <circle cx="4" cy="5" r="4" fill="#aaa">
//                 <animate attributeName="opacity" values="1;0.2;1"dur="1s" repeatCount="indefinite"/>
//             </circle>
//             <circle cx="12" cy="5" r="4" fill="#aaa">
//                 <animate attributeName="opacity" values="0.2;1;0.2"dur="1s" begin="0.2s" repeatCount="indefinite"/>
//             </circle>
//             <circle cx="20" cy="5" r="4" fill="#aaa">
//                 <animate attributeName="opacity" values="1;0.2;1"dur="1s" begin="0.4s" repeatCount="indefinite"/>
//             </circle>
//         </svg>`;
//     box.appendChild(typing);
//     box.scrollTop = box.scrollHeight;

//     setTimeout(() => {
//         fetch("/chatbot/", {
//             method: "POST",
//             headers: {
//                 "Content-Type": "application/json",
//                 "X-CSRFToken": getCookie("csrftoken")
//             },
//             body: JSON.stringify({ question: message })
//         })
//             .then(res => res.json())
//             .then(data => {
//                 typing.remove();
//                 const bot = document.createElement("div");
//                 bot.className = "chat-bubble bot";
//                 bot.innerHTML = data.reply || "I didn't understand that.";
//                 box.appendChild(bot);
//                 box.scrollTop = box.scrollHeight;
//             })
//             .catch(() => {
//                 typing.remove();
//                 const error = document.createElement("div");
//                 error.className = "chat-bubble bot";
//                 error.innerText = "I can help you find nearby kendrasor show their services.";
//                 box.appendChild(error);
//                 box.scrollTop = box.scrollHeight;
//             });
//     }, 1000); // 1 sec delay
// }
