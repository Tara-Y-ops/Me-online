// The AI quote and response for a check-in, on a sheet like a page of a
// book (Sprint 2 design in ui-review/). On the check-in result the response
// is typed out; in History it is shown at once.

import { Typewriter } from './Typewriter';

interface QuoteSheetProps {
  quote: string;
  response: string;
  typeResponse?: boolean; // Type the response out, as on the check-in result
}

export function QuoteSheet({ quote, response, typeResponse = false }: QuoteSheetProps) {
  return (
    <figure className="quote-sheet">
      <blockquote>{quote}</blockquote>
      <figcaption className="quote-response">{typeResponse ? <Typewriter text={response} /> : response}</figcaption>
    </figure>
  );
}
