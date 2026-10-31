/**
 * Định dạng chuỗi số điện thoại thành dạng phân tách bằng dấu chấm (VD: 090.123.4001)
 * @param phone Chuỗi số điện thoại cần định dạng
 * @returns Chuỗi số điện thoại đã được định dạng hoặc chuỗi rỗng
 */
export function formatPhoneNumber(phone: string | null | undefined): string {
  if (!phone) return "";

  // Loại bỏ tất cả ký tự không phải là số
  const cleaned: string = phone.replace(/\D/g, "");

  // Định dạng cho số điện thoại chuẩn 10 chữ số tại Việt Nam
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 3)}.${cleaned.slice(3, 6)}.${cleaned.slice(6)}`;
  }

  // Trả về chuỗi ban đầu đã lọc số nếu không đủ hoặc thừa chiều dài
  return cleaned;
}

// --- Ví dụ sử dụng ---
const phone1: string = "0901234001";
console.log(formatPhoneNumber(phone1)); // Kết quả: "090.123.4001"

const phone2: string = "090-123-4002";
console.log(formatPhoneNumber(phone2)); // Kết quả: "090.123.4002"
