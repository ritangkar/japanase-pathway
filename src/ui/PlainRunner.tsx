import { useRef, useState } from 'preact/hooks';
import { Button, Progress } from './components';
import { QuestionCard } from './Quiz';
import type { Question } from '../quiz/build';

export interface PlainResult {
  answers: { q: Question; correct: boolean }[];
}
/** Runs questions without writing any review: used for the listening lab and practice mocks. */
export function PlainRunner({ questions, onDone }: { questions: Question[]; onDone: (r: PlainResult) => void }) {
  const [i, setI] = useState(0);
  const [answered, setAnswered] = useState(false);
  const log = useRef<PlainResult['answers']>([]);
  const q = questions[i];
  if (!q) return null;
  return (
    <div class="stack">
      <Progress value={(i / questions.length) * 100} label="Progress" />
      <p class="muted small" aria-live="polite">
        Question {i + 1} of {questions.length}
      </p>
      <QuestionCard
        q={q}
        onAnswer={(correct) => {
          log.current.push({ q, correct });
          setAnswered(true);
        }}
      />
      {answered && (
        <Button
          block
          onClick={() => {
            setAnswered(false);
            if (i + 1 >= questions.length) onDone({ answers: log.current });
            else setI(i + 1);
          }}
        >
          {i + 1 >= questions.length ? 'Finish' : 'Next'}
        </Button>
      )}
    </div>
  );
}
