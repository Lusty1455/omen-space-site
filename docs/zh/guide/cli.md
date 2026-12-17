# OMEN Space 命令行（`omen-cli`）

`omen-cli` 提供快速、非特权的终端 CLI 与交互式仪表盘，通过 D-Bus 由 `omen-space-daemon` 提供支持。

## 常见用法示例

```bash
# 查看实时遥测、性能配置、电池限制与 MUX 状态
omen-cli system info

# 网络遥测、网络加速控制与设置备份/恢复
omen-cli system network
omen-cli system lag-reduction on
omen-cli system game-priority on
omen-cli system apps
omen-cli system app-limit firefox 50000 10000
omen-cli system dual-force on
omen-cli system export-settings ~/omen-backup.json
omen-cli system import-settings ~/omen-backup.json

# 启动一个包裹了游戏优先级与应用配置的非特权游戏
omen-cli game-run %command%

# 安全态势、变更历史、隐私与警报
omen-cli security status [--online] [--json]
omen-cli security history [-n N] [--json]
omen-cli security camera [on|off|status]
omen-cli security alerts [--usb on|off] [--listening on|off]

# 检查上游更新
omen-cli system check-update

# 切换性能配置（power-saver | balanced | performance）、电源同步或 GameMode
omen-cli power set-profile performance
omen-cli power system-sync on
omen-cli power gamemode on

# 设置 BIOS GPU MUX 模式（仅限硬件支持的模式：hybrid | discrete | advanced | integrated）
omen-cli power set-mux hybrid

# 风扇模式或手动转速百分比
omen-cli fan auto
omen-cli fan max
omen-cli fan 75

# 键盘灯效
omen-cli rgb static FF0033

# 切换快捷 HUD 浮层
omen-cli overlay toggle

# 交互式 TUI 仪表盘
omen-cli
```
