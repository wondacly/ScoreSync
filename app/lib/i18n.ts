// Bilingual (Chinese / English) text constants for display and judge pages

export const i18n = {
  display: {
    waiting: {
      title: '等待开始 / Waiting to Start',
      subtitle: '评分即将开始，请稍候 / Scoring will begin soon, please wait',
    },
    finished: {
      title: '最终排名 / Final Rankings',
      noData: '暂无评分数据 / No scoring data yet',
      judgesCount: (count: number) => `共 ${count} 位评委评分 / ${count} judges scored`,
      backHome: '返回首页 / Back to Home',
    },
    scoring: {
      expertJudges: '专家评委实时评分 / Expert Judges Live Scoring',
      totalScore: '总分 / Total Score',
      waitingPlayer: '等待选手 / Waiting for Player',
      scoringProgress: '评分进度 / Scoring Progress',
      liveSystem: '实时打分系统 / Live Scoring System',
    },
    groupSummary: {
      title: (groupName: string) => `${groupName} / Group Summary`,
      noData: '该组暂无评分数据 / No scoring data for this group',
    },
  },
  judge: {
    loading: '加载中... / Loading...',
    login: {
      title: '评委登录 / Judge Login',
      hint: '请输入您的评委码 / Please enter your judge code',
      placeholder: '例如：J001 / e.g. J001',
      button: '进入评分 / Enter Scoring',
      error: '评委码无效，请检查后重试 / Invalid judge code, please try again',
    },
    waiting: {
      title: '等待评分开始 / Waiting for Scoring to Start',
      judgeLabel: '评委 / Judge',
    },
    finished: {
      title: '评分已结束 / Scoring Ended',
      judgeLabel: '评委 / Judge',
    },
    waitingPlayer: {
      title: '等待选手 / Waiting for Player',
      judgeLabel: '评委 / Judge',
    },
    scoringForm: {
      warning: '⚠️ 评分只能提交一次，请确认后提交 / Scores can only be submitted once, please confirm before submitting',
      maxScore: (max: number) => `满分 ${max} / Max ${max}`,
      total: '总分 / Total Score',
      submit: '提交评分 / Submit Score',
      error: '请为所有维度评分 / Please score all dimensions',
    },
    submitted: {
      title: '评分已提交 / Score Submitted',
      message: (name: string) => `您已完成对 ${name} 的评分 / You have completed scoring for ${name}`,
      waitNext: '请等待管理员切换至下一位选手 / Please wait for the admin to switch to the next player',
    },
    backHome: '返回首页 / Back to Home',
    logout: '退出登录 / Logout',
    exit: '退出 / Exit',
  },
};
