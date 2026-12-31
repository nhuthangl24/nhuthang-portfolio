import Link from "next/link";

export default function LixiNotFound() {
  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-6"
      style={{
        background:
          "radial-gradient(circle at 50% 20%, #561019 0%, #26060A 68%, #180306 100%)",
        color: "#FCF5E5",
      }}
    >
      <div
        className="max-w-[400px] w-full rounded-[20px] p-8 text-center flex flex-col items-center gap-4"
        style={{
          background: "rgba(92, 14, 24, 0.55)",
          border: "1px solid rgba(235, 199, 128, 0.35)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div
          lang="zh"
          className="w-12 h-12 rounded-[10px] flex items-center justify-center text-[24px] font-bold"
          style={{
            background: "#C81E2B",
            color: "#F9E3B0",
            border: "1px solid rgba(249, 227, 176, 0.5)",
          }}
        >
          春
        </div>
        <h1 className="m-0 font-display font-bold text-[22px] text-[#FFF8EA]">
          Phong bao không tồn tại
        </h1>
        <p className="m-0 text-[14px] leading-relaxed text-[#E7D3BA]">
          Đường dẫn lì xì này không đúng hoặc đã được chủ xị thu hồi. Kiểm tra lại link Như Thắng gửi nha!
        </p>
        <Link
          href="https://me.nhuthangluu.id.vn"
          className="mt-2 inline-flex items-center justify-center h-[42px] px-5 rounded-full text-[13px] font-semibold no-underline hover:no-underline"
          style={{
            background: "linear-gradient(135deg, #F3D592 0%, #D4A553 100%)",
            color: "#3B0A10",
          }}
        >
          Về góc riêng Như Thắng
        </Link>
      </div>
    </div>
  );
}
