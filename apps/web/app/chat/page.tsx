"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string; image?: string };

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"chat" | "image">("chat");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceLabel, setVoiceLabel] = useState("Female voice");
  const messagesEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  useEffect(() => {
    if (!("speechSynthesis" in window)) {
      setVoiceLabel("Voice unavailable");
      return;
    }
    const selectVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find((voice) =>
        /samantha|victoria|zira|susan|female|karen|moira|google uk english female/i.test(voice.name)
      );
      setVoiceLabel(preferred ? preferred.name : "Female voice (system default)");
    };
    selectVoice();
    window.speechSynthesis.onvoiceschanged = selectVoice;
  }, []);

  function speak(text: string) {
    if (!voiceEnabled || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find((voice) =>
      /samantha|victoria|zira|susan|female|karen|moira|google uk english female/i.test(voice.name)
    );
    if (preferred) utterance.voice = preferred;
    utterance.rate = 0.96;
    utterance.pitch = 1.08;
    window.speechSynthesis.speak(utterance);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!input.trim() || busy) return;
    const prompt = input.trim();
    setInput("");
    setError("");
    setBusy(true);
    setMessages((current) => [...current, { role: "user", content: prompt }]);

    try {
      if (mode === "image") {
        const response = await fetch("/api/image", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ prompt })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Image generation failed");
        setMessages((current) => [...current, {
          role: "assistant",
          content: data.description || "Image generated.",
          image: data.image
        }]);
      } else {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ messages: [...messages, { role: "user", content: prompt }] })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Request failed");
        setMessages((current) => [...current, { role: "assistant", content: data.content }]);
        speak(data.content);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="nivora-console">
      <section className="console-panel">
        <header className="console-header">
          <div>
            <p className="system-label">NIVORA // NEURAL INTERFACE</p>
            <h1>{mode === "image" ? "Visual synthesis" : "Neural conversation"}</h1>
          </div>
          <div className="voice-controls">
            <button
              className={`voice-toggle ${voiceEnabled ? "enabled" : ""}`}
              type="button"
              onClick={() => {
                setVoiceEnabled((enabled) => !enabled);
                if (voiceEnabled) window.speechSynthesis?.cancel();
              }}
            >
              <span className="voice-dot" />
              {voiceEnabled ? "Voice on" : "Voice off"}
            </button>
            <small>{voiceLabel}</small>
          </div>
        </header>

        <div className="ai-core" aria-hidden="true">
          <div className="core-ring ring-one" />
          <div className="core-ring ring-two" />
          <div className={`core-orb ${busy ? "thinking" : ""}`}>
            <span>N</span>
          </div>
          <div className="core-status">{busy ? "PROCESSING" : "SYSTEM READY"}</div>
        </div>

        <div className="mode-switch" role="tablist" aria-label="Creation mode">
          <button className={mode === "chat" ? "active" : ""} onClick={() => setMode("chat")} type="button">Neural chat</button>
          <button className={mode === "image" ? "active" : ""} onClick={() => setMode("image")} type="button">Image synthesis</button>
        </div>

        <div className="messages high-tech">
          {messages.length === 0 && (
            <div className="empty-state">
              <span>AWAITING COMMAND</span>
              <p>{mode === "image" ? "Describe the image you want NIVORA to synthesize." : "Initiate a secure neural conversation."}</p>
            </div>
          )}
          {messages.map((message, index) => (
            <article className={message.role} key={`${index}-${message.content}`}>
              {message.image && <img className="generated-image" src={message.image} alt={message.content || "Generated image"} />}
              <p>{message.content}</p>
              {message.role === "assistant" && (
                <button className="speak-button" type="button" onClick={() => speak(message.content)}>▶ Speak</button>
              )}
            </article>
          ))}
          {busy && (
            <article className="assistant processing">
              <span className="processing-dots">Analyzing neural pathways</span>
            </article>
          )}
          {error && <p className="error">{error}</p>}
          <div ref={messagesEnd} />
        </div>

        <form onSubmit={submit} className="chat-form neural-form">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={mode === "image" ? "Describe an image..." : "Transmit a message..."}
          />
          <button disabled={busy || !input.trim()} type="submit">
            {mode === "image" ? "Synthesize" : "Transmit"}
          </button>
        </form>
      </section>
    </main>
  );
}
