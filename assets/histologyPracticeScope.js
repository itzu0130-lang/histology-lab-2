const genericAnswers = new Set([
  'cell', 'cells', 'cell periphery', 'cytoplasm', 'vacuolated cytoplasm', 'vacuolized cytoplasm',
  'branching', 'striations', 'process', 'cellular process', 'intercellular space', 'lining cell',
  'blood vessel', 'blood vessels', 'blood vessels (in submucosa)', 'blood vessels with blood cells',
  'matrix', 'connective tissue', 'connective tissue proper', 'connective tissue sheath',
  'connective tissue with blood vessels', 'epithelium', 'surface epithelium', 'squamous',
  'lumen', 'duct', 'duct portion', 'secretory component', 'secretory portion', 'secretory unit',
  'excretory unit', 'capsule', 'lobule', 'cortex', 'medulla', 'hilum', 'valve', 'sinus',
  'nerve fiber', 'white blood cell', 'developing blood cells', 'lymphoid cells',
  '中央核', '周邊核', '細胞核', '雙核', '管腔', '血管', '結締組織', '基質'
]);

export function isPracticeQuestion(question) {
  const answer = (question.sourceAnswer || '').normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');
  if (genericAnswers.has(answer) || /^(?:(?:one|two|one or two|single|double|central|peripheral|centrally|peripherally|located|cell|\d+)\s+)*(?:nucleus|nuclei)$/.test(answer)) return false;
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
