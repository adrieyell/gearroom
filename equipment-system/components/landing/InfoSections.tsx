const questions = [
  {
    question: "How do I request equipment?",
    answer:
      "Sign in, browse the available equipment, choose your shoot dates, and submit a borrowing request.",
  },
  {
    question: "When can I pick up my equipment?",
    answer:
      "Pick up your equipment at the designated desk after your request has been approved.",
  },
  {
    question: "When should I return the equipment?",
    answer: "Return borrowed equipment on the agreed return date.",
  },
]

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="scroll-mt-8 px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-3xl text-center">
        <h2
          id="about-title"
          className="text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          About
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-brand-ink/70">
          A simple way for photographers, creators, and teams to find shared
          equipment, request what they need, and keep borrowing organized.
        </p>
      </div>
    </section>
  )
}

export function FAQSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="scroll-mt-8 bg-brand-blue/50 px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-3xl">
        <h2
          id="faq-title"
          className="text-center text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Frequently Asked Questions
        </h2>
        <div className="mt-8 divide-y divide-brand-slate">
          {questions.map(({ question, answer }) => (
            <details key={question} className="group py-5">
              <summary className="cursor-pointer list-none font-semibold marker:hidden">
                {question}
                <span
                  aria-hidden="true"
                  className="float-right text-brand-accent transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 leading-relaxed text-brand-ink/70">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
