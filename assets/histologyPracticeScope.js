export function isPracticeQuestion(question) {
  const answer = (question.sourceAnswer || '').normalize('NFKC').trim();
  return !/^(?:muscle\s+fib(?:er|re)s?|(?:\d+(?:\.\d+)?\s*[x×倍]|[x×]\s*\d+(?:\.\d+)?))$/i.test(answer);
}

export function practiceBank(bank) {
  return {...bank, questions: bank.questions.filter(isPracticeQuestion)};
}

export function restorePracticeDraft(state) {
  const draft = state.data.draft;
  if (draft?.phase !== 'answering') return state;
  const questions = draft.questions.filter(isPracticeQuestion);
  if (questions.length === draft.questions.length) return state;
  const index = Math.min(draft.questions.slice(0, draft.index).filter(isPracticeQuestion).length, questions.length - 1);
  const next = questions.length ? {...draft, questions, index, stationDeadline: questions[index].id === draft.questions[draft.index]?.id ? draft.stationDeadline : null} : null;
  return {...state, data: {...state.data, draft: next}};
}
