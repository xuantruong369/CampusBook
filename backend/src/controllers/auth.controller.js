import * as authService from "../services/auth.service.js";
import { env } from "../config/env.js";
import ms from "ms";

const refreshCookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: env.NODE_ENV === "production" ? "none" : "strict",
  path: "/",
};

export const login = async (req, res, next) => {
  try {
    const email = req.body.email;
    const password = req.body.password;

    const result = await authService.login({ email, password });

    res.cookie("refreshToken", result.refreshToken, {
      ...refreshCookieOptions,
      maxAge: ms(env.REFRESH_TOKEN_TTL),
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        accessToken: result.accessToken,
        user: {
          id: result.user.id,
          employeeCode: result.user.employeeCode,
          fullName: result.user.fullName,
          email: result.user.email,
          phone: result.user.phone,
          department: result.user.department,
          role: result.user.role,
          status: result.user.status,
          mustChangePassword: result.user.mustChangePassword,
          createdAt: result.user.createdAt,
          updatedAt: result.user.updatedAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const requestAccount = async (req, res, next) => {
  try {
    await authService.requestAccount(req.body);

    res.status(201).json({
      success: true,
      message: "Account request submitted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    await authService.changePassword({
      user: req.user,
      currentPassword,
      newPassword,
    });

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const refreshAccessToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.cookies;

    const data = await authService.refreshAccessToken(refreshToken);

    return res.status(200).json({
      success: true,
      message: "Access token refreshed successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  const { refreshToken } = req.cookies;

  await authService.logout(refreshToken);

  res.clearCookie("refreshToken", refreshCookieOptions);

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};
