import transporter from "../config/email.js";
import { env } from "../config/env.js";

export const sendAccountApprovedEmail = async ({
  email,
  fullName,
  employeeCode,
  temporaryPassword,
}) => {
  await transporter.sendMail({
    from: env.MAIL_FROM,
    to: email,
    subject: "CampusBook - Tài khoản đã được phê duyệt",
    text: `Xin chào ${fullName},

      Yêu cầu cấp tài khoản CampusBook của bạn đã được phê duyệt.

      Thông tin đăng nhập:

      Mã giảng viên: ${employeeCode}
      Email: ${email}
      Mật khẩu tạm thời: ${temporaryPassword}

      Vui lòng đăng nhập và đổi mật khẩu ngay sau lần đăng nhập đầu tiên.

      Trân trọng,
      CampusBook
      `.trim(),
  });
};

export const sendAccountRejectedEmail = async ({
  email,
  fullName,
  rejectionReason,
}) => {
  await transporter.sendMail({
    from: env.MAIL_FROM,
    to: email,
    subject: "Campusbook - Yêu cầu tài khoản bị từ chối",
    text: `Xin chào ${fullName},

      Yêu cầu cấp tài khoản CampusBook của bạn đã bị từ chối.

      Lý do: ${rejectionReason}, 

      Vui lòng liên hệ với quản trị viên hệ thống nếu bạn cần thêm thông tin.

      Trân trọng,
      CampusBook
      `.trim(),
  });
};
