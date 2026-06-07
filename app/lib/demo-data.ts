import { AppState } from './types';
import { generateId } from './store';

export function createDemoState(): AppState {
  const d1 = generateId();
  const d2 = generateId();
  const d3 = generateId();

  const g1 = generateId();
  const g2 = generateId();

  const p1 = generateId();
  const p2 = generateId();
  const p3 = generateId();
  const p4 = generateId();

  const j1 = generateId();
  const j2 = generateId();
  const j3 = generateId();
  const j4 = generateId();

  const dimensions = [
    { id: d1, name: '创意表现 / Creativity', maxScore: 100, weight: 0.3 },
    { id: d2, name: '技术实现 / Technical', maxScore: 100, weight: 0.4 },
    { id: d3, name: '现场展示 / Presentation', maxScore: 100, weight: 0.3 },
  ];

  const groups = [
    { id: g1, name: '第一组 / Group 1', order: 1 },
    { id: g2, name: '第二组 / Group 2', order: 2 },
  ];

  const players = [
    { id: p1, name: '张三团队 / Team Zhang', description: '智能家居解决方案 / Smart Home Solution', groupId: g1 },
    { id: p2, name: '李四团队 / Team Li', description: 'AI 教育平台 / AI Education Platform', groupId: g1 },
    { id: p3, name: '王五团队 / Team Wang', description: '绿色能源管理系统 / Green Energy System', groupId: g2 },
    { id: p4, name: '赵六团队 / Team Zhao', description: '智慧医疗助手 / Smart Medical Assistant', groupId: g2 },
  ];

  const judges = [
    { id: j1, name: '陈教授 / Prof. Chen', code: 'J001' },
    { id: j2, name: '刘总监 / Director Liu', code: 'J002' },
    { id: j3, name: '王主任 / Director Wang', code: 'J003' },
    { id: j4, name: '李专家 / Expert Li', code: 'J004' },
  ];

  const scores: AppState['scores'] = [
    { id: generateId(), judgeId: j1, playerId: p1, dimensionScores: { [d1]: 85, [d2]: 78, [d3]: 90 }, total: 83.7, createdAt: Date.now() - 100000 },
    { id: generateId(), judgeId: j2, playerId: p1, dimensionScores: { [d1]: 80, [d2]: 75, [d3]: 88 }, total: 80.4, createdAt: Date.now() - 90000 },
    { id: generateId(), judgeId: j3, playerId: p1, dimensionScores: { [d1]: 88, [d2]: 80, [d3]: 85 }, total: 84.1, createdAt: Date.now() - 80000 },
    { id: generateId(), judgeId: j4, playerId: p1, dimensionScores: { [d1]: 90, [d2]: 82, [d3]: 88 }, total: 86.2, createdAt: Date.now() - 70000 },
  ];

  return {
    eventName: '企创决赛 / Innovation Finals',
    eventDescription: '创新引领未来 / Innovation Leads the Future',
    dimensions,
    groups,
    players,
    judges,
    scores,
    currentPlayerId: p1,
    status: 'scoring',
    showingGroupId: null,
    hideJudgeNames: false,
  };
}
