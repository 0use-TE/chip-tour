import React from 'react';
import Lesson from '../lessons/Lesson.jsx';
import { ADV } from '../content/adv.jsx';
import { otaLesson } from '../content/ota.jsx';

/** 芯片进阶页。STM32 / PY32 套用课程模板，多一张"和 ESP32 有什么不同"；"分区和 OTA"三颗芯片共用一页 */
export default function AdvPage({ chip, slug }) {
  if (slug === 'ota') return <Lesson key={`${chip}/ota`} path={`/chip/${chip}/ota`} data={otaLesson(chip)} />;
  const d = ADV[chip][slug];
  const name = chip === 'stm32' ? 'STM32' : 'PY32';
  return <Lesson key={`${chip}/${slug}`} path={`/chip/${chip}/${slug}`} vsName={name} data={{ ...d, no: name, kicker: '进阶' }} />;
}
