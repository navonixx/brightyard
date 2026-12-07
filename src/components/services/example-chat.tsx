/** A static, clearly labelled sample conversation for the AI chatbot service. Not a live bot. */
const LINES = [
  { from: "user", text: "Hi! Are you open on Sunday evening?" },
  { from: "bot", text: "Yes — on Sundays we serve dinner from 5 pm to 10 pm. Would you like to book a table?" },
  { from: "user", text: "Yes, for 4 people around 7." },
  { from: "bot", text: "Great. I can pass that to our team to confirm. What name and email should they use?" },
  { from: "user", text: "Sam, sam@example.com" },
  { from: "bot", text: "Thanks, Sam. Your request for 4 at 7 pm on Sunday has been sent — the team will confirm by email shortly." },
] as const;

export function ExampleChat() {
  return (
    <figure className="aw-chat" data-reveal="up">
      <div className="aw-chat-top">
        <span className="aw-chat-dot" aria-hidden="true" />
        <b>Restaurant assistant</b>
        <span className="aw-badge is-soon">Example</span>
      </div>
      <ol className="aw-chat-log" aria-label="Example conversation">
        {LINES.map((l, i) => (
          <li key={i} className={l.from === "bot" ? "is-bot" : "is-user"}>
            <span className="aw-sr">{l.from === "bot" ? "Assistant: " : "Visitor: "}</span>
            {l.text}
          </li>
        ))}
      </ol>
      <figcaption>Illustration of a typical exchange. Names and details are examples.</figcaption>
    </figure>
  );
}
