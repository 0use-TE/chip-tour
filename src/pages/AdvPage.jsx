import React from 'react';
import Lesson from '../lessons/Lesson.jsx';
import { ADV } from '../content/adv.jsx';

/** STM32 / PY32 的进阶页，套用课程模板，多一张"和 ESP32 有什么不同" */
export default function AdvPage({ chip, slug }) {
  const d = ADV[chip][slug];
  const name = chip === 'stm32' ? 'STM32' : 'PY32';
  return <Lesson key={`${chip}/${slug}`} path={`/chip/${chip}/${slug}`} vsName={name} data={{ ...d, no: name, kicker: '进阶' }} />;
}
