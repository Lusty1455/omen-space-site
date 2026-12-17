# OMEN Space 后端守护进程（`omen-space-daemon`）

`omen-space-daemon` 是使用 Rust（`tokio` + `zbus`）编写的特权系统服务，负责在 `org.hp.omen.*` D-Bus 接口背后执行所有硬件操作。

## 关键模块（`src/omen-space-daemon/src/`）

| 文件 | 职责 |
| :--- | :--- |
| `main.rs` | 初始化日志、硬件数据库（`boards.json`）、电池滞回循环、热键监控以及 D-Bus 服务。 |
| `platform.rs` | 顶层 `org.hp.omen.Platform` 服务（`BatteryCare`、`BatteryLimitConfig`、`BypassBatteryLimit`、能力检查、热键事件）。 |
| `battery_limit.rs` | 纯滞回状态机，支持 WMI `battery_charge_mode`（`inhibit`/`hold`/`auto`）与原生 `charge_control_end_threshold`。 |
| `mux.rs` | `org.hp.omen.Mux` 服务：解析 BIOS `gpu_mux_supported_modes` / `boards.json` 能力，校验切换是否有效，计算 `reboot_pending`，并读取被动 DRM/PCI D3cold 拓扑。 |
| `fan/`（`mod.rs`、`curves.rs`、`hwmon.rs`、`protection.rs`） | `org.hp.omen.Fan` 服务：BIOS 温度配置、独立的 CPU 与 GPU 自定义风扇曲线、EC 委托、风扇除尘，以及 3 秒防抖的热保护 / EC 最大锁存恢复。 |
| `power.rs` / `undervolt.rs` / `ryzen.rs` | Intel RAPL（`PL1`/`PL2`）、`TCC Offset`、MSR 电压偏移（遵循 `UV_LOCK`）、GPU TGP/PPAB，以及 AMD Ryzen SMU 调校。 |
| `game_automation.rs` / `power_automation.rs` / `gamemode.rs` | 共享的按应用配置切换（`/etc/omen-space/app_profiles.json`）、AC/DC 电源与外部电源管理（`TLP` / `auto-cpufreq`）自动化，以及 Feral GameMode 状态/D-Bus 集成。 |
| `netshape.rs` / `netprio.rs` / `netapps.rs` / `netdual.rs` / `netgames.rs` | `org.hp.omen.Network` 网络加速后端：CAKE + IFB（`omen-ifb0`）抗缓冲膨胀整形、`inet omen_space` nftables DSCP CS4 游戏优先级与 Steam/GameMode/已启动游戏识别、按应用的 `app.slice` 带宽遥测与速率限制，以及双路强制策略路由。 |
| `settings_backup.rs` / `tuning_limits.rs` | `org.hp.omen.Settings` 单文件 JSON 备份/恢复（`ExportSettings`/`ImportSettings`），以及基于 `boards.json` + sysfs 的动态硬件感知 CPU/RAPL/TCC/降压限制解析。 |
| `rgb/`（`mod.rs`、`hardware.rs`、`lamparray.rs`、`hid_per_key.rs`、`primax_map.rs`、`effects.rs`、`key_layout.rs`）与 `desktop_rgb.rs` | 4 区、1 区、灯条、桌面 RGB 与 HID 单键背光后端（Darfon、HP LampArray、SteelSeries、Primax `0xFF13` McuSDK2），带软件动画与 evdev 响应引擎。 |
| `hotkey_monitor.rs` / `evdev_monitor.rs` | 跨设备 evdev 监听器，用于 OMEN 键、快捷 HUD 热键（`~/.config/omenspace/settings.json`）以及响应式/涟漪 RGB 打字事件。 |
| `sysmon/`（`mod.rs`、`interface.rs`、`gpu.rs`、`sensors.rs`、`stats.rs`、`network.rs`） | 非唤醒、`D3cold` 安全的遥测采集器（CPU、NVML + 被动 PCI sysfs GPU 规格、NVMe/SATA 硬盘、电池健康、机身传感器、按需网络吞吐量以及 ICMP 延迟/抖动）。 |
| `security.rs` / `authz.rs` / `history.rs` | `org.hp.omen.Security` 服务：系统安全态势审计（Secure Boot、MOK 模块签名、TPM、内核锁定、CPU 缓解措施、BIOS/fwupd、LUKS、防火墙）、Polkit `everyday`/`sensitive` 调用方授权，以及 500 条变更历史（`/var/lib/omen-space-daemon/history.json`）。 |
| `privacy.rs` / `alerts.rs` | USB 摄像头授权锁（`/etc/omen-space/privacy.json`）、打开 `/dev/video*` 的进程检查，以及按需启用的 USB BadUSB / 新 TCP 监听警报（`/etc/omen-space/alerts.json`）。 |
| `auto_updater.rs` | OTA 版本检查（`stable`/`canary`）、`fwupd` 固件查询，以及由 root 拥有的 `/var/cache/omen-space/repo` 更新编排与 `OMEN_EXPECTED_COMMIT` 校验。 |

## 安全边界

- **D-Bus 策略与 Polkit（`data/org.hp.omen.conf`、`data/org.hp.omen.policy`）：** 将总线所有权限制为 `root`，方法调用范围限定为 `root`、`omen-hw`、`wheel` 与 `adm`，并强制执行 Polkit 授权（活动本地会话使用 `org.hp.omen.everyday`；电压/TCC、功耗限制、热保护、GPU MUX、键盘修复、设置导入、摄像头重新启用与更新则要求 `org.hp.omen.sensitive` 管理员认证）。
- **Root 拥有的更新：** 应用内更新仅当脚本、检出目录、`.git/config`、`.git/hooks` 以及每一级父目录均归 root 所有且不可被其他用户写入时，才执行本地检出中的 `setup.sh`；否则从 `/var/cache/omen-space/repo` 构建（禁用 hooks）。
- **输入校验：** 在执行任何 sysfs、MSR 或 WMI 写入之前，Rust 侧会强制执行数值范围与白名单校验。
