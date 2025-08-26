// pingbix-config.js
(function(){
  // Create client (with full Pingbix logic flow), no default widget
  window.PingbixClient = window.PingbixWebchat.createClient({
    apiUrl: "http://127.0.0.1:8000/chat",
    enableFileUpload: true   // 👈 allow file/image uploads
  });
})();
