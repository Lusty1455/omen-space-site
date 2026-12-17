# P1–P6 硬件宏按键（实验性）

<p align="center">
  <img src="/images/macro-keys.png" width="90%" alt="OMEN Space — P1–P6 硬件宏按键编辑器" />
</p>

OMEN Space 支持硬件级 **P1–P6** 宏按键初始化、实时录制与 5 层编程，适用于嵌入式控制器（EC）暴露 `0x20008` WMI 宏表（`CommandType 0x0F` / `0x17`）的 HP OMEN 笔记本。

> **实验性状态**：未经验证的主板默认会被有意保持原样，因此没有 P1–P6 硬件或固件布局不同的笔记本完全安全。已验证的主板会自动工作；候选主板可通过单个模块参数安全地主动启用。

---

## 支持与优先候选机型

### 1. 已验证（自动启用）

| 系列 | 代表机型 | 已验证主板 ID | 说明 |
| --- | --- | --- | --- |
| **OMEN 17-ck0xxx**（2021，第 11 代 Intel / Cybug） | `17-ck0xxx`、`17t-ck000` | `88F7` | 已验证完整 5 层硬件宏表（`OFDA`）、挂起/恢复还原以及默认 `F13`–`F18` 映射。 |
| **OMEN 17-cm2xxx**（2023，第 13 代 Intel） | `17-cm2xxx` | `8BB0` | 已在 Issue #537（BIOS `F.16`）中验证；物理 P1–P6 按键与相同的 `OFDA` 宏表均已确认。 |

### 2. 优先候选机型（高概率 — 使用主动启用标志测试）

这些机型配备由 Windows 上 OMEN Command Center / OMEN Gaming Hub 管理的物理左列 P1–P6 按键，并共享相同的 WMI（`0x20008`）+ EC + `atkbd` 架构。它们是社区验证的最高优先级：

| 优先级 | 系列 | 代表机型 | 示例主板 ID | 说明 |
| --- | --- | --- | --- | --- |
| **第 1 梯队（最高）** | **OMEN 17-ck0xxx**（其他变体） | `17-ck0010nr`、`17t-ck000` | 其他 `17-ck0` 主板 | 与 `88F7` 相同的机箱与固件代际。 |
| **第 1 梯队（最高）** | **OMEN 17-ck1xxx**（2022，第 12 代 Intel） | `17-ck1021nr`、`17t-ck100` | `8A17`、`8A18` | 相同的 `17-ck` 机箱。单键 RGB（`0461:4E9A`）使用 USB HID 控制灯效，而 P1–P6 宏仍使用 EC/WMI。 |
| **第 1 梯队（最高）** | **OMEN 17-cm2xxx**（其他变体） | `17-cm2010nr`、`17t-cm200` | 其他 `17-cm2` 主板 | 与 `8BB0` 相同的机箱与固件代际（已在 Issue #537 中验证）。 |
| **第 2 梯队（高）** | **OMEN 17-ck2xxx**（2023，第 13 代 Intel） | `17-ck2039TX`、`17t-ck200` | `17-ck2` 主板 | 保留了物理 P1–P6；请验证 BIOS 是否仍接受 `0x20008 / 0x0F / 0x17`。 |
| **第 2 梯队（高）** | **OMEN 17-cb0xxx / 1xxx**（2019–2020） | `17-cb0020nr`、`17-cb1070nr`、`17t-cb100` | `8603` | 使用 OMEN Command Center / Gaming Hub；默认扫描码与 `OFDA` 层顺序尚需确认。 |
| **第 2 梯队（高）** | **OMEN X 2S 15-dg0xxx**（2019，双屏） | `15-dg0010nr`、`15-dg0005TX` | `15-dg0` 主板 | 由 OMEN Command Center / Gaming Hub 管理；需要主动启用验证。 |
| **第 2 梯队（高）** | **OMEN 17-an0xxx / 1xxx**（2017–2018） | `17-an012dx`、`17-an120nr`、`17t-an000` | `17-an` 主板 | 较早的 Command Center 代际；需检查默认扫描码与槽位限制是否匹配。 |
| **第 2 梯队（高）** | **OMEN X 17-ap0xxx**（2017） | `17-ap010nr`、`17-ap020nr`、`17t-ap000` | `17-ap` 主板 | 带左侧 P1–P6 列的早期旗舰机箱；需要主动启用验证。 |

### 3. 不同协议 / 需要社区适配

这些机型要么使用不同的底层协议，要么没有物理 P1–P6 列，因此无法直接开箱即用地复用当前的 `0x20008` WMI 宏表：

- **初代 OMEN 15-5000 / 5100 / 5200（2014–2015）**：使用传统的独立 *HP OMEN Control*，而非现代 `0x20008` WMI 宏表。
- **外接 OMEN USB 键盘**（例如 SteelSeries 版本、OMEN Sequencer / Spacer）：由外接 USB HID 固件处理，而非笔记本 EC/WMI 路径。
- **没有物理 P1–P6 列的机型**：`OMEN 17-db`、现代 `OMEN 15/16` 以及 `Victus` 笔记本。

> **在这些或其它未列出的机型上拥有物理 P1–P6 按键？** 非常欢迎你自行尝试适配（欢迎提交 PR），或通过**提交宏报告**并附上额外日志（`dmesg | grep -i hp_wmi`、`evtest` / `lsusb` 输出或 ACPI 信息）来报告，以便我们共同调查支持可能。

---

## 使用宏按键（受支持设备）

### 1. 五个同时生效的触发层

与需要手动切换的软件配置不同，全部 **5 个层（共 30 个槽位）** 会写入笔记本 EC 并同时保持生效：

