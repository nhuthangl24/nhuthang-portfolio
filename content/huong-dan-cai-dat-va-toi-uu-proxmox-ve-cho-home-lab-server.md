Sau khi hoàn tất lắp ráp phần cứng cho thùng **[Home Lab Server X99 (Intel Xeon E5-2680 v4 · 32GB ECC · XSTAR 512GB NVMe)](/blog/huong-dan-build-home-lab-server-x99-xeon-e5-2680-v4)**, bước tiếp theo quyết định hiệu năng và độ ổn định của toàn bộ dàn lab 24/7 chính là lựa chọn và chuẩn hóa nền tảng ảo hóa (**Bare-metal Hypervisor**).

So với VMware ESXi (vốn ngày càng siết bản quyền miễn phí và kén driver mạng Realtek trên các bo mạch mATX/X99), **Proxmox Virtual Environment (Proxmox VE 8.x)** dựa trên nhân Debian 12 (Bookworm) là lựa chọn hoàn hảo cho Home Lab: mã nguồn mở 100%, nhận diện mượt mà phần cứng X99/NVMe, tích hợp sẵn cả **KVM** (máy ảo toàn phần) lẫn **LXC** (Linux Container siêu nhẹ), hỗ trợ **VLAN-Aware Bridge**, **Snapshot** và **Backup nén ZSTD** ngay trên giao diện Web.

Bài viết này tổng hợp quy trình từ lúc **tạo USB cài đặt, phân vùng tối ưu cho SSD NVMe, mở khóa Repository miễn phí, bật Nested Virtualization chạy PNETLab/EVE-NG** cho tới **thiết kế mạng ảo cô lập an toàn cho Lab SOC/Network**.

