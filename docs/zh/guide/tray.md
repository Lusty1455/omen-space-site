# OMENSpace 系统托盘（`omen-tray`）

`omen-tray` crate 为 OMENSpace 提供轻量、不打扰的系统托盘（AppIndicator/KDE System Notification Item）图标。它设计为在后台持续运行，不会占用大量内存或 CPU 周期。

## 职责与功能

1. **后台常驻：**
   - 独立于主图形界面应用运行。
   - 使用 `ksni` crate，在现代桌面环境（如通过 AppIndicator 扩展的 GNOME、KDE Plasma、XFCE 与 Sway）的系统托盘中无缝注册。
2. **快捷操作上下文菜单：**
   - **启动图形界面：** 快速启动完整的 `omen-gui` 应用。
   - **性能模式：** 右键快速在 `Performance`、`Balanced` 与 `Eco` 模式之间切换。
   - **风扇模式：** 快速切换 `Auto` 与 `Max` 风扇模式。
   - **退出：** 优雅地终止托盘小程序。
3. **D-Bus 集成：**
   - 与 `omen-gui` 和 `omen-cli` 一样，托盘小程序完全以非特权身份运行。
   - 它通过 D-Bus 向 root 权限的 `omen-space-daemon` 异步发送 `zbus` 消息（`org.hp.omen.*` 接口）。

## 技术架构

### 核心库
- **`ksni`**：实现 StatusNotifierItem（SNI）协议的 Rust 库。这是 Linux 系统托盘的现代标准，用于替代旧式 X11 嵌入式图标。
- **`zbus`**：用于与 DBus 守护进程通信。
- **`tokio`**：异步运行时。尽管托盘只是一个简单应用，它仍使用 `tokio` 异步发送 DBus 消息，以免阻塞 GUI/托盘的事件循环。

### 代码结构（`src/main.rs`）

1. **`struct Tray`**：
   实现 `ksni::Tray` trait 的核心结构，定义图标（`omen-space`）与标题。
2. **`fn menu(&self)`**：
   该 trait 方法构建实际的下拉菜单层级：
   - 使用 `StandardItem` 表示可点击按钮，使用 `SubMenu` 表示嵌套分类（例如 "Güç Profili"）。
   - 点击菜单项时会触发其 `activate` 闭包。对于 DBus 调用，它会启动一个分离的 `tokio::spawn` 任务，使托盘菜单立即关闭，同时命令在后台执行。
3. **`get_conn()`**：
   尝试连接 DBus 的辅助函数。默认连接 System 总线，但必要时会回退到 Session 总线以便测试。
4. **`set_power_profile()` 与 `set_fan_mode()`**：
   辅助方法，分别针对 `/org/hp/omen/Power` 与 `/org/hp/omen/Fan` 端点执行 `conn.call_method()`。
5. **主事件循环（`main()`）**：
   初始化日志记录器，创建并启动 `ksni::TrayService`，然后进入无限 `tokio::time::sleep` 循环，使进程在 SNI 服务器于后台线程运行时保持存活。

## 快捷 HUD 浮层热键（默认 Shift+F2）

托盘负责快捷 HUD（`omen-overlay`）的生命周期管理。从按键到窗口出现的路径如下：

1. `omen-space-daemon`（root）通过 evdev 读取键盘。它从当前用户的 `~/.config/omenspace/settings.json` 加载浮层热键绑定（`overlay_hotkey_code` + `overlay_hotkey_mods`，显示标签为 `overlay_hotkey`），并大约每秒重新读取该文件，因此无需重启守护进程即可应用更改。默认值为 `Shift+F2`（`KEY_F2`，代码 60）。绑定必须与修饰键完全匹配——`Ctrl+Shift+F2` 不会触发 `Shift+F2` 绑定。
2. 守护进程广播 D-Bus 信号 `org.hp.omen.Platform.MacroKeyPressed("overlay")`。`omen-cli overlay toggle` 会发出完全相同的信号，因此它是键盘之后测试整条链路的一个便捷方式。
3. `omen-tray` 订阅该信号（并在连接中断时重新订阅），然后调用 `spawn_overlay()`。
4. `spawn_overlay()` 是一个**切换**操作：它会查找当前用户正在运行的 `omen-overlay` 进程（`overlay_proc::find_live_pids` 读取 `/proc` 并忽略僵尸进程）。如果存在，则发送 `SIGTERM`；否则启动一个新进程并由后台线程回收。

### 修改热键

打开主图形界面 → **Settings → Global Hotkey → Set New Hotkey**，然后按下所需的组合键。`Esc` 取消录制，重置按钮可恢复 `Shift+F2`。录制器保存的是*物理* evdev 按键代码，因此绑定在非 QWERTY 布局上也能继续工作。

也可以手动编辑 `~/.config/omenspace/settings.json` 中的相同值：

```json
"overlay_hotkey": "Ctrl+Shift+F5",
"overlay_hotkey_label": "F5",
"overlay_hotkey_code": 63,
"overlay_hotkey_mods": 5
```

`overlay_hotkey_mods` 是位掩码（`1` Ctrl、`2` Alt、`4` Shift、`8` Super）。如果缺少代码/修饰键字段，守护进程会回退到解析 `overlay_hotkey` 字符串（例如 `"Shift+F2"`）。

调试说明：

- 以上所有内容仅在 `info` 级别记录日志。托盘和守护进程的热键监控默认都会启用该级别，因此 `journalctl --user -u 'app-omenspace\x2dtray@autostart.service'` 会显示 `Overlay hotkey detected, toggling overlay...`，而 `journalctl -u omen-space-daemon` 会显示 `HotkeyMonitor: overlay hotkey is now ...` 以及 `HotkeyMonitor: Detected Hotkey / Macro Key: overlay`。
- HUD 按需启动。没有任何东西会让它在后台持续运行，它也没有 `--daemon` 模式。
- 热键（以及 `omen-cli overlay toggle`）必须依赖托盘正在运行才能生效；即使没有托盘在监听，CLI 也会报告 `OK`。
- 如果 BIOS 启用了 *Action Keys Mode*，F 行会发送亮度/媒体按键，此时需要按住 `Fn`（`Fn+Shift+F2`）才能产生真正的 `F2`。
