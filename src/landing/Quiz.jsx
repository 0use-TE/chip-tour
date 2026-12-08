import React, { useState } from 'react';
import { CheckOutlined, CloseOutlined, ReloadOutlined, ArrowRightOutlined } from '@ant-design/icons';

export default function Quiz({ items: QUIZ, onDone }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);
  const done = i >= QUIZ.length;

  if (done) {
    const msg = score === QUIZ.length ? '全对！这块板子你已经心里有数了。' : score >= QUIZ.length * 0.6 ? '很不错，剩下的回头翻一翻就懂了。' : '没关系，往上翻翻再来一次。';
    return (
      <div className="quiz frost">
        <div className="eyebrow"><span>完成</span></div>
        <h3 className="quiz-score">{score} / {QUIZ.length}</h3>
        <p>{msg}</p>
        <button type="button" className="pill dark" onClick={() => { setI(0); setPick(null); setScore(0); }}><ReloadOutlined /> 再来一次</button>
      </div>
    );
  }

  const q = QUIZ[i];
  const answered = pick !== null;
  const choose = (k) => { if (answered) return; setPick(k); if (k === q.ok) setScore((s) => s + 1); };
  const next = () => { if (i + 1 === QUIZ.length && onDone) onDone(score); setI(i + 1); setPick(null); };

  return (
    <div className="quiz frost">
      <div className="eyebrow">
        <span>第 {i + 1} 题 / 共 {QUIZ.length} 题</span>
        <span className="qdots">{QUIZ.map((_, k) => <i key={k} className={k < i ? 'done' : k === i ? 'cur' : ''} />)}</span>
      </div>
      <h3>{q.q}</h3>
      <div className="qopts">
        {q.a.map((a, k) => {
          const cls = !answered ? '' : k === q.ok ? 'right' : k === pick ? 'wrong' : 'fade';
          return (
            <button key={a} type="button" className={`qopt ${cls}`} onClick={() => choose(k)} disabled={answered && cls === 'fade'}>
              <span className="qk">{'ABCD'[k]}</span>{a}
              {answered && k === q.ok && <CheckOutlined className="qi" />}
              {answered && k === pick && k !== q.ok && <CloseOutlined className="qi" />}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className={`qwhy ${pick === q.ok ? 'ok' : 'bad'}`}>
          <b>{pick === q.ok ? '答对了。' : '差一点。'}</b>{q.why}
          <button type="button" className="pill dark" onClick={next}>{i + 1 === QUIZ.length ? '看成绩' : '下一题'} <ArrowRightOutlined /></button>
        </div>
      )}
    </div>
  );
}
