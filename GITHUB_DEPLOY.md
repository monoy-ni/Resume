# GitHub 部署说明

这份文档适用于当前项目：`Vite + React + TypeScript`，内容数据来自 `src/content/**/*.md`。

目标分成两部分：

1. 把代码上传到 GitHub 仓库
2. 把网站发布到 GitHub Pages

## 先看结论

当前项目可以部署到 GitHub Pages，但有两个必须注意的点：

1. 如果仓库名不是 `用户名.github.io`，需要配置 Vite 的 `base`
2. 当前项目使用的是路径式路由，比如 `/works`、`/notes/xxx`

第二点很重要。GitHub Pages 是静态托管，直接刷新 `/works` 这类路径时，默认会返回 `404`。也就是说：

- 首页进入再点击跳转，通常能工作
- 直接打开某个二级页面，或者刷新二级页面，可能会出错

所以如果你只是想先把项目放上 GitHub，下面的步骤够用。
如果你还要让 GitHub Pages 上的二级页面稳定可访问，建议后面再做一次路由适配。

## 一、上传到 GitHub 仓库

如果你还没有初始化 Git 仓库，在项目根目录执行：

```bash
git init
git add .
git commit -m "init project"
```

然后去 GitHub 新建一个仓库，比如：

```text
monoy-ni-portfolio
```

创建完成后，把远程仓库地址绑定到本地：

```bash
git remote add origin https://github.com/你的用户名/你的仓库名.git
git branch -M main
git push -u origin main
```

如果你之前已经初始化过 Git，只需要执行：

```bash
git add .
git commit -m "update project"
git push
```

## 二、部署到 GitHub Pages

GitHub Pages 常见有两种形式：

### 方案 A：仓库名就是 `用户名.github.io`

例如：

```text
monoy-ni.github.io
```

这种情况下，网站会直接部署在根路径：

```text
https://你的用户名.github.io/
```

这时 Vite 一般可以继续使用默认配置，不一定要改 `base`。

### 方案 B：普通仓库名

例如：

```text
monoy-ni-portfolio
```

这时网站地址通常会变成：

```text
https://你的用户名.github.io/monoy-ni-portfolio/
```

这种情况下，需要修改 `vite.config.ts`，加上 `base`：

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/你的仓库名/",
  plugins: [react()],
});
```

例如你的仓库名如果是 `monoy-ni-portfolio`，就写：

```ts
base: "/monoy-ni-portfolio/",
```

## 三、推荐的发布方式

最省事的方式是用 GitHub Actions 自动发布。

### 1. 新建工作流文件

在项目根目录创建：

```text
.github/workflows/deploy.yml
```

内容如下：

```yml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - name: Install deps
        run: npm ci

      - name: Build
        run: npm run build

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

### 2. 打开 GitHub Pages

进入仓库页面：

```text
Settings -> Pages
```

然后把 Source 设置成：

```text
GitHub Actions
```

### 3. 推送代码

```bash
git add .
git commit -m "add github pages deploy workflow"
git push
```

推送之后，GitHub 会自动执行构建和发布。

## 四、当前项目的特殊注意事项

这个项目不是用现成路由库，而是自己通过 `window.history.pushState()` 实现页面切换。

在本地开发环境中，这种写法可以正常工作。
但在 GitHub Pages 上，下面这些路径会有风险：

```text
/works
/works/portfolio-system
/notes
/notes/complete-article-example
```

风险表现：

- 用户刷新页面时可能进入 404
- 用户直接复制某个详情页链接打开时可能进入 404

## 五、这个问题怎么处理

你有两个常见方案。

### 方案 1：改成 Hash 路由

把地址改成下面这种形式：

```text
/#/works
/#/notes/xxx
```

优点：

- GitHub Pages 最稳定
- 不需要服务器额外配置

缺点：

- 地址里会多一个 `#`

如果你只是想快速稳定上线，这是最推荐的方案。

### 方案 2：保留当前路径，做 GitHub Pages 的 SPA 兼容

也就是继续保留：

```text
/works
/notes/xxx
```

然后额外加 `404.html` 重定向方案，让 GitHub Pages 在访问二级路径失败时，回到主入口页面。

优点：

- 地址更干净

缺点：

- 配置更绕一点
- 维护成本比 Hash 路由高

如果你后面想要，我可以继续帮你把这个方案直接配好。

## 六、推荐执行顺序

如果你想最快上线，建议按这个顺序做：

1. 先把项目推到 GitHub 仓库
2. 确认仓库名
3. 如果不是 `用户名.github.io`，先改 `vite.config.ts` 的 `base`
4. 添加 GitHub Actions 发布文件
5. 开启 GitHub Pages
6. 推送代码
7. 检查首页是否正常打开
8. 再决定要不要处理二级路由刷新问题

## 七、上线前自检

部署前建议确认下面几项：

- `npm run build` 可以成功
- 如果是普通仓库，`vite.config.ts` 已设置正确的 `base`
- 站内资源引用没有写死成错误路径
- 作品页和文章页的跳转在部署后可正常进入
- 需要分享的链接是否允许直接访问

## 八、如果你只想要最简单版本

你可以只记住这几件事：

1. 先把代码推到 GitHub
2. 用 GitHub Actions 部署 `dist`
3. 普通仓库要配 `base`
4. 当前项目二级页面刷新会有 404 风险

## 九、下一步我可以直接帮你做什么

如果你愿意，我可以继续直接帮你做下面任意一种：

1. 直接帮你生成 `.github/workflows/deploy.yml`
2. 顺手把 `vite.config.ts` 改成适合你的仓库名
3. 把当前项目改成适合 GitHub Pages 的 Hash 路由版本
4. 保留当前路径，帮你补 GitHub Pages 的 SPA 兼容方案
