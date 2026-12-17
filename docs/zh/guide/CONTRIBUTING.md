# 参与贡献 OMEN Space

感谢你为 **OMEN Space** 做出贡献！无论是主板验证报告、内核驱动修复还是界面优化，都欢迎提交拉取请求。

## 开发环境

1. **前置要求：**
   - Rust 稳定工具链（通过 `rustup` 安装 `clippy` 与 `rustfmt`）
   - `libgtk-4-dev`、`libadwaita-1-dev`、`libdbus-1-dev`、`libudev-dev`、`libhidapi-dev`、`pkg-config`
   - Linux 内核头文件（如需修改 `driver/`）

2. **本地构建、测试与检查：**
   ```bash
   cargo fmt --all -- --check
   cargo check --workspace --locked
   cargo test --workspace
   cargo clippy --workspace --all-targets -- -D warnings
   ```
   （若修改内核驱动，还需使用 `make -C driver` 构建模块，并在 `make -C driver clean` 后检查 `git status`。）

## 架构规则

1. **权限分离（[SECURITY.md](https://github.com/omenspace/omen-space/blob/main/SECURITY.md)）：**
   - `omen-gui`、`omen-cli`、`omen-tray` 与 `omen-overlay` **绝不应**需要 `sudo`。
   - 所有硬件 I/O（`/sys/`、`/dev/hidraw*`、MSR、EC）都严格归属于 `omen-space-daemon` 或 `driver/`，并且必须校验/限制输入范围。
2. **D-Bus 与硬件门控：**
   - 添加 D-Bus 接口时请检查 `data/org.hp.omen.conf`。
   - 对可选的 BIOS/硬件功能（`gpu_mux_supported_modes`、`battery_charge_mode`、Per-Key PID）进行优雅门控，确保不支持的笔记本永远不会显示失效控件。
3. **切勿阻塞 GTK 主线程：**
   - 通过 `glib::spawn_future_local` + `tokio` 运行时句柄分派 D-Bus/进程工作，而不是阻塞 GTK 线程。
4. **本地化：**
   - 更新 `src/omen-gui/src/i18n/{en,tr,es,it,zh}.rs` 中的 **EN**、**TR**、**ES**、**IT** 与 **ZH** 字符串，并在 Adwaita 标记行/组中将字面量 `&` 转义为 `&amp;`。

## 提交拉取请求

向 `main` 提交 PR 前，请遵循 `.github/PULL_REQUEST_TEMPLATE.md` 并查阅 [CODE_REVIEW_GUIDE.md](https://github.com/omenspace/omen-space/blob/main/docs/CODE_REVIEW_GUIDE.md)。
