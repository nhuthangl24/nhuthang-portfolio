import Link from "next/link";

export default function LixiNotFound() {
  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-6"
      style={{
        background:
          "radial-gradient(circle at 50% 0%, #FFFDF8 0%, #FAF4E8 55%, #F3EAD8 100%)",
        color: "#1F1714",
      }}
    >
      <div
        className="max-w-[400px] w-full rounded-[22px] bg-white p-8 text-center flex flex-col items-center gap-4 shadow-xl"
        style={{ border: "1px solid #E6D8C3" }}
      >
        <div
          lang="zh"
          className="w-12 h-12 rounded-[10px] flex items-center justify-center text-[24px] font-bold -rotate-3"
          style={{
            background: "#C81E2B",
            color: "#FFFDF8",
            boxShadow: "inset 0 0 0 2px rgba(255,253,248,0.35)",
          }}
        >
          春
        </div>
        <h1 className="m-0 font-display font-bold text-[22px] text-[#1F1714]">
          Phong bao không tồn tại
        </h1>
        <p className="m-0 text-[14.5px] leading-relaxed text-[#6E5D53]">
          Đường dẫn lì xì này không đúng hoặc đã được chủ xị thu hồi. Cậu kiểm tra lại link Như Thắng gửi nha!
        </p>
        <Link
          href="https://me.nhuthangluu.id.vn"
          className="mt-2 inline-flex items-center justify-center h-[42px] px-5 rounded-full text-[13.5px] font-semibold no-underline hover:no-underline bg-[#C81E2B] text-white"
        >
          Về góc riêng Như Thắng
        </Link>
      </div>
    </div>
  );
}
