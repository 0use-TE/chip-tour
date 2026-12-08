import React from 'react';
import { Typography } from 'antd';

export default function PageHead({ kicker, title, desc, extra }) {
  return (
    <div className="page-head">
      <div>
        {kicker && <div className="kicker">{kicker}</div>}
        <Typography.Title level={3} style={{ margin: 0 }}>{title}</Typography.Title>
        {desc && <Typography.Text type="secondary" className="page-desc">{desc}</Typography.Text>}
      </div>
      {extra && <div className="page-extra">{extra}</div>}
    </div>
  );
}
