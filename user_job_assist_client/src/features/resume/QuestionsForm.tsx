import { useState, type FormEvent } from 'react'
import { CheckCircle2, HelpCircle } from 'lucide-react'
import type { ClarifyingAnswer, ClarifyingQuestion } from '../../api/types'

interface QuestionsFormProps {
  questions: ClarifyingQuestion[]
  loadingQuestions: boolean
  savingAnswers: boolean
  answersSaved: boolean
  onLoadQuestions: () => void
  onSaveAnswers: (answers: ClarifyingAnswer[]) => void
}

export function QuestionsForm({
  questions,
  loadingQuestions,
  savingAnswers,
  answersSaved,
  onLoadQuestions,
  onSaveAnswers,
}: QuestionsFormProps) {
  const [drafts, setDrafts] = useState<Record<string, string>>({})

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const payload: ClarifyingAnswer[] = questions
      .map((q) => ({
        id: q.id,
        answer: (drafts[q.id] ?? '').trim(),
      }))
      .filter((item) => item.answer.length > 0)

    onSaveAnswers(payload)
  }

  return (
    <div className="card stack-md">
      <div className="row-between">
        <div className="row">
          <HelpCircle size={18} color="var(--primary)" />
          <div>
            <h2 className="card-title">3. Clarifying Questions (Honest Context)</h2>
            <p className="card-description">
              Answer only what accurately reflects your real experience—the AI
              never fabricates credentials.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onLoadQuestions}
          disabled={loadingQuestions}
        >
          {loadingQuestions
            ? 'Loading...'
            : questions.length > 0
              ? 'Refresh Questions'
              : 'Load Questions'}
        </button>
      </div>

      {answersSaved && (
        <div className="alert alert-success">
          <CheckCircle2 size={17} />
          <span>Answers saved. You can now generate a grounded rewrite.</span>
        </div>
      )}

      {questions.length > 0 && (
        <form className="stack-md" onSubmit={handleSubmit}>
          {questions.map((q, index) => (
            <div key={q.id} className="field">
              <label htmlFor={`question-${q.id}`} className="field-label">
                Q{index + 1}. {q.question}
              </label>
              <textarea
                id={`question-${q.id}`}
                className="textarea"
                style={{ minHeight: 74 }}
                value={drafts[q.id] ?? ''}
                onChange={(event) =>
                  setDrafts((prev) => ({
                    ...prev,
                    [q.id]: event.target.value,
                  }))
                }
                placeholder="Share real examples, metrics, or leave blank if not applicable..."
              />
            </div>
          ))}

          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={savingAnswers}
            >
              {savingAnswers ? 'Saving Answers...' : 'Save Answers'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
