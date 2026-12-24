export function Faq({
  items,
}: {
  items: { question: string; answer: string }[];
}) {
  return (
    <section id="faq" className="wrap section-tail faq content-in">
      <div className="heading">
        <h2>Yang sering ditanya</h2>
      </div>
      {items.map((faq) => (
        <details key={faq.question}>
          <summary>{faq.question}</summary>
          <p>{faq.answer}</p>
        </details>
      ))}
    </section>
  );
}
