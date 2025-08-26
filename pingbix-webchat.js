// pingbix-webchat.js  (drop-in replacement)
(function () {
  function createClient({ apiUrl }) {
    return {
      async send(message) {
        if (!apiUrl) throw new Error("Pingbix apiUrl is missing");
        const res = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: message })
        });
        let data = {};
        try { data = await res.json(); } catch (_) {}
        if (!res.ok) throw new Error(data.error || res.statusText || "Request failed");
        return data.answer || "No response";
      }
    };
  }

  function init(config) {
    const cfg = config || {};
    const client = createClient({ apiUrl: cfg.apiUrl });

    // HEADLESS / CUSTOM UI MODE
    // If autorender === false, don't inject any DOM. Just return the client.
    if (cfg.autorender === false || cfg.ui === "custom") {
      return client;
    }

    // DEFAULT EMBED UI (kept for compatibility)
    const toggleBtn = document.createElement("div");
    toggleBtn.className = "pingbix-toggle-btn";
    toggleBtn.textContent = "💬";
    Object.assign(toggleBtn.style, {
      position: "fixed",
      bottom: "20px",
      right: "20px",
      width: "48px",
      height: "48px",
      display: "grid",
      placeItems: "center",
      borderRadius: "50%",
      background: "#007bff",
      color: "#fff",
      cursor: "pointer",
      boxShadow: "0 4px 10px rgba(0,0,0,.2)",
      zIndex: "9999"
    });
    document.body.appendChild(toggleBtn);

    const chatDiv = document.createElement("div");
    chatDiv.id = "pingbix-webchat";
    chatDiv.className = "pingbix-container";
    Object.assign(chatDiv.style, {
      position: "fixed",
      bottom: "80px",
      right: "20px",
      width: "350px",
      height: "400px",
      border: "1px solid #ccc",
      background: "#fff",
      padding: "10px",
      overflow: "hidden",
      boxShadow: "0 0 10px rgba(0,0,0,0.2)",
      borderRadius: "8px",
      fontFamily: "Arial, sans-serif",
      display: "none",
      zIndex: "9999"
    });
    document.body.appendChild(chatDiv);

    toggleBtn.addEventListener("click", () => {
      chatDiv.style.display = chatDiv.style.display === "none" ? "block" : "none";
    });

    const messagesDiv = document.createElement("div");
    Object.assign(messagesDiv.style, {
      height: "300px",
      overflowY: "auto",
      marginBottom: "10px"
    });
    chatDiv.appendChild(messagesDiv);

    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Ask me something...";
    Object.assign(input.style, { width: "80%", padding: "5px" });
    chatDiv.appendChild(input);

    const btn = document.createElement("button");
    btn.innerText = "Send";
    Object.assign(btn.style, { width: "18%", padding: "5px" });
    chatDiv.appendChild(btn);

    async function sendQuestion() {
      const question = input.value.trim();
      if (!question) return;

      const userMsg = document.createElement("div");
      userMsg.style.color = "blue";
      userMsg.textContent = "You: " + question;
      messagesDiv.appendChild(userMsg);
      input.value = "";
      messagesDiv.scrollTop = messagesDiv.scrollHeight;

      try {
        const answer = await client.send(question);
        const botMsg = document.createElement("div");
        botMsg.style.color = "green";
        botMsg.textContent = "Bot: " + answer;
        messagesDiv.appendChild(botMsg);
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
      } catch (e) {
        const errMsg = document.createElement("div");
        errMsg.style.color = "red";
        errMsg.textContent = "Bot: Error connecting to server.";
        messagesDiv.appendChild(errMsg);
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
      }
    }

    btn.onclick = sendQuestion;
    input.addEventListener("keypress", (e) => { if (e.key === "Enter") sendQuestion(); });

    // Return client too, in case you want to use it elsewhere
    return client;
  }

  window.PingbixWebchat = { init, createClient };
})();
