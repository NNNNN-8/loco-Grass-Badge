# 今天给哪只精灵打徽章？

竖屏 H5。先抽 18 个系别之一，再从抽中的系别抽一个家族。两次抽选都可以重抽，每次独立随机。家族名单来自 20 张徽章试炼截图，共 301 条系别记录、205 个不同家族。地系截图末格显示问号，沿用核对清单中的地银链。

## 在 VS Code 里运行

1. 把 ZIP 里的文件直接解压到 `D:\CUHKMSEE\other\loco-grass`，让 `index.html` 和原来的 `pics` 目录同级。
2. 双击 `index.html` 即可运行，也可以在 VS Code 中右键 `index.html`，选择 **Open with Live Server**，用浏览器的设备模式测试竖屏。
3. 头像文件由页面按 `pics/avatar/<名称>家族.png` 读取。缺图时显示星形占位。`刺轮砣家族.png` 会优先读取，旧名 `刺轮蛇家族.png` 也可识别。如有独立的家族徽章，把同名 PNG 放进 `pics/logo`，结算页会显示它。

```text
loco-grass/
  index.html
  styles.css
  roster.js
  wheel.js
  app.js
  .nojekyll
  .gitignore
  README.md
  pics/
    avatar/         205 个家族的 PNG
    logo/           家族徽章 PNG（有素材后再加入）
    archives/       原始立绘 ZIP
```

## 第一次传到 GitHub

下面假设 `loco-grass` 还未连接过 GitHub 仓库。你可以先上传到 **Private** 仓库作为备份。本项目的账户、仓库名和可见范围由你选择。

1. 打开 [GitHub 新建仓库](https://github.com/new)，仓库名可用 `loco-grass`。创建时把 **Add a README file**、`.gitignore` 和 License 留空，因为项目里已经有 README。
2. 在 VS Code 中打开 `loco-grass`，新建 PowerShell 终端，运行下列命令。请把 `你的用户名` 和仓库名换成刚创建的真实地址。

```powershell
Set-Location 'D:\CUHKMSEE\other\loco-grass'
git status
```

如果提示 `not a git repository`，执行 `git init -b main`。如果已有仓库，先用 `git remote -v` 检查它是否已关联目标仓库。随后将网页和头像加入同一个提交。

```powershell
git add -- .nojekyll .gitignore README.md index.html styles.css roster.js wheel.js app.js pics/avatar
git status --short
git commit -m "Add H5 badge wheel and avatars"
git remote add origin https://github.com/你的用户名/loco-grass.git
git push -u origin main
```

- 如果 `origin` 已是你刚创建的仓库，只需运行提交和推送命令，可略过 `git remote add origin`。
- `git push` 若要求登录，按 Git 的登录窗口完成验证。如果提交提示 `Please tell me who you are`，先在这个项目里设置 `git config user.name "你的名字"` 与 `git config user.email "你的 GitHub 提交邮箱"`，再重试提交。
- 后续改完代码或头像，`git add -- <改过的文件或目录>`、`git commit -m "说明改了什么"`、`git push` 即可。以后如需加入徽章，可运行 `git add -- pics/logo`。

[GitHub 官方推送教程](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)

## 原始立绘也要备份到 GitHub

网页用的是 `pics/avatar`。原始 `pics/archives` 中的进化链 ZIP 可以作为同一 GitHub 仓库的 Release 附件保存，避免普通克隆同时下载整套原始素材。项目的 `.gitignore` 默认略过该目录。按现有官网清单，原始 ZIP 合计约 672 MB。GitHub 的 Releases 单个附件需小于 2 GiB。

1. 在项目根目录打一个备份包，原目录会保留。

```powershell
Compress-Archive -LiteralPath '.\pics\archives' -DestinationPath '.\rocom-original-art.zip' -CompressionLevel NoCompression
```

2. 第一次推送完成后，到仓库的 **Releases**，选 **Draft a new release**。创建一个新标签，例如 `assets-v1`，把 `rocom-original-art.zip` 拖入附件区域，再按需要发布。希望只在自己账户里备份时，请先确认仓库可见范围。

[GitHub Releases 操作说明](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository) · [附件限制](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)

## 需要网页链接时再开 GitHub Pages

推送后去仓库 **Settings → Pages**，选择 **Deploy from a branch**，分支选 `main`，目录选 `/(root)`，然后 **Save**。项目使用相对路径，可以在 `https://你的用户名.github.io/loco-grass/` 下运行。GitHub Free 支持从公开仓库部署 Pages。只做私有备份时，这一步可以跳过。若准备公开发布，先核对素材允许的公开使用范围。

[GitHub Pages 官方设置说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