![Lộ trình 6 bước cài đặt, mở khóa Repo và tối ưu Proxmox VE cho Home Lab](https://cdn.jsdelivr.net/gh/nhuthangl24/portfolio-media@a1a11f963541b86b0244ccf5ba6221e34cff670e/blog/proxmox-ve/Proxmox_VE_Setup_Pipeline.png)

---

## 1. Chuẩn bị trước khi cài đặt (Pre-flight Checklist)

### 1.1. Tải ISO & Tạo USB Boot đúng chuẩn (Tránh lỗi không mount được CD-ROM)
1. Tải bản ISO chính thức **Proxmox VE 8.x ISO Installer** tại trang chủ `proxmox.com/en/downloads`.
2. Tạo USB cài đặt (dung lượng $\ge 8\text{GB}$) bằng một trong hai công cụ:
   - **Khuyên dùng — Ventoy:** Chỉ cần chép thẳng file `.iso` của Proxmox (cùng các ISO Ubuntu, Windows Server, pfSense...) vào USB Ventoy. Khi boot chọn chế độ `Boot in normal mode` hoặc `GRUB2 mode`.
   - **BalenaEtcher hoặc Rufus:**

> [!WARNING]
> Nếu tạo USB trên Windows bằng **Rufus**, khi hộp thoại hỏi chế độ ghi hiện lên, **bắt buộc chọn `Write in DD Image mode`** (không chọn `ISO Image mode`). Nếu ghi ở chế độ ISO thường, bộ cài Proxmox sẽ dừng giữa chừng với lỗi *`No CD-ROMero / Installation media not found`*.

### 1.2. Rà lại 4 thông số BIOS & Quy hoạch IP tĩnh
Trước khi cắm USB boot, hãy chắc chắn trong BIOS bo mạch chủ (như `Huananzhi X99-QD4`) đã bật:
- `Intel Virtualization Technology (VT-x)` = **Enabled**
- `Intel VT for Directed I/O (VT-d)` = **Enabled**
- `Above 4G Decoding` = **Enabled**
- `Boot Mode` = **UEFI**

Đồng thời chọn trước **1 địa chỉ IP tĩnh nằm ngoài dải cấp phát DHCP tự động** của Router gia đình để không bao giờ bị đụng IP. Ví dụ quy hoạch mẫu dùng xuyên suốt bài này:

| Thông số | Giá trị quy hoạch mẫu | Ghi chú |
| :--- | :--- | :--- |
| **Hostname (FQDN)** | `pve-lab.homelab.local` | Tên node hiển thị trên giao diện quản trị |
| **IP Management Proxmox** | `192.168.1.250/24` | Cố định trên cổng LAN vật lý (`vmbr0`) |
| **Default Gateway** | `192.168.1.1` | IP Router chính trong nhà |
| **DNS Server** | `1.1.1.1` hoặc `8.8.8.8` | Phục vụ tải gói `apt` & Cloud-Init |
| **Giao diện Web UI** | `https://192.168.1.250:8006` | Truy cập từ bất kỳ máy nào trong LAN |

---

## 2. Cài đặt Proxmox VE 8.x lên ổ SSD NVMe

Cắm USB Boot, gắn tạm màn hình + bàn phím vào card `GT 730` trên server, bấm `F11` (hoặc `Del`) chọn boot UEFI vào USB và chọn **`Install Proxmox VE (Graphical)`**:

### 2.1. Chọn Filesystem nào cho 1 ổ NVMe 512GB đơn lẻ (`ext4` vs `ZFS`)?
Ở màn hình **Target Harddisk**, chọn ổ **`XSTAR 512GB NVMe`** và nhấn nút **`Options`**. Đây là bước rất nhiều anh em mới cài phân vân giữa `ext4` và `ZFS (RAID0)`:

> [!IMPORTANT]
> Với cấu hình **1 ổ NVMe đơn lẻ 512GB + 32GB RAM** ưu tiên dồn RAM cho máy ảo nặng (PNETLab, Wazuh SIEM, OpenSearch), hãy chọn **`ext4`** (mặc định đi kèm **`LVM-Thin`**).
> - **Lý do 1 (Tiết kiệm RAM):** ZFS ngốn từ `4GB – 8GB RAM` riêng cho bộ đệm ARC Cache. Dùng `ext4 + LVM-Thin` giữ trọn gần 31GB RAM trống cho các máy ảo lab.
> - **Lý do 2 (Bảo vệ tuổi thọ SSD phổ thông):** ZFS ghi log metadata liên tục gây hệ số nhân ghi (*Write Amplification*) khá cao trên các dòng NVMe không có DRAM/PLP chuyên dụng của Enterprise, trong khi `LVM-Thin` vẫn hỗ trợ đầy đủ **Thin-Provisioning** và **Snapshot** tức thời với hao mòn NAND thấp nhất.

Các thông số nâng cao trong nút `Options` trên ổ `512GB` có thể đặt gọn như sau (hoặc giữ mặc định):
- **Filesystem:** `ext4`
- **maxroot:** `64` (Cấp 64GB cho phân vùng `local` chứa OS Proxmox, file ISO cài đặt và bản Backup ngắn hạn; toàn bộ hơn **400GB** còn lại sẽ dồn vào `local-lvm` tốc độ cao để chứa ổ đĩa máy ảo!).
- **swapsize:** `4` hoặc `8` (GB).

### 2.2. Múi giờ, Mật khẩu & Cấu hình Mạng
1. **Location and Time Zone:** Country `Vietnam`, Time zone `Asia/Ho_Chi_Minh`, Keyboard Layout `U.S. English`.
2. **Administration Password:** Đặt mật khẩu tài khoản `root` đủ mạnh và nhập địa chỉ email nhận cảnh báo hệ thống.
3. **Management Network Configuration:**
   - **Management Interface:** Chọn card mạng vật lý đang cắm dây LAN (trên X99-QD4 thường là `enp3s0` hoặc `enp4s0` — có chấm tròn xanh báo `UP`).
   - **Hostname (FQDN):** `pve-lab.homelab.local`
   - **IP Address (CIDR):** `192.168.1.250/24`
   - **Gateway:** `192.168.1.1` · **DNS Server:** `1.1.1.1`
4. Nhấn **Install**, đợi khoảng 2–3 phút trên ổ NVMe là hoàn tất. Rút USB, máy tự khởi động lại và hiện dòng chữ chào trên màn hình đen:
   `Welcome to the Proxmox Virtual Environment. Please use your web browser to configure this server - connect to: https://192.168.1.250:8006/`

Từ thời điểm này trở đi, bạn **không cần màn hình và bàn phím cắm vào server nữa** — quay về Laptop cá nhân mở trình duyệt vào thẳng `https://192.168.1.250:8006` (bỏ qua cảnh báo chứng chỉ SSL tự ký lần đầu, đăng nhập `root` với Realm `Linux PAM standard authentication`).

---

## 3. 5 Thiết lập Bắt buộc Ngay Sau Khi Cài Xong (Post-Install Tuning)

Mở mục **Node `pve-lab` ➔ Shell** ngay trên Web UI (hoặc SSH `ssh root@192.168.1.250`) để chuẩn hóa hệ thống:

### 3.1. Tắt Repo Enterprise trả phí & Bật Repo `No-Subscription` miễn phí
Mặc định Proxmox trỏ vào kho gói `enterprise.proxmox.com`. Nếu bạn chưa mua gói thuê bao mà bấm `apt update` sẽ gặp ngay lỗi đỏ **`401 Unauthorized`**.

Trên **Proxmox VE 8.x (Debian 12 Bookworm)** sử dụng chuẩn file cấu hình `.sources` mới (DEB822), bạn có thể đổi trực tiếp trên **Web UI** (`Node ➔ Updates ➔ Repositories`: chọn `pve-enterprise` và `ceph` bấm **Disable**, sau đó bấm **Add ➔ No-Subscription**), hoặc chạy nhanh cụm lệnh chuẩn sau trong Shell:

```bash
# 1. Vô hiệu hóa kho Enterprise mặc định (hỗ trợ cả chuẩn .list cũ và .sources mới trên PVE 8.3+)
[ -f /etc/apt/sources.list.d/pve-enterprise.list ] && sed -i 's/^deb/#deb/' /etc/apt/sources.list.d/pve-enterprise.list
[ -f /etc/apt/sources.list.d/pve-enterprise.sources ] && mv /etc/apt/sources.list.d/pve-enterprise.sources /etc/apt/sources.list.d/pve-enterprise.sources.disabled
[ -f /etc/apt/sources.list.d/ceph.sources ] && mv /etc/apt/sources.list.d/ceph.sources /etc/apt/sources.list.d/ceph.sources.disabled

# 2. Khai báo kho gói chính thức miễn phí pve-no-subscription cho Debian 12 (Bookworm)
cat << 'EOF' > /etc/apt/sources.list.d/pve-no-subscription.sources
Types: deb
URIs: http://download.proxmox.com/debian/pve
Suites: bookworm
Components: pve-no-subscription
Signed-By: /usr/share/keyrings/proxmox-release-bookworm.gpg
EOF

# 3. Cập nhật toàn bộ Kernel, QEMU & bản vá bảo mật mới nhất
apt update && apt full-upgrade -y
```

### 3.2. Bật Nested Virtualization cho Xeon E5-2680 v4 (Bắt buộc cho PNETLab / EVE-NG)
Nếu bạn dự định cài một máy ảo **PNETLab** hoặc **EVE-NG** trên Proxmox để giả lập các bài lab mạng (boot FortiGate, Cisco IOL/vIOS, Palo Alto, Linux node bên trong PNETLab), đó là **ảo hóa lồng nhau (Nested Virtualization — KVM nằm trong KVM)**.

Kiểm tra và kích hoạt vĩnh viễn trên chip Intel Xeon như sau:

```bash
# Kiểm tra trạng thái hiện tại (Nếu trả về N là đang tắt)
cat /sys/module/kvm_intel/parameters/nested

# Bật Nested Virtualization vĩnh viễn cho module kvm_intel
echo "options kvm-intel nested=Y" > /etc/modprobe.d/kvm-intel.conf

# Nạp lại module (chạy lúc chưa bật máy ảo nào)
modprobe -r kvm_intel && modprobe kvm_intel

# Xác nhận kết quả trả về chữ "Y"
cat /sys/module/kvm_intel/parameters/nested
```

> [!TIP]
> Khi tạo máy ảo PNETLab / EVE-NG trên Proxmox, ở tab **CPU**, bắt buộc đổi trường **Type** từ `x86-64-v2-AES` sang **`host`** (hoặc gõ lệnh `qm set <VMID> --cpu host`) để tập lệnh ảo hóa phần cứng `vmx` của con Xeon E5-2680 v4 được truyền thẳng vào bên trong PNETLab!

### 3.3. Bật IOMMU sẵn sàng cho PCIe Passthrough (Card mạng rời / GPU / Disk Controller)
Khi sau này bạn gắn thêm card mạng 4 cổng **Intel I350-T4** hoặc card **10GbE SFP+** và muốn ánh xạ vật lý thẳng card đó vào máy ảo Firewall (`pfSense / OPNsense`) hay Sensor NDR (`Vectra / Suricata`), Proxmox cần bật **IOMMU** trong Bootloader:

```bash
# Mở cấu hình GRUB
sed -i 's/GRUB_CMDLINE_LINUX_DEFAULT="quiet"/GRUB_CMDLINE_LINUX_DEFAULT="quiet intel_iommu=on iommu=pt"/' /etc/default/grub
update-grub

# Thêm các module VFIO cần thiết
cat << 'EOF' >> /etc/modules
vfio
vfio_iommu_type1
vfio_pci
vfio_virqfd
EOF

update-initramfs -u -k all
reboot
```

Sau khi reboot, gõ `dmesg | grep -e DMAR -e IOMMU` thấy dòng `DMAR: IOMMU enabled` là phần cứng `VT-d` trên X99-QD4 đã sẵn sàng 100%.

### 3.4. Bật định kỳ `fstrim` bảo vệ SSD NVMe & Cài công cụ theo dõi nhiệt độ Xeon
Để Proxmox tự động giải phóng các block đã xóa trên phân vùng Thin-Provisioning (`local-lvm`) và theo dõi nhiệt độ từng nhân Xeon E5-2680 v4 ngay trong Shell:

```bash
# Kích hoạt lịch TRIM SSD tự động hàng tuần của systemd
systemctl enable --now fstrim.timer

# Cài bộ công cụ theo dõi phần cứng, I/O và nhiệt độ CPU
apt install -y lm-sensors htop iotop ethtool net-tools
sensors-detect --auto
sensors
```

---

## 4. Thiết kế Kiến trúc Mạng Ảo Chuẩn Lab Network & SOC

Trên bo mạch **Huananzhi X99-QD4** mặc định chỉ có **1 cổng LAN vật lý Gigabit duy nhất** (`enp3s0`). Nếu nối tất cả các máy ảo lab (Kali Linux, Honeypot, DHCP Server thử nghiệm, Active Directory...) chung vào `vmbr0`, lưu lượng tấn công hoặc gói tin DHCP giả mạo từ bài lab sẽ tràn thẳng ra mạng Wi-Fi gia đình!

Cách thiết kế bài bản và sạch nhất trên Proxmox là dựng **mô hình 2 Linux Bridge tách biệt (`vmbr0` + `vmbr1 VLAN-Aware`)**:

![Mô hình mạng ảo Proxmox VE vmbr0 Management và vmbr1 VLAN-Aware Trunk](https://cdn.jsdelivr.net/gh/nhuthangl24/portfolio-media@8ede8db101b9c9d83fb090227656af52812fa128/blog/proxmox-ve/Proxmox_VE_Lab_Network_Architecture.png)

### 4.1. Tạo Switch Trunk Nội bộ Cô lập (`vmbr1` — VLAN-Aware)
Trên giao diện Web UI: vào **Node `pve-lab` ➔ System ➔ Network ➔ Create ➔ Linux Bridge**:
- **Name:** `vmbr1`
- **IPv4/CIDR & Gateway:** *Để trống hoàn toàn* (Host Proxmox không cần IP trên mạng lab cô lập này).
- **Bridge ports:** *Để trống hoàn toàn* (Không gắn vào card vật lý nào).
- **VLAN aware:** **Tick chọn `✓`** (Biến `vmbr1` thành một chiếc Switch Layer 2 hỗ trợ chuẩn `802.1Q VLAN Trunking` tới 4094 VLAN!).
- **Comment:** `Internal Isolated Lab Trunk (SOC / AD / RedTeam)`
- Nhấn **Create** rồi bấm nút **`Apply Configuration`** ở thanh phía trên để áp dụng ngay lập tức mà không cần khởi động lại server (nhờ gói `ifupdown2`).

Cấu hình `/etc/network/interfaces` chuẩn lúc này sẽ trông rất gọn:

```text
auto lo
iface lo inet loopback

iface enp3s0 inet manual

# 1. Mạng Management & Đường WAN ra Internet
auto vmbr0
iface vmbr0 inet static
        address 192.168.1.250/24
        gateway 192.168.1.1
        bridge-ports enp3s0
        bridge-stp off
        bridge-fd 0

# 2. Switch Trunk 802.1Q Cô lập hoàn toàn cho Lab SOC / Enterprise
auto vmbr1
iface vmbr1 inet manual
        bridge-ports none
        bridge-stp off
        bridge-fd 0
        bridge-vlan-aware yes
        bridge-vids 2-4094
```

### 4.2. Cách phối ghép máy ảo trên `vmbr0` và `vmbr1`
1. **Máy ảo Firewall trung tâm (`pfSense` / `OPNsense` / `FortiGate-VM`):**
   - Gắn 2 card mạng ảo: `net0` nối vào `vmbr0` (làm cổng **WAN** nhận Internet), `net1` nối vào `vmbr1` không điền VLAN Tag (làm cổng **802.1Q Trunk** tạo các Sub-interface `VLAN 10 - SOC`, `VLAN 20 - AD Enterprise`, `VLAN 30 - Attack/DMZ`).
2. **Các máy ảo Server / Endpoint trong Lab (`Wazuh SIEM`, `Windows Server AD DS`, `Kali Linux`):**
   - Chỉ gắn 1 card mạng nối vào `vmbr1` và gõ trực tiếp số **`VLAN Tag`** (`10`, `20`, hoặc `30`) ngay trong hộp thoại cấu hình Network Device của Proxmox — tương đương cắm máy đó vào cổng `switchport mode access vlan X` trên Switch Cisco!
3. **Bắt gói tin SPAN / Port Mirroring cho IDS / NDR (`Suricata` / `Vectra vSensor`):**
   - Khi cần đẩy bản sao toàn bộ lưu lượng đi qua `vmbr1` vào cổng Capture (`eth1` / `tap105i1`) của một máy ảo IDS/NDR để phân tích DPI, chỉ cần đặt thời gian aging MAC của bridge về `0` (hoạt động như Hub/TAP thụ động) hoặc mirror bằng `tc` ngay trên Proxmox Host:

```bash
# Ví dụ: Nhân bản (SPAN/Mirror) toàn bộ gói tin ra/vào trên cổng Trunk của Firewall (VM 101, net1 -> tap101i1)
# bắn thẳng sang cổng Capture của Sensor IDS/NDR (VM 105, net1 -> tap105i1):

tc qdisc add dev tap101i1 ingress
tc filter add dev tap101i1 parent ffff: protocol all u32 match u8 0 0 action mirred egress mirror dev tap105i1

tc qdisc add dev tap101i1 handle 1: root prio
tc filter add dev tap101i1 parent 1: protocol all u32 match u8 0 0 action mirred egress mirror dev tap105i1
```

---

## 5. Thông số "Vàng" Khi Tạo VM & Dựng Cloud-Init Template 5 Giây

### 5.1. Bộ thông số tối ưu hiệu năng I/O và CPU trên Proxmox
Khi bấm **Create VM** cho Linux hay Windows Server trên dàn `Xeon E5-2680 v4 + NVMe`, hãy áp dụng chuẩn cấu hình sau để giảm tối đa overhead ảo hóa:

| Tab cấu hình | Thiết lập khuyến nghị | Tác dụng kỹ thuật |
| :--- | :--- | :--- |
| **System** | `QEMU Agent: ✓ Enabled`<br>`SCSI Controller: VirtIO SCSI single` | Cho phép Proxmox đọc IP thực của VM, tắt máy an toàn & tách hàng đợi I/O riêng cho từng đĩa. |
| **Disks** | `Bus/Device: SCSI`<br>`IO thread: ✓` · `Discard: ✓` · `SSD emulation: ✓` | Tận dụng tối đa tốc độ đọc/ghi ngẫu nhiên của ổ NVMe và tự thu hồi dung lượng trống (`TRIM`). |
| **CPU** | `Sockets: 1` · `Cores: theo nhu cầu`<br>`Type: host` | Truyền thẳng toàn bộ tập lệnh AES-NI, AVX2 & VMX của Xeon E5-2680 v4 xuống Guest OS. |
| **Memory** | Tắt `Ballooning Device` đối với VM SIEM / DB (OpenSearch, PNETLab) | Giữ vùng nhớ RAM cố định, tránh hiện tượng giật lag khi Host thu hồi RAM động. |
| **Network** | `Model: VirtIO (paravirtualized)` | Đạt thông lượng truyền tải nội bộ giữa các VM lên tới >10–20 Gbps với mức tốn CPU thấp nhất. |

*(Lưu ý với máy ảo Windows Server / Windows 10-11: nhớ đính kèm thêm file `virtio-win.iso` để nạp driver ổ cứng VirtIO SCSI và card mạng VirtIO ngay trong bước chọn ổ cài Windows).*

### 5.2. Tạo Ubuntu Server `Cloud-Init` Golden Template (Clone máy mới trong 5 giây)
Thay vì mỗi lần dựng lab mới (Docker, Checkmk, Wazuh Agent, Ansible Controller...) lại phải ngồi cài file ISO Ubuntu mất 15 phút, bạn chỉ cần chạy 1 lần chuỗi lệnh sau trên Shell của Proxmox để tạo sẵn một **Golden Template (`VM 9000`)**:

```bash
# 1. Tải Cloud Image chính thức của Ubuntu 24.04 LTS (nhẹ chỉ ~600MB)
cd /var/lib/vz/template/iso/
wget https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img

# 2. Khởi tạo khung VM 9000 chuẩn VirtIO SCSI Single
qm create 9000 --name "ubuntu-2404-cloudinit-tpl" --memory 2048 --cores 2 --cpu host --net0 virtio,bridge=vmbr0

# 3. Import đĩa Cloud Image vào phân vùng NVMe (local-lvm)
qm importdisk 9000 noble-server-cloudimg-amd64.img local-lvm

# 4. Gắn ổ đĩa, bật Discard/SSD, thêm ổ cấu hình Cloud-Init & QEMU Guest Agent
qm set 9000 --scsihw virtio-scsi-single --scsi0 local-lvm:vm-9000-disk-0,iothread=1,discard=on,ssd=1
qm set 9000 --ide2 local-lvm:cloudinit
qm set 9000 --boot order=scsi0
qm set 9000 --serial0 socket --vga serial0
qm set 9000 --agent enabled=1

# 5. Chuyển VM 9000 thành Template gốc
qm template 9000
```

Từ nay, mỗi khi cần 1 máy chủ Linux mới: chuột phải vào **`9000 (ubuntu-2404-cloudinit-tpl)` ➔ Clone**, vào tab **Cloud-Init** điền sẵn `User`, `SSH Public Key`, `IP tĩnh`, kéo giãn dung lượng đĩa (`Resize disk`) rồi bấm **Start** — đúng **5 giây** sau bạn đã SSH thẳng vào máy mới!

---

## 6. Chiến lược Snapshot & Tự động Backup (`VZDump`)

Một thói quen cứu mình hàng chục giờ làm lại lab:
1. **Snapshot trước mọi thay đổi rủi ro (`VM ➔ Snapshots ➔ Take Snapshot`):**
   - Trước khi nâng cấp version Wazuh/OpenSearch, chạy script Ansible diện rộng hoặc kích hoạt mẫu mã độc trong lab SOC, chụp ngay 1 bản Snapshot (trên `local-lvm` chỉ tốn đúng **1–2 giây**). Lỡ hỏng cấu hình chỉ cần bấm **Rollback** là quay về nguyên trạng.
2. **Lập lịch Backup tự động (`Datacenter ➔ Backup ➔ Add`):**
   - Chọn các VM quan trọng (Domain Controller, Firewall trung tâm, SIEM Manager), đặt lịch chạy lúc `02:00` sáng Chủ nhật hàng tuần với chế độ `Snapshot` và chuẩn nén **`ZSTD (fast and good)`**.
   - Nếu sau này gắn thêm một ổ cứng SATA HDD/SSD thứ hai vào một trong 6 cổng SATA 3.0 của `Huananzhi X99-QD4`, hãy mount ổ phụ đó làm kho lưu trữ Backup riêng biệt để ngay cả khi ổ NVMe chính gặp sự cố vật lý, toàn bộ dàn lab vẫn khôi phục lại được trong vài phút.
