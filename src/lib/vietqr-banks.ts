export interface VietQrBank {
  code: string;
  shortName: string;
  name: string;
  isWallet?: boolean;
}

export const VIETQR_BANKS: readonly VietQrBank[] = [
  { code: "VCB", shortName: "Vietcombank", name: "Ngân hàng TMCP Ngoại thương Việt Nam" },
  { code: "MB", shortName: "MBBank", name: "Ngân hàng TMCP Quân đội" },
  { code: "TCB", shortName: "Techcombank", name: "Ngân hàng TMCP Kỹ thương Việt Nam" },
  { code: "ACB", shortName: "ACB", name: "Ngân hàng TMCP Á Châu" },
  { code: "ICB", shortName: "VietinBank", name: "Ngân hàng TMCP Công thương Việt Nam" },
  { code: "BIDV", shortName: "BIDV", name: "Ngân hàng TMCP Đầu tư và Phát triển VN" },
  { code: "VPB", shortName: "VPBank", name: "Ngân hàng TMCP Việt Nam Thịnh Vượng" },
  { code: "TPB", shortName: "TPBank", name: "Ngân hàng TMCP Tiên Phong" },
  { code: "STB", shortName: "Sacombank", name: "Ngân hàng TMCP Sài Gòn Thương Tín" },
  { code: "VBA", shortName: "Agribank", name: "Ngân hàng NN & PTNT Việt Nam" },
  { code: "VIB", shortName: "VIB", name: "Ngân hàng TMCP Quốc tế Việt Nam" },
  { code: "HDB", shortName: "HDBank", name: "Ngân hàng TMCP Phát triển TP.HCM" },
  { code: "SHB", shortName: "SHB", name: "Ngân hàng TMCP Sài Gòn - Hà Nội" },
  { code: "MSB", shortName: "MSB", name: "Ngân hàng TMCP Hàng Hải Việt Nam" },
  { code: "OCB", shortName: "OCB", name: "Ngân hàng TMCP Phương Đông" },
  { code: "LPB", shortName: "LPBank", name: "Ngân hàng TMCP Lộc Phát Việt Nam" },
  { code: "EIB", shortName: "Eximbank", name: "Ngân hàng TMCP Xuất Nhập Khẩu VN" },
  { code: "SEAB", shortName: "SeABank", name: "Ngân hàng TMCP Đông Nam Á" },
  { code: "CAKE", shortName: "CAKE by VPBank", name: "Ngân hàng số CAKE by VPBank" },
  { code: "TIMO", shortName: "Timo", name: "Ngân hàng số Timo by BVBank" },
  { code: "MOMO", shortName: "Ví MoMo", name: "Ví điện tử MoMo (Số điện thoại)", isWallet: true },
];

export function formatVnd(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "0đ";
  return `${Math.round(amount).toLocaleString("vi-VN")}đ`;
}

export function buildVietQrUrl(params: {
  bankCode: string;
  accountNo: string;
  accountHolder?: string;
  amount: number;
  memo?: string;
}): string | null {
  const bank = VIETQR_BANKS.find((b) => b.code === params.bankCode);
  if (!bank || bank.isWallet) return null;

  const cleanAcc = params.accountNo.replace(/\s+/g, "").trim();
  if (!cleanAcc) return null;

  const qs = new URLSearchParams();
  if (params.amount > 0) {
    qs.set("amount", String(Math.round(params.amount)));
  }
  if (params.memo) {
    qs.set("addInfo", params.memo.slice(0, 50));
  }
  if (params.accountHolder) {
    qs.set("accountName", params.accountHolder.trim().toUpperCase());
  }

  return `https://img.vietqr.io/image/${encodeURIComponent(bank.code)}-${encodeURIComponent(
    cleanAcc
  )}-compact2.png?${qs.toString()}`;
}
