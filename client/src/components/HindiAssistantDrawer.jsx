import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Send, ArrowUpRight } from "lucide-react";
import { api } from "../services/api";

const PROMPTS = [
  "किसान योजनाएं बताओ (Farmer schemes)",
  "महिलाओं के लिए योजनाएं (Women schemes)",
  "आयुष्मान भारत कार्ड कैसे बनेगा?",
  "बिजनेस या मुद्रा लोन (Business loans)",
  "छात्रवृत्ति योजना (Student scholarships)",
];

export default function HindiAssistantDrawer({ open, onClose }) {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "नमस्ते! मैं JanSeva CivicShield सहायक हूँ।\n\nआप मुझसे किसी भी सरकारी योजना, पात्रता, या आवश्यक दस्तावेज़ों के बारे में हिंदी या English में पूछ सकते हैं।",
      recommendedSchemes: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const sendMessage = async (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query || busy) return;

    const nextHistory = [...messages, { role: "user", text: query }];
    setMessages(nextHistory);
    setInput("");
    setBusy(true);

    try {
      const res = await api.chatAssistant({ message: query, history: nextHistory });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res.reply,
          recommendedSchemes: res.recommendedSchemes || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Could not reach advisor: ${err.message}`,
          recommendedSchemes: [],
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 90,
        background: "rgba(19, 27, 46, 0.45)",
        display: "flex",
        justifyContent: "flex-end",
      }}
      onClick={onClose}
    >
      <div
        className="rise-in"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 440,
          height: "100%",
          background: "var(--paper)",
          borderLeft: "1px solid var(--rule-strong)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            padding: "16px 20px",
            background: "var(--surface)",
            borderBottom: "1px solid var(--rule)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--saffron)" }}>
              Bilingual Scheme Desk
            </div>
            <div className="font-display" style={{ fontSize: 19, fontWeight: 600 }}>
              हिंदी / English Advisor
            </div>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div style={{ padding: "10px 16px", display: "flex", gap: 6, overflowX: "auto", borderBottom: "1px solid var(--rule)", background: "var(--surface-subtle)" }}>
          {PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => sendMessage(p)}
              style={{
                flexShrink: 0,
                padding: "5px 10px",
                borderRadius: 999,
                border: "1px solid var(--rule-strong)",
                background: "var(--surface)",
                fontSize: 11.5,
                cursor: "pointer",
                color: "var(--ink-secondary)",
              }}
            >
              {p}
            </button>
          ))}
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
          {messages.map((m, i) => (
            <div
              key={i}
              style={{
                alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                maxWidth: "90%",
                background: m.role === "user" ? "var(--ink)" : "var(--surface)",
                color: m.role === "user" ? "#fff" : "var(--ink)",
                border: m.role === "user" ? "none" : "1px solid var(--rule)",
                borderRadius: 12,
                padding: "12px 14px",
                fontSize: 13.5,
                whiteSpace: "pre-line",
              }}
            >
              <div>{m.text}</div>

              {m.recommendedSchemes?.length > 0 && (
                <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                  {m.recommendedSchemes.map((s) => (
                    <button
                      key={s._id}
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate(`/finder?q=${encodeURIComponent(s.name)}`);
                      }}
                      style={{
                        textAlign: "left",
                        padding: "9px 11px",
                        borderRadius: 8,
                        border: "1px solid var(--saffron-border)",
                        background: "var(--saffron-soft)",
                        cursor: "pointer",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ink)" }}>{s.name}</div>
                        <div style={{ fontSize: 11.5, color: "var(--saffron)" }}>{s.benefit}</div>
                      </div>
                      <ArrowUpRight size={15} color="var(--saffron)" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {busy && <div style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>Checking 35 official schemes...</div>}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          style={{
            padding: 14,
            background: "var(--surface)",
            borderTop: "1px solid var(--rule)",
            display: "flex",
            gap: 8,
          }}
        >
          <input
            className="field-input"
            placeholder="Ask in Hindi or English..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className="btn btn-saffron" disabled={busy}>
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}
