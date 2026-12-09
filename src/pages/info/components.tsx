import {useId, useState} from 'react';
import {Minus, Plus} from 'lucide-react';
import {SectionHeading} from '../../shared';
import {ContactForm} from '../../ContactForm';
import '../../info.css';
export function InfoContact({service, id='business-contact', formRequestKey}: {service?:string; id?:string; formRequestKey?:string} = {}) {
  return <section className="section info-contact-section" id={id}><div className="container">
    <SectionHeading title="Gửi nhu cầu nhân lực"/>
    <ContactForm key={service} businessEntryKey={formRequestKey} initialService={service} initialMode="F01"/>
  </div></section>;
}
export function FAQ({ questions, columns = 1 }: { questions: [string, string][]; columns?: 1 | 2 }) {
  const id = useId();
  const [active, setActive] = useState<number | null>(0);

  function renderItem([question, answer]: [string, string], i: number) {
    const isOpen = active === i;
    return (
      <div className={`info-faq-item ${isOpen ? 'is-open' : ''}`} key={question}>
        <h3>
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={`${id}-answer-${i}`}
            onClick={() => setActive(value => (value === i ? null : i))}
          >
            <span>{question}</span>
            {isOpen
              ? <Minus size={18} strokeWidth={1.75} aria-hidden="true" />
              : <Plus size={18} strokeWidth={1.75} aria-hidden="true" />}
          </button>
        </h3>
        <div className="service-faq-answer" id={`${id}-answer-${i}`} aria-hidden={!isOpen} inert={!isOpen}>
          <div><p>{answer}</p></div>
        </div>
      </div>
    );
  }

  if (columns === 2 && questions.length > 1) {
    const mid = Math.ceil(questions.length / 2);
    const leftItems = questions.slice(0, mid);
    const rightItems = questions.slice(mid);
    return (
      <div className="info-faq info-faq--two-col">
        <div className="info-faq-col">
          {leftItems.map((item, offset) => renderItem(item, offset))}
        </div>
        <div className="info-faq-col">
          {rightItems.map((item, offset) => renderItem(item, mid + offset))}
        </div>
      </div>
    );
  }

  return (
    <div className="info-faq">
      {questions.map((item, i) => renderItem(item, i))}
    </div>
  );
}

