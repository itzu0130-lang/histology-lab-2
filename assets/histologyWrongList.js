import {isPracticeQuestion} from './histologyPracticeScope.js?v=scope3';
export function identificationPrompt(q, original = q.prompt) {
  if (!original || q.sectionId === 'indirect') return original;
  const a = (q.sourceAnswer || '').trim().toLowerCase();
  const marker = q.markerNumber || '1';
  const at = /箭頭|框|圈/.test(marker) ? '圖中' + marker + '所指處' : '圖中 ' + marker + ' 號標示處';
  if (a === 'muscle') return at + '是哪一種器官？請寫出器官名稱。';
  if (/^arrector pili muscle/.test(a)) return at + '是哪一條肌肉？' + (a.includes('smooth muscle') ? '它屬於哪一類肌組織？' : '');
  if (!/構造|結構|細胞名稱|哪一種細胞|哪一種組織/.test(original) || /哪一種血管|哪一層.*血管|左右|依序|分別|兩種|同時|哪兩/.test(original)) return original;
  let ask;
  if (/^(smooth|skeletal|cardiac) muscle$/.test(a)) ask='屬於哪一類肌組織？';
  else if (/^(cardiac muscle\/myocardium|myocardium|epicardium|endocardium)$/.test(a)) ask='屬於心壁的哪一層？';
  else if (/^(epi|peri|endo)mysium$/.test(a)) ask='是哪一層包覆骨骼肌的結締組織膜？';
  else if (/^(skeletal )?muscle fibers?$/.test(a)) ask='是哪一種肌細胞？請寫出肌纖維名稱。';
  else if (/^(nuclear bag|nuclear chain) fibers?$/.test(a)) ask='是哪一類梭內肌纖維？';
  else if (/^purkinje fibers?$/.test(a)) ask='是哪一種特化的心臟傳導纖維？';
  else if (/^(circular layer|longitudinal layer|longitudinal smooth muscle|smooth muscle fibers \(longitudinal bundles\))$/.test(a)) ask='的平滑肌束沿哪個方向排列？';
  else if (a==='bundles of smooth muscle cells') ask='這些成束排列的細胞屬於哪一類肌組織？';
  else if (/^tunica (intima|media|adventitia)$/.test(a)) ask='是血管壁的哪一層？';
  else if (/^(collagen|elastic) fibers?$/.test(a)) ask='是哪一種結締組織纖維？';
  else if (/^(internal |external )?elastic lamina$|^elastic lamellae$/.test(a)) ask='是血管壁的哪一種膜狀構造？';
  else if (/^(small muscular artery|arteriole|venule|capillaries|vasa vasorum)$/.test(a)) ask='是哪一種血管？';
  return ask ? at + ask : original;
}

export function makeWrongList(React) {
  const h = React.createElement;
  return function WrongList({sections, activeId, data, read, decide, wrongIds, prompt, image}) {
    const [opened, setOpened] = React.useState({});
    const rows = [];
    for (const section of sections) {
      const bank = section.bank || section;
      const attempts = (section.id === activeId ? data : read(section.id)).attempts;
      const ids = wrongIds(attempts, decide);
      const current = new Map(bank.questions.map(q => [q.id, q]));
      for (const attempt of attempts) {
        for (const snapshot of attempt.questions) {
          if (!ids.delete(snapshot.id)) continue;
          const q = current.get(snapshot.id) || snapshot;
          if (!isPracticeQuestion(q)) continue;
          rows.push({section, bank, q, key:section.id + '/' + q.id});
        }
      }
    }
    return h('section', {'aria-label':'全部錯題'}, h('h3',null,'全部教材的錯題（'+rows.length+'）'),
      rows.length ? h('ol',null,rows.map(({section,bank,q,key})=>h('li',{key,style:{marginBottom:'1.2em'}},
        h('small',null,section.title+' · '+(q.sourceFile || '')+(q.sourcePage?' · '+q.sourcePage:'')),
        h('p',null,prompt(q)),h('p',null,'答案：',h('strong',null,q.sourceAnswer)),
        q.figureId && bank.figures.some(f=>f.id===q.figureId) && h('button',{type:'button','aria-expanded':!!opened[key],
          onClick:()=>setOpened(old=>({...old,[key]:!old[key]}))},opened[key]?'收起題圖':'查看題圖'),
        opened[key] && image(bank,q)
      ))) : h('p',null,'目前沒有標記為答錯的題目。'));
  };
}
