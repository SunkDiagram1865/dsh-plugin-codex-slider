# Codex 推理滑条

用于 DeepSeek Harness 的输入框模型选择器。直接双击 `preview.html` 可以在浏览器里试用。预览页面中的 GPT-6.3 Astra 和其他示例均为模拟数据。

## 界面预览

以下为真实模型 DeepSeek-V4.1-Flash 的界面截图。

### 未开启闪电

<table>
  <tr>
    <td align="center"><img src="assets/screenshots/off-1-light.png" width="260" alt="未开启闪电：轻度"><br><sub>轻度</sub></td>
    <td align="center"><img src="assets/screenshots/off-2-high.png" width="260" alt="未开启闪电：高"><br><sub>高</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="assets/screenshots/off-3-ultra.png" width="260" alt="未开启闪电：Ultra"><br><sub>Ultra</sub></td>
    <td align="center"><img src="assets/screenshots/off-4-persistent.png" width="260" alt="未开启闪电：Persistent"><br><sub>Persistent</sub></td>
  </tr>
</table>

### 开启闪电

<table>
  <tr>
    <td align="center"><img src="assets/screenshots/on-1-light.png" width="260" alt="开启闪电：轻度"><br><sub>轻度（底部标签带 ⚡）</sub></td>
    <td align="center"><img src="assets/screenshots/on-2-high.png" width="260" alt="开启闪电：高"><br><sub>高（轨道出现星点）</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="assets/screenshots/on-3-ultra.png" width="260" alt="开启闪电：Ultra"><br><sub>Ultra</sub></td>
    <td align="center"><img src="assets/screenshots/on-4-persistent.png" width="260" alt="开启闪电：Persistent"><br><sub>Persistent</sub></td>
  </tr>
</table>

## 下载与安装

### 下载

- **方式一（推荐）**：打开仓库主页，点击绿色 **Code** 按钮 → **Download ZIP**，下载后解压。
- **方式二**：到 [Releases](https://github.com/SunkDiagram1865/dsh-plugin-codex-slider/releases/latest) 下载 `dsh-plugin-codex-slider-1.2.8.tgz`，解压后得到 `package` 文件夹。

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
| 点击闪电 | 切换星光动画和底部标签里的 ⚡ 标记。闪电只在悬停时变蓝，平时保持灰色；悬停提示为「用量更多」。不会申请加速服务或改变请求参数。 |
| 按住 ∞，或拖到 ∞ 继续按住约 1.3 秒 | 等白球合并、轨道变深紫后松手，启用 Persistent，切至最高可调档。聚焦 ∞ 后长按空格或回车也可操作。提前松开不会锁定，拖动中按 Esc 可取消。 |
| 轻点已启用的 ∞ | 解除锁定，保留当前档位。直接拖到其他档位也会解除锁定。 |
| 点击右上角的复位图标 | 解除锁定，关闭星光特效并恢复模型默认档位。 |

悬停底部模型标签会显示「选择推理强度」和 `Ctrl+Shift` 键帽提示；悬停 ∞ 显示「Persistent」（已锁定时为「取消锁定最高档」）；复位按钮不弹出提示。

## 档位和使用范围

- 真实模型与档位来自当前会话的 Harness 目录。所选值原样提交。比如 DeepSeek 的 `low / high / max` 对应「轻度 / 高 / Ultra」。同时存在 `max` 和 `ultra` 时，两档分别显示 Max 和 Ultra。官方 DeepSeek 通道按内置菜单的规则过滤非默认的 `off`。
- 进入 Ultra 时轨道从右向左由蓝渐变为紫（约 0.3 秒），同时白球周围散开一圈紫色粒子。Ultra 期间标题下方依次是模型名和常驻的「使用额度消耗更快」提醒（三行布局）。
- 拖向 ∞ 的“连接”阶段标题仍是 Ultra、提醒仍在；继续按住进入 Persistent 过渡时，标题渐变充能并显示「继续按住即可启用」，下方换成提示行；白球合并完成时标题转为紫色、恢复模型名并淡入深紫星轨。松手提交前，底部模型标签仍显示 Ultra。
- 进入按住阶段时，∞ 图标变淡为浅灰并沿 ∞ 字形从左到右描出深紫描边（与 1 秒充能同步）；合并完成/锁定后整个 ∞ 变为深紫。
- Persistent 生效后，「使用额度消耗更快」替换模型名显示约 2 秒（仍是两行高度），随后自动收起回「GPT-6.3 Astra ›」。若在已锁定时切换模型，提醒会再次短暂出现。
- 深紫星轨的底色、流动高光与星点密度按录屏逐帧取色校准。普通档位与 Ultra 下星点**只从右向左飘移**（右端淡入、左端淡出后循环）；**Persistent 模式下所有星点改为绕轨道中心沿扁椭圆轨道顺时针公转**，各有不同的半径相位与闪烁节奏。开启闪电后动画明显提速：飘移时长乘 0.28（普通状态约 3.6 倍速），公转角速度变为 6 倍（约 2.7 秒一圈）。系统开启减少动态效果后，关闭粒子运动和弹性过渡。
- 模型只提供一档或没有可调档位时，会显示相应提示。未指定默认值的模型初始显示「默认」，选定档位后显示旋钮。
- Persistent 在**本会话通过此滑条切换模型**时沿用新模型的最高可调档，可能增加用量。切到没有可调档的模型时自动解锁。它不会创建后台任务、自动续跑或绕过额度限制。使用其他入口更改强度可能会解锁。
- 闪电与锁定偏好按会话保存在本机浏览器存储中。插件仅通过 Harness 的模型目录服务加载和选择模型，无需额外密钥。
- 插件占用 `conversation.input.model`，优先级为 -2。启用时会替换默认选择器和优先级 -1 的旧版选择器。原菜单里的专属扩展项（例如团队开关和徽章）未移植。停用后可恢复原入口，已选模型及档位由会话保留。
