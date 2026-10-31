export interface FormattedBookingTime {
  date: string; // Định dạng: DD/MM/YYYY
  startTime: string; // Định dạng: HH:mm
  endTime: string; // Định dạng: HH:mm
}

export const formatBookingRange = (
  startAt: string,
  endAt: string,
): FormattedBookingTime => {
  const startDate = new Date(startAt);
  const endDate = new Date(endAt);

  // Hàm helper để thêm số 0 phía trước nếu < 10 (ví dụ: 09 thay vì 9)
  const pad = (num: number) => String(num).padStart(2, "0");

  // Lấy ngày, tháng, năm theo múi giờ địa phương của người dùng
  const day = pad(startDate.getDate());
  const month = pad(startDate.getMonth() + 1); // Tháng trong JS tính từ 0-11
  const year = startDate.getFullYear();

  // Lấy giờ, phút bắt đầu và kết thúc
  const startHour = pad(startDate.getHours());
  const startMin = pad(startDate.getMinutes());

  const endHour = pad(endDate.getHours());
  const endMin = pad(endDate.getMinutes());

  return {
    date: `${day}/${month}/${year}`,
    startTime: `${startHour}:${startMin}`,
    endTime: `${endHour}:${endMin}`,
  };
};
