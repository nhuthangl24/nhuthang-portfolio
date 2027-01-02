Khi học và làm sâu về **Network & Security** — từ dựng bài lab định tuyến/tường lửa đa điểm trên **PNETLab / EVE-NG**, triển khai cụm **SIEM/SOC (Wazuh Cluster + OpenSearch)**, **Windows Server AD DS** cho tới các sensor giám sát lưu lượng như **Vectra AI / Suricata** — chiếc laptop hay PC cá nhân 16GB RAM rất nhanh chạm trần tài nguyên. Thuê VPS/Cloud cấu hình 14 nhân – 32GB RAM chạy 24/7 thì chi phí hàng tháng lại quá đắt đỏ.

Giải pháp kinh tế và chủ động nhất là tự lắp một thùng **Home Lab Server** tận dụng nền tảng **Intel Xeon E5 v4 + RAM ECC Server** với chi phí cực mềm nhưng bền bỉ, đa luồng mạnh và dễ nâng cấp. Bài viết này ghi lại toàn bộ danh sách linh kiện, lý do phối ghép phần cứng và **quy trình lắp ráp – cấu hình BIOS – kiểm thử từng bước** trên dàn server lab thực tế của mình.

> [!NOTE]
> Cột **Giá mua** và **Link tham khảo** của từng linh kiện trong bảng dưới đây mình để sẵn khung và sẽ cập nhật dần theo đợt mua thực tế.

---

## 1. Danh sách linh kiện & Dự toán chi phí (Bill of Materials)

Dưới đây là cấu hình phần cứng hiện tại của thùng Home Lab Server mình đang vận hành:

| STT | Hạng mục | Linh kiện chi tiết | Số lượng | Giá tham khảo | Link mua |
| :-: | :--- | :--- | :-: | ---: | :--- |
| 1 | **CPU** | Intel Xeon E5-2680 v4 (14 Nhân / 28 Luồng, 2.40–3.30 GHz, 35MB Cache, 120W) | 1 | *(Cập nhật sau)* | *(Cập nhật sau)* |
| 2 | **Mainboard** | Huananzhi X99-QD4 (mATX, Socket LGA 2011-v3, 4 khe DDR4 ECC, NVMe M.2) | 1 | *(Cập nhật sau)* | *(Cập nhật sau)* |
| 3 | **RAM** | Samsung DDR4 ECC REG (RDIMM) 16GB 2133MHz (Tổng 32GB) | 2 | *(Cập nhật sau)* | *(Cập nhật sau)* |
| 4 | **Tản nhiệt CPU** | Thermalright Assassin X 120 Refined SE (TL-AX120R SE)<br>Phân loại: `NON LED_SK 2011/2066` | 1 | **380.000₫** | *(Cập nhật sau)* |
| 5 | **SSD** | XSTAR 512GB NVMe M.2 PCIe SSD | 1 | *(Cập nhật sau)* | *(Cập nhật sau)* |
| 6 | **VGA (Xuất hình)** | NVIDIA GeForce GT 730 2GB GDDR5 | 1 | *(Cập nhật sau)* | *(Cập nhật sau)* |
| 7 | **Nguồn (PSU)** | Antec Meta V550 — 550W Công suất thực | 1 | *(Cập nhật sau)* | *(Cập nhật sau)* |
| 8 | **Vỏ Case** | MIK LV12 (Dual-Chamber / Kính cường lực, hỗ trợ tản khí tối đa 185mm) | 1 | *(Cập nhật sau)* | *(Cập nhật sau)* |

---

## 2. Kiến trúc phần cứng & Lý do chọn từng linh kiện

Khi tự build server từ linh kiện X99 và Xeon cũ, yếu tố quan trọng nhất không phải là chọn chip xung cao nhất mà là **sự cân bằng giữa TDP – mạch VRM – ngàm tản nhiệt – loại RAM ECC**.

