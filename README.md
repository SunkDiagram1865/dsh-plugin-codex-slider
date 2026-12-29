# Codex 推理滑条

**简体中文** · [English](README.en.md)

用于 DeepSeek Harness 的输入框模型选择器（界面文案为英文）。界面自动跟随 Harness 的亮色 / 暗色主题。直接双击 `preview.html` 可以在浏览器里试用（右上角按钮可切换亮色 / 暗色预览）。预览页面中的 GPT-6.3 Astra 和其他示例均为模拟数据。

## 界面预览

以下截图来自 `preview.html`（示例模型 GPT-6.3 Astra，模拟数据），覆盖每个档位 × 闪电开关 × 暗色 / 亮色主题。总览大图见 [overview.png](assets/preview/overview.png)。

**暗色主题**

| 推理强度 | 闪电关闭 | 闪电开启 |
| :---: | :---: | :---: |
| **Light** | ![暗色 · 闪电关闭 · Light](assets/preview/dark-off-1-light.png) | ![暗色 · 闪电开启 · Light](assets/preview/dark-on-1-light.png) |
| **Medium** | ![暗色 · 闪电关闭 · Medium](assets/preview/dark-off-2-medium.png) | ![暗色 · 闪电开启 · Medium](assets/preview/dark-on-2-medium.png) |
| **High** | ![暗色 · 闪电关闭 · High](assets/preview/dark-off-3-high.png) | ![暗色 · 闪电开启 · High](assets/preview/dark-on-3-high.png) |
| **Extra High** | ![暗色 · 闪电关闭 · Extra High](assets/preview/dark-off-4-extra-high.png) | ![暗色 · 闪电开启 · Extra High](assets/preview/dark-on-4-extra-high.png) |
| **Max** | ![暗色 · 闪电关闭 · Max](assets/preview/dark-off-5-max.png) | ![暗色 · 闪电开启 · Max](assets/preview/dark-on-5-max.png) |
| **Ultra** | ![暗色 · 闪电关闭 · Ultra](assets/preview/dark-off-6-ultra.png) | ![暗色 · 闪电开启 · Ultra](assets/preview/dark-on-6-ultra.png) |
| **Persistent** | ![暗色 · 闪电关闭 · Persistent](assets/preview/dark-off-7-persistent.png) | ![暗色 · 闪电开启 · Persistent](assets/preview/dark-on-7-persistent.png) |

**亮色主题**

| 推理强度 | 闪电关闭 | 闪电开启 |
| :---: | :---: | :---: |
| **Light** | ![亮色 · 闪电关闭 · Light](assets/preview/light-off-1-light.png) | ![亮色 · 闪电开启 · Light](assets/preview/light-on-1-light.png) |
| **Medium** | ![亮色 · 闪电关闭 · Medium](assets/preview/light-off-2-medium.png) | ![亮色 · 闪电开启 · Medium](assets/preview/light-on-2-medium.png) |
| **High** | ![亮色 · 闪电关闭 · High](assets/preview/light-off-3-high.png) | ![亮色 · 闪电开启 · High](assets/preview/light-on-3-high.png) |
| **Extra High** | ![亮色 · 闪电关闭 · Extra High](assets/preview/light-off-4-extra-high.png) | ![亮色 · 闪电开启 · Extra High](assets/preview/light-on-4-extra-high.png) |
| **Max** | ![亮色 · 闪电关闭 · Max](assets/preview/light-off-5-max.png) | ![亮色 · 闪电开启 · Max](assets/preview/light-on-5-max.png) |
| **Ultra** | ![亮色 · 闪电关闭 · Ultra](assets/preview/light-off-6-ultra.png) | ![亮色 · 闪电开启 · Ultra](assets/preview/light-on-6-ultra.png) |
| **Persistent** | ![亮色 · 闪电关闭 · Persistent](assets/preview/light-off-7-persistent.png) | ![亮色 · 闪电开启 · Persistent](assets/preview/light-on-7-persistent.png) |

## 下载与安装

### 下载

