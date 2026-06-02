# ScoreSync · 实时打分系统

一个轻量、优雅的实时评分系统，适用于比赛、评选、路演等场景。支持多维度评分、评委独立打分、大屏实时展示、成绩自动排名。

> **前端** Next.js + React + TypeScript + Tailwind CSS  
> **后端** Apache + PHP（零依赖，纯标准库）  
> **数据** JSON 文件持久化，无需数据库

---

## ✨ 功能特性

| 模块 | 说明 |
|------|------|
| 🏠 **首页** | 活动信息展示，三入口导航 |
| ⚙️ **管理后台** | 配置活动名称/描述、选手、评委、评分维度；控制评分流程（开始/切换/结束）；实时查看成绩总览与排名柱状图 |
| 📝 **评委打分** | 评委通过验证码登录，按维度为当前选手打分，提交后锁定防止重复评分 |
| 🖥️ **展示大屏** | 实时同步当前选手总分、各评委打分、评分进度；结束后展示最终排名 |

### 核心亮点

- **多维度评分** — 支持自定义评分维度（如创意、表达、技术），可配置满分和权重
- **流程管控** — 管理员控制评分节奏：等待 → 评分中 → 结束，选手按顺序出场
- **实时同步** — 所有客户端通过同一 JSON 数据源同步状态，无需 WebSocket
- **评委隔离** — 每位评委通过独立验证码登录，只能查看和提交自己的评分
- **数据持久化** — 所有状态自动保存到服务器 `data.json`，刷新不丢失
- **零数据库依赖** — 纯 PHP 标准库 + 文件读写，部署极简

---

## 🏗️ 技术栈

- **框架**: [Next.js](https://nextjs.org/) 16 (App Router, Static Export)
- **UI**: React 19, Tailwind CSS 4, [Lucide Icons](https://lucide.dev/)
- **图表**: [Recharts](https://recharts.org/)
- **二维码**: [qrcode.react](https://github.com/zpao/qrcode.react)
- **运行时**: Apache + PHP 8+

---

## 📁 项目结构

```
.
├── app/                      # Next.js 前端源码
│   ├── admin/page.tsx        # 管理后台
│   ├── judge/                # 评委打分页
│   ├── display/page.tsx      # 展示大屏
│   ├── lib/                  # 类型定义、状态管理、数据持久化
│   └── page.tsx              # 首页
├── public/
│   ├── .htaccess             # Apache 重写规则（API + SPA fallback）
│   └── api/state/index.php   # PHP API：读写 data.json
├── apache.conf               # Apache 虚拟主机配置示例
├── next.config.ts            # Next.js 配置（output: export）
└── package.json
```

---

## 🚀 快速开始

### 1. 构建前端

需要 Node.js 18+：

```bash
npm install
npm run build
```

构建完成后，静态文件输出到 `out/` 目录。

### 2. 部署到 Apache

确保服务器已安装 Apache 并启用 `mod_rewrite`。

将项目根目录配置为站点根目录，或把 `out/` 下的内容复制到 Apache 的 `htdocs`：

```bash
cp -r out/* /var/www/html/
```

**关键**：确认 `public/.htaccess` 已生效（Apache 需允许 `AllowOverride All`）。

`.htaccess` 已包含：
- `/api/state` → PHP 处理
- 其他路由 → SPA fallback 到 `index.html`

### 3. 目录权限

确保 Apache 对 `data.json` 有读写权限：

```bash
touch /var/www/html/api/state/data.json
chmod 666 /var/www/html/api/state/data.json
```

---

## 📖 使用流程

1. **管理员** 进入 `/admin/`，配置活动名称、添加选手/评委/评分维度
2. 点击「开始评分」，选择第一位选手
3. **评委** 打开 `/judge/?code=评委码`，输入管理后台预先分配的评委码登录打分
4. **大屏** 打开 `/display/` 投屏，实时展示当前选手得分和评委提交进度
5. 管理员切换下一位选手，直至全部评分完毕
6. 点击「结束评分」，大屏自动展示最终排名

---

## ⚙️ 配置参考

### Apache 虚拟主机示例

见 [`apache.conf`](./apache.conf)：

```apache
<VirtualHost *:80>
    DocumentRoot "/var/www/html"
    <Directory "/var/www/html">
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```

### 注意事项

- `out/` 是 Next.js 静态导出目录，构建产物，**不应手动修改**
- `data.json` 是运行时数据文件，已加入 `.gitignore`，请勿提交到版本库
- 所有评分数据以文件形式存储，适合中小型活动（数十人规模）

---

## 🛠️ 本地开发

```bash
# 开发模式（热更新）
npm run dev

# 构建生产包
npm run build

# 代码检查
npm run lint
```

> 本地开发时如果没有 PHP 环境，前端会降级为内存状态（刷新丢失）。建议搭配本地 Apache/PHP 或参考 `public/api/state/index.php` 搭建简易后端。

---

## 📄 License

[MIT](./LICENSE)