![Kiến trúc phần cứng và kết nối Bus của Home Lab Server X99 Xeon E5-2680 v4](https://cdn.jsdelivr.net/gh/nhuthangl24/portfolio-media@ad9bce4fc8ba28d00c5c272f00283062fc01c4b4/blog/homelab-x99/X99_Xeon_Hardware_Architecture.png)

### 2.1. Cặp đôi Intel Xeon E5-2680 v4 & Huananzhi X99-QD4
- **14 nhân / 28 luồng trên tiến trình 14nm (Broadwell-EP):** So với dòng v3 (22nm) nóng và tốn điện hơn, `E5-2680 v4` là điểm ngọt (*sweet spot*) cực đẹp cho Home Lab: có tới **28 vCPU** và **35MB L3 Cache** để cấp phát thoải mái cho hàng chục node máy ảo, nhưng mức TDP chỉ dừng ở **120W** (khi chạy idle tải nhẹ chỉ ăn khoảng 20–30W).
- **Khớp hoàn hảo với mạch VRM 6-phase của Huananzhi X99-QD4:** Bo mạch `X99-QD4` form mATX được trang bị cụm VRM 6-phase kèm khối heatsink nhôm tản nhiệt sẵn, hoạt động bền bỉ nhất với các CPU Xeon v4 có TDP $\le 130\text{W}$. Ghép với `E5-2680 v4 (120W)` giúp dàn MOSFET luôn mát ngay cả khi render hay index log SIEM dài ngày.

### 2.2. RAM Samsung DDR4 ECC REG 16GB × 2 (32GB 2133MHz)
- **Vì sao dùng ECC Registered (RDIMM)?** Khác với RAM desktop phổ thông (Non-ECC UDIMM), RAM Server **ECC REG** có chip thanh ghi giảm tải cho bộ điều khiển bộ nhớ trên Xeon và tự động phát hiện – sửa lỗi bit đơn lẻ (*Single-bit error correction*). Khi chạy OpenSearch, database hoặc ZFS/Proxmox 24/7, ECC giúp tránh tình trạng crash VM hay hỏng dữ liệu ngầm.
- **Dư địa nâng cấp:** Với 2 thanh `16GB` hiện có tổng **32GB**, trên `X99-QD4` vẫn còn trống **2 khe DIMM** để sau này cắm thêm 2 thanh 16GB nữa lên thẳng **64GB Quad-Channel** mà không phải bỏ thanh cũ.

### 2.3. Tản nhiệt Thermalright Assassin X 120 Refined SE (`NON LED_SK 2011/2066`) & Vỏ Case MIK LV12
Đây là chi tiết rất dễ mua nhầm nếu lần đầu lắp dàn X99:

> [!IMPORTANT]
> Khi đặt mua tản **Thermalright Assassin X 120 Refined SE**, bắt buộc phải chọn đúng phân loại **`NON LED_SK 2011/2066`**. Phiên bản phổ thông thông thường chỉ kèm ngàm LGA 1700/1200/AM4/AM5, trong khi main X99 sử dụng mặt bích sắt nguyên bản **Square ILM (LGA 2011-v3)** cần bộ 4 ốc trụ ren hai đầu riêng biệt.

- **Bản `NON LED` gọn gàng cho Server:** Máy chủ Home Lab bật 24/7 trong phòng làm việc/phòng ngủ nên việc chọn bản **không LED** vừa tiết kiệm chi phí (**380.000₫**), vừa đỡ chói mắt ban đêm và bớt dây ARGB rườm rà.
- **Kiểm tra độ cao tản với vỏ case `MIK LV12`:**
  - Tháp tản `Assassin X 120 Refined SE` có chiều cao **148 mm** (4 ống đồng 6mm công nghệ AGHP chống suy hao theo phương gắn, quạt `TL-C12C` 120mm PWM êm ái).
  - Vỏ case **`MIK LV12`** thiết kế **2 khoang (Dual-Chamber)** rộng rãi, hỗ trợ tản khí CPU cao tối đa tới **185 mm** → lắp tháp `148 mm` vào cực kỳ thoáng, dư gần 4cm trước mặt kính cường lực. *(Lưu ý nhỏ: nếu ai chọn biến thể thu gọn `MIK LV12 Mini` thì giới hạn tản chỉ còn 140mm sẽ bị cấn kính, nên dùng bản `MIK LV12` chuẩn là hợp lý nhất).*

### 2.4. GT 730 2GB GDDR5, SSD XSTAR 512GB NVMe & Nguồn Antec Meta V550
- **VGA GT 730 2GB GDDR5:** Dòng Xeon E5-2680 v4 **không có GPU tích hợp (iGPU)**, và bo mạch X99-QD4 cũng không có chip quản trị từ xa IPMI/BMC, nên bắt buộc phải gắn một chiếc card rời để xuất hình cài BIOS và cài hệ điều hành Hypervisor. Bản `GT 730 GDDR5` ăn chưa tới 38W, không cần nguồn phụ, chạy mát rượi.
- **XSTAR 512GB NVMe M.2:** Tận dụng khe M.2 **PCIe 3.0 x4 (32Gb/s)** trên X99-QD4 để đạt tốc độ đọc/ghi ngẫu nhiên (IOPS) cao khi khởi chạy đồng thời 5–10 máy ảo lab.
- **Antec Meta V550 (550W):** Tổng điện năng tiêu thụ toàn hệ thống khi tải nặng toàn bộ 28 luồng chỉ khoảng **190W – 220W** (idle ~50W). Bộ nguồn thực 550W chạy đúng dải hiệu suất tối ưu (~40% tải), cấp đường 12V ổn định qua đầu **8-pin EPS** cho Xeon hoạt động 24/7.

---

## 3. Quy trình lắp ráp & Khởi chạy từng bước

Để tránh tình trạng lắp hết vào thùng và đi dây kín mít rồi bấm nút không lên hình, mình luôn tuân thủ quy trình **6 bước chuẩn** dưới đây:

![Quy trình 6 bước lắp ráp, kiểm thử POST và tối ưu BIOS Server 24/7](https://cdn.jsdelivr.net/gh/nhuthangl24/portfolio-media@7a03c05b122563886911f3c94ad3f62490f5efe1/blog/homelab-x99/X99_Server_Build_Workflow.png)

### Bước 1: Lắp cụm CPU, RAM, SSD NVMe và Tản nhiệt ngoài vỏ case
Đặt bo mạch chủ **Huananzhi X99-QD4** lên chính mặt hộp giấy đi kèm (bề mặt phẳng, cách điện):

1. **Lắp CPU Intel Xeon E5-2680 v4 vào Socket LGA 2011-v3:**
   - Socket 2011-v3 có **2 cần gạt khoá (Dual-latch)**. Cần mở theo đúng thứ tự ký hiệu in trên khung kim loại (mở cần bên không có ngàm đè trước, sau đó mở cần còn lại để nhấc nắp đậy lên).
   - Đối chiếu hình tam giác vàng ở góc con Xeon khớp với dấu tam giác trên khung socket, thả nhẹ thẳng đứng xuống — tuyệt đối không xê dịch ngang làm cong chân pin trên main.
   - Đóng nắp kim loại và gài lại 2 cần theo thứ tự ngược lại.

2. **Cắm 2 thanh RAM Samsung DDR4 ECC REG 16GB đúng khe ưu tiên:**

> [!WARNING]
> Trên **Huananzhi X99-QD4** (4 khe RAM chia làm 2 màu xám và đen), khi cắm 2 thanh RAM **bắt buộc cắm vào 2 khe chính (khe màu xám ngoài cùng hai bên)** trước. Nếu cắm vào khe phụ màu đen trong khi khe xám đang bỏ trống, bo mạch sẽ **không POST lên hình**!

3. **Lắp ổ cứng XSTAR 512GB NVMe M.2:**
   - Trên X99-QD4 có khe M.2 NVMe (hỗ trợ chuẩn PCIe 3.0 x4 2280) và 1 khe ngắn dành cho card M.2 WiFi. Lắp ổ `XSTAR 512GB` vào khe M.2 NVMe chính gần CPU/PCIe nhất để ăn trực tiếp làn PCIe từ CPU, cố định bằng ốc trụ M.2 đi kèm main.

4. **Lắp tản nhiệt khí Thermalright Assassin X 120 Refined SE (`SK 2011/2066`):**
   - Nhờ socket LGA 2011-v3 đã có sẵn tấm backplate thép rất cứng dưới đáy main cùng 4 lỗ ren ở 4 góc, ta **không cần lắp backplate nhựa rời**.
   - Vặn trực tiếp 4 ốc trụ ren hai đầu (trong túi phụ kiện `LGA 2011/2066` của tản) vào 4 lỗ góc socket, đặt 2 thanh gá ngang của Thermalright lên và siết đai ốc cố định.
   - **Đừng quên bóc lớp seal nilon bảo vệ** dưới đế đồng tản nhiệt! Bơm kem tản nhiệt dạng chữ `X` hoặc 5 điểm nhỏ trên bề mặt lưng IHS khá lớn của con Xeon E5, đặt tháp tản lên và siết đều luân phiên 2 ốc lò xo hai bên.
   - Cài quạt 120mm lên tháp tản theo hướng **thổi gió xuyên qua lá nhôm về phía cổng I/O sau main** (hướng gió này đồng thời thổi luồng khí qua cụm heatsink nhôm VRM của X99-QD4), cắm dây quạt 4-pin vào chân `CPU_FAN`.

### Bước 2: Bench-test POST bên ngoài trước khi đưa vào thùng
Trước khi bắt ốc vào case, hãy kiểm tra toàn bộ linh kiện sống tốt:
- Cắm card **GT 730 2GB GDDR5** vào khe `PCIe x16` đầu tiên, nối cáp HDMI/VGA ra màn hình.
- Từ nguồn **Antec Meta V550**, cắm giắc **24-pin ATX** và giắc **8-pin CPU (EPS)** lên bo mạch.
- Dùng đầu tua-vít chạm nhẹ 2 chân `PWR_SW` trên cụm `F_PANEL` để kích nguồn.
- Nhấn `Del` vào BIOS xác nhận hệ thống nhận đủ:
  - **CPU:** `Intel(R) Xeon(R) CPU E5-2680 v4 @ 2.40GHz` (14 Cores / 28 Threads)
  - **Memory:** `32768 MB (DDR4 2133MHz)`
  - **NVMe Configuration:** Nhận đúng `XSTAR 512GB`

### Bước 3: Lắp vào vỏ case 2 khoang `MIK LV12` & Đi dây thoáng gió
Sau khi hệ thống POST ngon lành, rút điện nguồn và đưa vào thùng **`MIK LV12`**:
1. **Lắp chặn main (I/O Shield) & trụ đồng (Standoffs):** Kiểm tra đúng vị trí chân ốc chuẩn **mATX** của `X99-QD4` trên khay main của `MIK LV12` (tháo bỏ các trụ đồng thừa không khớp lỗ ốc main để tránh chạm chập mặt dưới PCB).
2. **Lắp nguồn vào khoang phụ phía sau:** Điểm cực thích của thiết kế **Dual-Chamber** trên `MIK LV12` là bộ nguồn **Antec Meta V550** cùng toàn bộ bó dây thừa nằm hẳn ở khoang sau lưng khay main. Khoang chính phía trước chỉ lộ đúng đầu cáp `24-pin` và `8-pin CPU` luồn qua lỗ cao su, vừa sạch đẹp vừa không cản bất kỳ luồng gió nào.
3. **Lắp card GT 730 & nối dây Front Panel:** Cắm đầu `USB 3.0`, `HD_AUDIO`, và cụm nút nguồn `F_PANEL` của case `MIK LV12` lên cạnh dưới bo mạch X99-QD4.
4. **Bố trí hướng gió làm mát 24/7:** Với vỏ dạng bể cá 2 mặt kính như `MIK LV12`, luồng gió tối ưu là **hút gió mát từ đáy/hông vào → thổi xuyên qua tháp tản Thermalright & cụm VRM → đẩy khí nóng ra phía sau và lên nóc**.

### Bước 4: Thiết lập BIOS chuẩn Home Lab Server trên Huananzhi X99-QD4
Khởi động lại máy, nhấn `Del` vào BIOS AMI của `X99-QD4` và kiểm tra/bật các tuỳ chọn bắt buộc cho ảo hoá:

```text
# Các thiết lập BIOS quan trọng trên Huananzhi X99-QD4 cho Server 24/7:

1. Advanced -> Processor Configuration:
   - Intel(R) Virtualization Technology (VT-x) : [Enabled]
   - Hyper-Threading [ALL]                     : [Enabled]

2. Advanced -> Intel RCSetup -> IIO Configuration:
   - Intel(R) VT for Directed I/O (VT-d)       : [Enabled]   (Bắt buộc nếu muốn PCIe Passthrough)

3. Advanced -> PCI Subsystem Settings:
   - Above 4G Decoding                         : [Enabled]

4. Chipset / South Bridge Configuration:
   - Restore AC Power Loss                     : [Power On]  (Tự bật lại server khi cúp điện có lại)

5. Hardware Monitor / Smart Fan:
   - CPU Smart Fan                             : [Automatic / PWM]
```

### Bước 5: Stress Test kiểm nhiệt & Cài đặt Hypervisor
Trước khi đưa các lab quan trọng lên vận hành, mình luôn burn-in nhanh khoảng 20–30 phút để kiểm tra độ ổn định:
- **Nhiệt độ CPU & VRM:** Nhờ chiếc **Thermalright Assassin X 120 Refined SE** 4 ống đồng và không gian khoang rộng của **MIK LV12**, con `Xeon E5-2680 v4` khi chạy tải 100% cả 28 luồng vẫn giữ mức nhiệt rất mát (chỉ loanh quanh ~58°C – 66°C, idle chỉ ~35°C – 40°C).
- **Cài đặt nền tảng ảo hoá:** Cắm USB Ventoy chứa ISO **Proxmox VE** (hoặc **VMware ESXi 8.0** kèm boot option `allowLegacyCPU=true` cho dòng Xeon Broadwell v4) cài thẳng lên ổ `XSTAR 512GB NVMe`.
- Sau khi hoàn tất cài đặt và đặt IP tĩnh cho cổng Management của Hypervisor, toàn bộ thao tác quản trị VM, vSwitch, VLAN và Console đều thực hiện qua Web UI / SSH từ laptop cá nhân cực kỳ gọn nhẹ.

---

## 4. Kinh nghiệm xử lý nhanh lỗi thường gặp (Troubleshooting)

Nếu tự lắp dàn X99 lần đầu và gặp sự cố khi bấm nút nguồn, hãy rà theo checklist ngắn này:

1. **Bấm nguồn quạt CPU quay nhưng màn hình đen không lên BIOS:**
   - **90% do khe cắm RAM:** Tháo ra lau nhẹ chân vàng bằng gôm trắng, cắm thử **1 thanh duy nhất** vào khe màu xám ngoài cùng để POST trước, lên hình rồi mới tắt máy gắn tiếp thanh thứ 2 vào khe xám đối diện.
   - Kiểm tra cáp màn hình đã cắm vào cổng trên card rời **GT 730** đã sát chưa, và giắc **8-pin CPU** góc trên bên trái main đã gài chặt chưa.
2. **BIOS không thấy ổ SSD M.2:**
   - Kiểm tra xem ổ của bạn là chuẩn **M.2 NVMe** hay **M.2 SATA** (khe M.2 chính của X99-QD4 mặc định chạy giao thức PCIe NVMe như chiếc `XSTAR 512GB NVMe`). Đồng thời tránh cắm nhầm vào khe ngắn M.2 NGFF dành riêng cho card WiFi.
3. **Nâng cấp mở rộng về sau:**
   - Khi số lượng bài lab lớn dần (chạy song song cụm Wazuh SIEM + PNETLab 20 node + Vectra vSensor), hướng nâng cấp đáng giá nhất trên dàn này là:
     1. Cắm thêm **2 × 16GB DDR4 ECC REG 2133MHz** để kích hoạt đủ băng thông **64GB Quad-Channel**.
     2. Bổ sung thêm 1 ổ **NVMe 1TB – 2TB** ở khe M.2 thứ hai (hoặc qua card chuyển PCIe x4 sang NVMe) chuyên chứa image máy ảo, tách biệt với ổ boot Hypervisor.
     3. Gắn thêm card mạng rời **Intel I350-T4 (4 port Gigabit)** hoặc **X520 (10GbE SFP+)** nếu muốn bắt gói tin SPAN/Mirror thực tế từ Switch vật lý vào máy ảo IDS/NDR.
