# Driver del kernel (`hp-wmi` & `hp-omen-extra` DKMS)

La directory [`driver/`](https://github.com/omenspace/omen-space/tree/main/driver) compila due moduli del kernel Linux tramite DKMS:

- **`hp-wmi`**: driver WMI piattaforma HP potenziato che espone profili termici del portatile, capacità/commutazione MUX, modalità di carica della batteria (`0x2B`), sensore chassis e parametri GPU TGP/PPAB.
- **`hp-omen-extra`**: driver complementare che espone i controlli RGB standard `/sys/class/leds` `led-class-multicolor` (`hp::kbd_backlight`, `hp::kbd_zoned_backlight-*`, `hp::lightbar-0..3`) e le interfacce hardware quando necessarie.

## Interfacce Sysfs e LED esposte (`hp-wmi` / `hp-omen-extra`)

| Percorso Sysfs | Accesso | Descrizione |
| :--- | :--- | :--- |
| `/sys/devices/platform/hp-wmi/gpu_mux_mode` | RW | Selettore GPU MUX del BIOS (`0=hybrid`, `1=discrete`, `2=advanced`, `3=integrated`). Verificato rispetto alla maschera hardware prima delle scritture. |
| `/sys/devices/platform/hp-wmi/gpu_mux_supported_modes` | RO | Elenco separato da spazi delle modalità dichiarate dal BIOS `HPWMI_GET_SYSTEM_DESIGN_DATA` (es. `hybrid discrete` o `hybrid discrete advanced`). |
| `/sys/devices/platform/hp-wmi/battery_charge_mode` | RW | Controllo di carica WMI `0x2B` (`GBCC`/`SBCC`) di HP legacy (`auto`, `inhibit`, `hold`); i comandi non sicuri di scarica forzata/spedizione vengono rifiutati. |
| `/sys/devices/platform/hp-wmi/gpu_tgp` / `gpu_ppab` | RW | Interruttori GPU Dynamic Boost / Total Graphics Power sui sistemi Victus S / OMEN supportati. |
| `/sys/devices/platform/hp-wmi/chassis_temp` | RO | Sensore di superficie della scheda tramite WMI firmware `0x23` (con guardie di scheda WMBA-abort). |
| `/sys/devices/platform/hp-wmi/hwmon/hwmon*/fan*_target` | RW | Target di velocità delle ventole e telemetria RPM in tempo reale. |

## Note su DKMS e Secure Boot

- `driver/dkms.conf` rileva automaticamente se il kernel in esecuzione è stato compilato con **Clang/LLVM** (`/proc/version`) e passa `LLVM=1` quando necessario (es. CachyOS / kernel LLVM).
- `setup.sh` e `driver/setup.sh` supportano la firma MOK automatica per Secure Boot (riutilizzando le chiavi `shim-signed` della distribuzione quando presenti) e la compressione `.ko.xz` / `.ko.zst` compatibile con il kernel.
