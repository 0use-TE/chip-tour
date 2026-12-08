import React from 'react';

export default function Section({ id, no, kicker, title, lede, tone, children }) {
  return (
    <section id={`sec-${id}`} className={`sec ${tone || ''}`}>
      <div className="sec-in">
        <div className="sec-kicker">{no && <b>{no}</b>}{kicker}</div>
        <h2>{title}</h2>
        {lede && <p className="sec-lede">{lede}</p>}
        {children}
      </div>
    </section>
  );
}
