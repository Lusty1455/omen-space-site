# 内核驱动（`hp-wmi` 与 `hp-omen-extra` DKMS）

[`driver/`](https://github.com/omenspace/omen-space/tree/main/driver) 目录通过 DKMS 构建两个 Linux 内核模块：

- **`hp-wmi`**：增强型 HP 平台 WMI 驱动，提供笔记本温度配置、MUX 能力/切换、电池充电模式（`0x2B`）、机身传感器以及 GPU TGP/PPAB 开关。
- **`hp-omen-extra`**：配套驱动，提供标准的 `/sys/class/leds` `led-class-multicolor` RGB 控制（`hp::kbd_backlight`、`hp::kbd_zoned_backlight-*`、`hp::lightbar-0..3`）以及必要时的硬件接口。

## 暴露的 Sysfs 与 LED 接口（`hp-wmi` / `hp-omen-extra`）

| Sysfs 路径 | 访问权限 | 说明 |
| :--- | :--- | :--- |
| `/sys/devices/platform/hp-wmi/gpu_mux_mode` | RW | BIOS GPU MUX 选择器（`0=hybrid`、`1=discrete`、`2=advanced`、`3=integrated`）。写入前会依据硬件掩码进行校验。 |
| `/sys/devices/platform/hp-wmi/gpu_mux_supported_modes` | RO | 由 BIOS `HPWMI_GET_SYSTEM_DESIGN_DATA` 通告的以空格分隔的模式列表（例如 `hybrid discrete` 或 `hybrid discrete advanced`）。 |
| `/sys/devices/platform/hp-wmi/battery_charge_mode` | RW | 传统 HP WMI `0x2B`（`GBCC`/`SBCC`）充电控制（`auto`、`inhibit`、`hold`）；不安全的强制放电/运输命令会被拒绝。 |
| `/sys/devices/platform/hp-wmi/gpu_tgp` / `gpu_ppab` | RW | 在支持的 Victus S / OMEN 系统上切换 GPU Dynamic Boost / Total Graphics Power。 |
| `/sys/devices/platform/hp-wmi/chassis_temp` | RO | 固件 WMI `0x23` 机身表面传感器（带 WMBA 中止主板保护）。 |
| `/sys/devices/platform/hp-wmi/hwmon/hwmon*/fan*_target` | RW | 风扇目标转速与实时 RPM 遥测。 |

## DKMS 与 Secure Boot 说明

- `driver/dkms.conf` 会自动检测当前运行的内核是否使用 **Clang/LLVM**（`/proc/version`）编译，并在需要时传递 `LLVM=1`（例如 CachyOS / LLVM 内核）。
- `setup.sh` 与 `driver/setup.sh` 支持自动 Secure Boot MOK 签名（在存在发行版 `shim-signed` 密钥时复用），并支持内核兼容的 `.ko.xz` / `.ko.zst` 压缩。
