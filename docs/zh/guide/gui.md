# OMEN Space 图形界面（`omen-gui`）

`omen-gui` 使用 **Rust**、**GTK4** 与 **Libadwaita** 构建，无需 root 权限即可提供响应式桌面控制中心。

## 导航布局（`main.rs`）

- **核心硬件标签页（侧边栏）：**
  1. **Performance**（`performance_control.rs` + `monitoring::build_telemetry_dock()`）：Eco / Balanced / Performance 配置，配以定制的 SVG 图标和紧凑的页头电源同步胶囊按钮（**System PM** / **Battery Eco**，支持 `TLP`/`auto-cpufreq` 检测）、风扇 Auto / Max / Custom / Presets / **+ New Preset** / Delegate to EC、全宽主题自适应 CPU 与 GPU 曲线编辑器，以及固定在视口底部的无边框 **CPU | GPU | Device Status** 遥测停靠栏。
  2. **Power & Battery**（`undervolt.rs`、`undervolt_trial.rs`）：顶部的**电池充电限制器**（滞回停止/启动阈值、关机保持保护、一次性 100% 旁路），其后是 CPU 电压偏移（大幅偏移需 60 秒试用确认）、RAPL `PL1`/`PL2` 与 TCC 上限。
  3. **Graphics Switcher**（`mux.rs`）：受硬件门控的模式卡片（Advanced Optimus 与 Integrated 仅在 BIOS 支持时显示）、已连接显示器路由、被动 D3cold 状态，以及一键复制 PRIME Offload 启动命令。
  4. **System Monitor**（`monitoring/`）：分段式 **Hardware | Network** 页头切换器与实时摘要条（**System Power**、**Power Profile**、**Fan Mode** 以及实时 **Network** 吞吐量）。**Hardware** 显示统一的 CPU 与 GPU 遥测面板，支持可切换的 60 秒 **Power / Temp / Load** Cairo 面积图，以及**内存与存储**、**电池与电源**和固件元数据；**Network** 包含 3 个独立面板（3 分钟网络速度/延迟遥测，仅对已映射目标执行 `WatchNetwork` ping；渐进式展开的网络加速控制与 `omen-cli game-run` 复制；按应用的流量/限制）。
  5. **RGB Studio**（`keyboardrgb/` + `desktop_rgb_gui.rs`）：由守护进程数据驱动的交互式键盘，自动检测操作系统布局（`EN / DE / TR-Q / IT / ES`），以及灯条与桌面分区绘制器和动画预设。
  6. **Profile Manager**（`appprofiles.rs`）：按应用自动切换性能与风扇规则（Wayland 与 X11）。
  7. **Security**（`security.rs`）：只读的系统安全态势检查（Secure Boot、MOK 模块签名、TPM、内核锁定、CPU 缓解措施、BIOS/fwupd、LUKS、防火墙）、Polkit 授权与降压保护状态、root 拥有的更新源状态、摄像头/麦克风隐私控制、按需启用的 USB BadUSB 与新 TCP 监听警报，以及可搜索的变更历史。
- **底部固定项 — 统一设置中心（`settings.rs`）：**
  - 分段胶囊标签页（**General | Updates | Diagnostics**），整合应用偏好设置（`General`）、OTA + `fwupd` 固件更新（`updater/`），以及一键 GitHub 诊断转储（`debug_center.rs`）。

## 界面缩放与本地化

- **界面缩放（`ui_scale.rs`）：** `Ctrl+Shift+Plus` / `Minus` / `0` 可在 `80%` 至 `200%` 之间干净地重新缩放 CSS `px` 长度与 `gtk-xft-dpi`。
- **本地化（`i18n/`）：** 支持运行时切换 **English**、**Türkçe**、**Español**、**简体中文** 与 **Italiano**。