| GUI 标签页 | 物理触发 | 默认输出 |
| --- | --- | --- |
| **Direct** | 直接按下 `P1`–`P6` | `F13`–`F18` |
| **Ctrl + P** | 按住 `Ctrl` 并按下 `P1`–`P6` | 固件默认值 |
| **Shift + P** | 按住 `Shift` 并按下 `P1`–`P6` | 固件默认值 |
| **Alt + P** | 按住 `Alt` 并按下 `P1`–`P6` | 固件默认值 |
| **Extra** | 硬件额外层（如果 EC 发出） | 固件默认值 |

> 当自定义宏绑定到 `Ctrl/Shift/Alt + P` 时，EC 会在回放录制按键之前自动释放按住的修饰键。

### 2. 录制快捷键与按键序列

1. 在 OMEN Space 中打开 **Macro Keys**。
2. 选择触发层标签页（`Direct`、`Ctrl + P`、`Shift + P`、`Alt + P` 或 `Extra`），然后在任意 `P1`–`P6` 行上点击 **Record**。
3. 选择模式：
   - **快捷键（组合键）**：捕获修饰键 + 一个按键（例如 `Alt + Super + V` 或 `Super + F3`）。
   - **序列**：按顺序记录每次按键按下与释放。
4. **Wayland 全局快捷键提示**：如果你的合成器（Niri、GNOME、KDE、Hyprland）在录制期间拦截了 `Super + Alt + V` 之类的系统快捷键，请先在录制对话框内切换 **Ctrl / Shift / Alt / Super** 按钮，然后只按主键（`V`）。
5. **特殊与媒体按键**：使用 **Quick special key** 下拉菜单可干净地插入 `Pause`、`PrintScreen`、`Play/Pause`、`Mute`、`Volume Up/Down`、`Prev/Next` 或方向键，不受布局/输入法干扰。
6. 点击 **Save & Apply**，将宏表写入 `/sys/devices/platform/hp-wmi/macro_table` 并持久化到 `/etc/omen-space/macros.json`。

### 3. 持久化、挂起/恢复与备份

- **重启与挂起/恢复**：`omen-space-daemon` 会在启动时自动恢复 `/etc/omen-space/macros.json`，`hp-wmi` 会在挂起/恢复后重放缓存的宏表。
- **备份与恢复**：宏绑定包含在 **Settings → Backup & Restore**（`Export` / `Import`）中。在不支持的机器上，导入的宏部分会被安全跳过。
- **重置**：使用单个按键上的 **Clear** 或 **Reset All** 可恢复固件默认值（`F13`–`F18`）。

---

## 在优先候选机型上测试（3 个步骤）

如果你的笔记本位于上方的**优先候选机型**列表中，并在 **Macro Keys** 中显示 Hardware Detection 屏幕：

1. **临时启用主动探测**（除非添加 modprobe 配置，否则重启后不会保留）：
   ```bash
   sudo modprobe -r hp_omen_extra hp_wmi && sudo modprobe hp_wmi force_macro_keys=1 && sudo modprobe hp_omen_extra
   ```
2. **重新检查并测试**：
   - 在 **Macro Keys** 页面点击 **Re-check**（或在观察 **Live Key Detection** 时按下 `P1`–`P6`）。
   - 如果 `/sys/devices/platform/hp-wmi/macro_table` 出现，编辑器会自动加载。尝试在 `P1` 上录制一个简单快捷键并按下它。
3. **提交硬件报告**，以便将你的主板 ID 加入已验证白名单：
   - 在 **Macro Keys** 页面点击 **Submit Macro Report**（或 **Settings → Debug Center → Macro Keys Hardware Diagnostics**）。
   - 说明 `P1`–`P6` 在 Direct 以及 `Ctrl`/`Shift`/`Alt` 层中是否工作，如果行为有异，请附上相关的 `dmesg | grep -i hp_wmi` 输出。

---

## 参考硬件验证（`88F7`）

在 **OMEN by HP Laptop 17-ck0xxx**（主板 `88F7`、BIOS `F.50`、Arch Linux、Wayland/Niri）上已完成端到端验证：

- **内核驱动（`hp-wmi`）**：启动/重新加载时零 `AE_AML_BUFFER_LIMIT` 错误；在主板门控或 `hp_wmi.force_macro_keys=1` 下暴露 `/sys/devices/platform/hp-wmi/macro_table`（4096 字节）；`systemctl suspend` 恢复后可重放完整宏表。
- **默认映射与 D-Bus**：`evtest` 验证了成对的 `KEY_F13`–`KEY_F18` 事件且无按键卡住；`dbus-monitor` 验证了挂起/恢复前后 `org.hp.omen.Platform.MacroKeyPressed("p1".."p6")` 信号。
- **自定义硬件宏**：验证了全部 5 个同时生效触发层（`Direct`、`Ctrl + P`、`Shift + P`、`Alt + P`、`Extra`）的打包长度前缀 `OFDA` 表编码、Wayland 全局快捷键录制（`Alt + Super + V`、`Super + F3`、`Alt + Super + A`）、`/etc/omen-space/macros.json` 自动恢复，以及 `Settings → Backup & Restore` 导出/导入。

---

## 常见问题

- **我可以控制 P1–P6 的单键 RGB 吗？**
  - 在 4 区 RGB 键盘上（例如 `88F7`、`gm2b=0x02`），P1–P6 在物理上共享左侧背光分区，无法单独寻址。
  - 在 Per-Key RGB 机型上（例如 Primax `0461:4E9A`），硬件中存在独立的 LED 槽位，并与该 WMI 宏功能分开跟踪。
- **如何重放应用内教程？**
  - 随时点击 **Macro Keys** 页面右上角的 **Guide** 按钮。
