import React from "react";

export function ForbiddenPage() {
  const handleGoBack = () => {
    window.history.back();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8fafc] px-4 font-sans select-none">
      {/* Khu vực đồ họa số 403 và nhân vật */}
      <div className="relative flex h-[300px] w-full max-w-[650px] items-center justify-center sm:h-[400px]">
        {/* Số 403 kích thước lớn làm nền */}
        <h1 className="text-[150px] font-black tracking-widest text-[#edf2f7] sm:text-[240px]">
          403
        </h1>

        {/* Cánh cửa ở chính giữa (Thay thế cho số 0 thực tế) */}
        <div className="absolute left-1/2 top-1/2 flex h-[160px] w-[110px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-end rounded-t-full border-4 border-[#cbd5e1] bg-white shadow-md sm:h-[220px] sm:w-[150px]">
          {/* Ô cửa sổ tròn */}
          <div className="absolute top-6 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#94a3b8] sm:top-8 sm:h-14 sm:w-14">
            <div className="h-4 w-4 rounded-full bg-[#cbd5e1]"></div>
          </div>
          {/* Tay nắm cửa */}
          <div className="absolute left-3 top-1/2 h-3 w-3 rounded-full bg-[#64748b]"></div>
          {/* Biển báo ĐÓNG CỬA */}
          <div className="mb-8 rounded bg-[#1e293b] px-3 py-1 text-[10px] font-bold tracking-wider text-white sm:mb-12 sm:text-xs">
            ĐÓNG
          </div>
        </div>

        {/* Nhân vật ngồi bên trái */}
        <div className="absolute left-[15%] bottom-[15%] flex flex-col items-center sm:left-[22%] sm:bottom-[20%]">
          <div className="relative h-[90px] w-[60px] sm:h-[120px] sm:w-[80px]">
            <div className="absolute right-2 top-2 h-6 w-6 rounded-full bg-[#1e293b]"></div>
            <div className="absolute bottom-0 right-0 h-14 w-12 rounded-t-xl bg-[#0ea5e9]"></div>
            <div className="absolute -bottom-2 right-1 h-4 w-10 rounded-lg bg-[#1e3a8a] rotate-12"></div>
          </div>
        </div>

        {/* Nhân vật đứng bên phải */}
        <div className="absolute right-[22%] bottom-[15%] flex flex-col items-center sm:right-[26%] sm:bottom-[20%]">
          <div className="relative h-[110px] w-[40px] sm:h-[160px] sm:w-[50px]">
            <div className="absolute left-3 top-0 h-6 w-6 rounded-full bg-[#edf2f7] border-2 border-[#1e293b]">
              <div className="h-full w-full rounded-full bg-[#312e81] clip-path-half"></div>
            </div>
            <div className="absolute top-6 left-1 h-14 w-8 rounded-t-md bg-[#ef4444]"></div>
            <div className="absolute bottom-0 left-2 h-14 w-6 bg-[#1e1b4b]"></div>
            <div className="absolute -bottom-1 left-1 h-2 w-8 rounded-full bg-[#1e293b]"></div>
          </div>
        </div>

        {/* Các chi tiết trang trí phụ */}
        <div className="absolute top-10 left-[20%] text-[#cbd5e1] opacity-60">
          <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24">
            <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L14 19v-5.5L21 16z" />
          </svg>
        </div>
        <div className="absolute bottom-[30%] right-[10%] h-8 w-16 rounded-full bg-[#e2e8f0] opacity-50 blur-[1px]"></div>
        <div className="absolute top-[20%] right-[25%] h-6 w-12 rounded-full bg-[#e2e8f0] opacity-50 blur-[1px]"></div>
      </div>

      {/* Nội dung thông báo lỗi bằng Tiếng Việt */}
      <div className="mt-4 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-[#1e293b] sm:text-4xl">
          Chúng tôi rất tiếc...
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-[#64748b] sm:text-base">
          Trang bạn đang cố gắng truy cập đã bị giới hạn quyền hạn.
          <br />
          Vui lòng liên hệ với quản trị viên hệ thống của bạn để biết thêm chi
          tiết.
        </p>
      </div>

      {/* Nút quay lại */}
      <div className="mt-8">
        <button
          onClick={handleGoBack}
          className="min-w-[160px] transform rounded-full bg-[#0ea5e9] px-6 py-3 text-sm font-bold text-white shadow-md shadow-sky-200 transition-all duration-200 hover:bg-[#0284c7] hover:shadow-lg active:scale-95 sm:text-base"
        >
          Quay Lại
        </button>
      </div>
    </div>
  );
}
