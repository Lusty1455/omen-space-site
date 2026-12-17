# OMEN Space 架构总览

本文档概述 **OMEN Space** 如何与 HP/Intel/AMD/NVIDIA 硬件交互、其进程间通信边界，以及工作区目录布局。

## 1. 高层架构

OMEN Space 通过 Linux 系统的 **D-Bus** 采用**权限分离的客户端-服务端架构**：

```mermaid
flowchart TD
    subgraph Kernel["Hardware & Kernel"]
        K["Linux Kernel (hwmon / powercap / DRM)"]
        ACPI["hp-wmi & hp-omen-extra (DKMS)"]
        MSR["MSR / RAPL / Ryzen SMU / NVML"]
        HID["USB HID / LampArray Controllers"]
    end

    subgraph Root["Privileged Service (root)"]
        Daemon["omen-space-daemon (systemd / OpenRC)"]
    end

    subgraph User["Unprivileged User Session"]
        GUI["omen-gui (GTK4 + Libadwaita)"]
        CLI["omen-cli"]
        Tray["omen-tray (SNI / Hotkey Owner)"]
        Overlay["omen-overlay (Quick HUD)"]
    end

    Daemon <-->|"sysfs / ioctl"| K
    Daemon <-->|"WMI / hwmon / 0x2B / MUX"| ACPI
    Daemon <-->|"PL1/PL2 / UV / GPU Power"| MSR
    Daemon <-->|"hidraw / HID"| HID

    GUI <-->|"D-Bus (org.hp.omen.*)"| Daemon
    CLI <-->|"D-Bus (org.hp.omen.*)"| Daemon
    Tray <-->|"D-Bus (org.hp.omen.*)"| Daemon
    Overlay <-->|"D-Bus (org.hp.omen.*)"| Daemon
```

### 为什么采用权限分离？

直接操作硬件（风扇目标转速、WMI/EC 写入、MSR/RAPL 限制、固件电池充电模式、HID 灯效数据包）需要 `root` 权限。将硬件写入隔离在 `omen-space-daemon` 内部，并通过经过校验的 D-Bus API 对外提供服务，可确保所有桌面客户端始终以非特权身份运行。

---

## 2. 工作区 Crates 与目录

| Crate / 路径 | 职责 |
| :--- | :--- |
| **`src/omen-space-daemon/`** | Root 权限硬件守护进程（`tokio` + `zbus`），负责管理温度配置、独立的 CPU/GPU 风扇曲线、WMI `0x2B` / 原生电池充电限制、Intel RAPL/MSR 与 Ryzen SMU、GPU MUX/PRIME 拓扑（`D3cold` 安全的被动 sysfs 遥测）、USB HID RGB、网络加速（`org.hp.omen.Network`）、设置备份（`org.hp.omen.Settings`）以及 evdev 热键。 |
| **`src/omen-gui/`** | GTK4 + Libadwaita 桌面应用（6 个核心硬件标签页，包含分段式 **Hardware \| Network** 系统监视器，以及整合 **General \| Updates \| Diagnostics** 的统一设置中心；混合 dGPU 下安全的 `GSK_RENDERER=gl` 渲染器；界面缩放；EN/TR/ES/ZH/IT 本地化）。 |
| **`src/omen-overlay/`** | 轻量级 Wayland/X11 快捷 HUD（默认 `Shift+F2`，可配置），在混合 dGPU 上默认使用 `GSK_RENDERER=gl`，可即时切换配置/风扇并显示实时遥测。 |
| **`src/omen-tray/`** | StatusNotifierItem 托盘小程序，负责后台热键信号处理（`MacroKeyPressed`）以及受硬件门控的 GPU MUX 快速切换。 |
| **`src/omen-cli/`** | 可脚本化的 CLI 与交互式 TUI（`omen-cli system info`、`omen-cli system network`、`omen-cli power set-mux`、`omen-cli game-run`、`omen-cli overlay toggle`）。 |
| **`src/omen-types/`** | 共享遥测类型、热键规范解析，以及非阻塞 Unix socket/显示环境工具。 |
| **`driver/`** | 自定义 DKMS C 内核模块（`hp-wmi` 与 `hp-omen-extra`），支持 Clang/LLVM 检测与 Secure Boot MOK 签名。 |
| **`data/`** | `systemd` 与 `OpenRC` 服务单元、D-Bus 策略（`org.hp.omen.conf`）、sysusers 配置、udev 规则（`99-omen-space.rules`）以及 `.desktop` 启动器。 |
