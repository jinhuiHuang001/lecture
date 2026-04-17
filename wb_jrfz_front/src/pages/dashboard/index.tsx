import React from 'react';
import { Card, Row, Col, Statistic, Typography } from 'antd';
import { Column, Line, Pie } from '@ant-design/plots';

const { Title } = Typography;

// mock 数据
const riskAccountTrend = [
  { date: '2024-06-01', count: 5 },
  { date: '2024-06-02', count: 8 },
  { date: '2024-06-03', count: 12 },
  { date: '2024-06-04', count: 7 },
  { date: '2024-06-05', count: 15 },
  { date: '2024-06-06', count: 10 },
  { date: '2024-06-07', count: 18 },
];
const taskStatus = [
  { type: '执行中', value: 3 },
  { type: '已完成', value: 18 },
  { type: '失败', value: 1 },
];
const riskLevel = [
  { type: '高风险', value: 12 },
  { type: '中风险', value: 8 },
  { type: '低风险', value: 5 },
];

export default function Dashboard() {
  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>仪表盘</Title>
      <Row gutter={24} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic title="累计分析任务数" value={22} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="累计发现风险账户" value={25} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="本月新发现风险账户" value={8} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="涉案资金总额(万元)" value={320} precision={2} />
          </Card>
        </Col>
      </Row>
      <Row gutter={24} style={{ marginBottom: 24 }}>
        <Col span={12}>
          <Card title="近7天风险账户趋势" bordered={false}>
            <Line
              height={240}
              {...{
                data: riskAccountTrend,
                xField: 'date',
                yField: 'count',
                point: { size: 5, shape: 'diamond' },
                smooth: true,
                color: '#1d39c4',
                area: {},
                yAxis: { label: { formatter: (v: any) => `${v}个` } },
              }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card title="任务状态分布" bordered={false}>
            <Pie
              height={240}
              {...{
                data: taskStatus,
                angleField: 'value',
                colorField: 'type',
                radius: 0.9,
                label: { type: 'outer', content: '{name} {percentage}' },
                legend: { position: 'bottom' },
                color: ['#1890ff', '#52c41a', '#ff4d4f'],
              }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card title="风险等级分布" bordered={false}>
            <Column
              height={240}
              {...{
                data: riskLevel,
                xField: 'type',
                yField: 'value',
                color: ({ type }: { type: string }) => {
                  if (type === '高风险') return '#ff4d4f';
                  if (type === '中风险') return '#faad14';
                  return '#52c41a';
                },
                label: { position: 'middle', style: { fill: '#fff' } },
                yAxis: { label: { formatter: (v: any) => `${v}个` } },
              }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