- **方式一（推荐）**：打开仓库主页，点击绿色 **Code** 按钮 → **Download ZIP**，下载后解压。
- **方式二**：到 [Releases](https://github.com/SunkDiagram1865/dsh-plugin-codex-slider/releases/latest) 下载最新版本附件（如 `dsh-plugin-codex-slider-1.2.16.tgz`），解压后得到 `package` 文件夹。

解压后的文件夹里应能直接看到 `package.json`、`cordis.patch.yml`、`client.js`、`index.js`。请把它放在一个固定位置（安装期间不要移动或删除）。

### 安装到 DeepSeek Harness

1. 打开 DeepSeek Harness，进入「插件」→「添加插件」→ 选择「安装已有插件」。
2. 粘贴上一步文件夹的**绝对路径**（例如 `D:\plugins\dsh-plugin-codex-slider-main`，或解压 `tgz` 得到的 `package` 文件夹）。
3. 确认安装并启用。如界面提示重启，按提示重启 Harness。
4. 打开普通会话，点击输入框中的模型名即可看到滑条。拖动后可以用 `/model` 核对模型，并重新打开滑条查看档位。

此版本按 Windows 桌面版 0.3.0-rc.2 的接口编写。可以在插件管理中停用或卸载。插件不改写原有插件文件。插件管理器可能将本地目录作为链接使用，请在安装期间保留源文件夹。

## 操作

| 操作 | 结果 |
| --- | --- |
| 拖动或点击滑条 | 白球跟随指针并保留按住时的抓取位置，标题实时预览最近档位，松手才吸附刻度并向当前会话提交。方向键逐档移动，Home / End 直达两端。 |
| 点击上方模型名 | 按名称、标识或提供方搜索。按 Esc 返回，再按一次关闭。 |
| 点击闪电 | 切换星光动画和底部标签里的 ⚡ 标记。开启时闪电图标为蓝色，关闭时为灰色；鼠标悬停只改变按钮底色，不改变图标颜色；悬停提示为 “1.5x speed / More usage”（两行）。不会申请加速服务或改变请求参数。 |
| 点击 ∞ | 直接启用 Persistent，立即切至最高可调档，不播放合并/充能动画。聚焦 ∞ 后按空格或回车等同点击。 |
| 拖动白球到 ∞ 并继续按住约 1.3 秒 | 只有从滑条/白球开始的拖动才会触发动画：等白球合并、轨道变深紫后松手，启用 Persistent，切至最高可调档。提前松开不会锁定，拖动中按 Esc 可取消。 |
| 轻点已启用的 ∞ | 解除锁定，保留当前档位。直接拖到其他档位也会解除锁定。 |
| 点击右上角的复位图标 | 解除锁定，关闭星光特效并恢复模型默认档位。 |

悬停底部模型标签会显示 “Select effort” 和 `Ctrl+Shift+M` 键帽提示；悬停 ∞ 显示 “Persistent”（已锁定时为 “Unlock highest level”）；复位按钮不弹出提示。

## 档位和使用范围

- 真实模型与档位来自当前会话的 Harness 目录。所选值原样提交。界面文案为英文：DeepSeek 的 `low / medium / high / xhigh / max` 对应 Light / Medium / High / Extra High / Max，`ultra` 对应 Ultra，`minimal` 对应 Minimal，`off` 对应 Off。官方 DeepSeek 通道按内置菜单的规则过滤非默认的 `off`。
- 进入 Ultra 时轨道从右向左由蓝渐变为紫（约 0.3 秒），同时白球周围散开一圈紫色粒子。Ultra 期间标题下方依次是模型名和常驻的“Uses quota faster”提醒（三行布局）。
- 拖动白球到 ∞（只有拖动才触发动画）的“连接”阶段标题仍是 Ultra、提醒仍在；继续按住进入 Persistent 过渡时，标题渐变充能并显示“Keep holding to enable”，下方换成提示行；白球合并完成时标题转为紫色、恢复模型名并淡入深紫星轨。松手提交前，底部模型标签仍显示 Ultra。
- 拖动进入按住阶段时，∞ 图标变淡为浅灰并沿 ∞ 字形从左到右描出深紫描边（与 1 秒充能同步）；合并完成/锁定后整个 ∞ 变为深紫。直接点击 ∞ 是即时切换，不经过该动画。
- Persistent 生效后，“Uses quota faster”替换模型名显示约 2 秒（仍是两行高度），随后自动收起回“GPT-6.3 Astra ›”。若在已锁定时切换模型，提醒会再次短暂出现。
- 深紫星轨的底色、流动高光与星点密度按录屏逐帧取色校准。普通档位与 Ultra 下星点**只从右向左飘移**（右端淡入、左端淡出后循环）；**Persistent 模式下所有星点改为绕轨道中心沿扁椭圆轨道顺时针公转**，各有不同的半径相位与闪烁节奏。开启闪电后动画明显提速：飘移时长乘 0.28（普通状态约 3.6 倍速），公转角速度变为 6 倍（约 2.7 秒一圈）。系统开启减少动态效果后，关闭粒子运动和弹性过渡。
- 模型只提供一档或没有可调档位时，会显示相应提示。未指定默认值的模型初始显示“Default”，选定档位后显示旋钮。
- 主题：通过 Harness 客户端主题服务读取当前 `colorScheme` 并监听 `theme/change`。暗色主题保持原始深色外观；亮色主题下卡片、气泡、模型列表、滑条底轨与文字切换为浅色配色（表面与文字取 `--dsw-alias-bg-layer-*` / `--dsw-alias-label-*` 等主题 token），蓝紫渐变轨道、星点与白球动效保持彩色。
- Persistent 在**本会话通过此滑条切换模型**时沿用新模型的最高可调档，可能增加用量。切到没有可调档的模型时自动解锁。它不会创建后台任务、自动续跑或绕过额度限制。使用其他入口更改强度可能会解锁。
- 闪电与锁定偏好按会话保存在本机浏览器存储中。插件仅通过 Harness 的模型目录服务加载和选择模型，无需额外密钥。
- 插件占用 `conversation.input.model`，优先级为 -2。启用时会替换默认选择器和优先级 -1 的旧版选择器。原菜单里的专属扩展项（例如团队开关和徽章）未移植。停用后可恢复原入口，已选模型及档位由会话保留。
