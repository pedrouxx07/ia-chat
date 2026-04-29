import { useState } from "react";
import "./App.css";

const API_URL = "http://localhost:3001";

type ChatMessage = {
  role: "user" | "agent";
  text: string;
};

type ChatResponse = {
  reply: string;
  sessionId: string;
};

function App() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userText = message;

    setChat((prev) => [
      ...prev,
      { role: "user", text: userText }
    ]);

    setMessage("");
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          sessionId
        })
      });

      if (!res.ok) {
        throw new Error("Erro na resposta do servidor");
      }

      const data: ChatResponse = await res.json();

      setSessionId(data.sessionId);

      setChat((prev) => [
        ...prev,
        { role: "agent", text: data.reply }
      ]);
    } catch {
      setError("Não foi possível conectar ao agente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>Teste de Agente de IA</h1>

      <div className="chat-box">
        {chat.map((msg, i) => (
          <div
            key={i}
            className={`msg ${msg.role === "user" ? "user" : "agent"}`}
          >
            {msg.text}
          </div>
        ))}

        {loading && <div className="loading">Pensando...</div>}
      </div>

      {error && <p className="error">{error}</p>}

      <div className="input-area">
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Digite sua mensagem..."
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              sendMessage();
            }
          }}
        />

        <button onClick={sendMessage} disabled={loading}>
          Enviar
        </button>
      </div>
    </div>
  );
}

export default App;