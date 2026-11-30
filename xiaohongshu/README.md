# 小红书小工具版

「今天给哪只精灵打徽章？」的小红书容器版。两级转盘沿用网页的浅黄浅蓝配色及全量家族数据。家族头像随包离线加载。

## 源码放在哪里

把整个 `xiaohongshu` 目录放到原仓库根目录，和网页版的 `index.html`、`roster.js`、`wheel.js` 及 `pics` 同级。打包时会复用根目录的名单、转盘绘制代码及 `pics/avatar`，把头像缩放并合成 WebP 图集。页面按家族取图集里的对应格子，首次打开时只绘制转盘。刺轮砣的旧头像文件名也可以识别。如果根目录的 `pics/logo` 中有同名徽章，它也会随包带入。

## 打包

在仓库根目录的 PowerShell 中运行：

```powershell
py -3.13 -m pip install --only-binary=:all: Pillow
py -3.13 .\xiaohongshu\build.py
```

上传文件在 `xiaohongshu/dist/loco-grass-xiaohongshu.zip`。ZIP 解压后的顶层应直接看到 `index.html`。打包脚本会检查 ZIP 不超过 200 个文件和 10 MiB。源码目录可以提交到 GitHub，`dist` 由打包脚本生成。

## 上传和验收

打开小红书创作服务平台，进入 **Builder Hub → 小工具**。新建或打开已有小工具，上传 `loco-grass-xiaohongshu.zip`。用创服模拟器完成一轮抽选，再用 Android 和 iOS 真机分别扫码验证同一个 ZIP。检查首页、两级转盘、落点、重抽、返回和结果头像。提交前确认按钮没有被小红书容器顶部控件遮挡。

## 推到独立分支

网页继续以 `main` 为基础。首次使用时，在仓库根目录创建开发分支，再把 `xiaohongshu` 文件夹提交上去：

```powershell
git switch main
git pull --ff-only origin main
git switch -c xiaohongshu-minitool
git add -- xiaohongshu
git diff --cached --name-only
git commit -m "Add Xiaohongshu mini tool"
git push -u origin xiaohongshu-minitool
```

之后用 `git switch xiaohongshu-minitool` 回到这个分支。切回网页分支用 `git switch main`。已创建过本地分支时，切换时省略 `-c`。网页 GitHub Pages 选择 `main` 发布时，小工具分支上的改动不会随网页发布。
