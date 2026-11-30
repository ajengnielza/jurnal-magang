
import type { Response } from "express";
import {
  NAMA_COOKIE_REFRESH,
  hapusCookieRefresh,
  setCookieRefresh,
} from "../../../src/utils/cookie";

describe("utils/cookie", () => {
  it("setCookieRefresh: mengatur atribut cookie dengan benar", () => {
    const cookie = jest.fn();

    setCookieRefresh(
      { cookie } as unknown as Response,
      "TOKEN",
    );

    expect(cookie).toHaveBeenCalledWith(
      NAMA_COOKIE_REFRESH,
      "TOKEN",
      expect.objectContaining({
        httpOnly: true,
        sameSite: "strict",
        path: "/api/v1/auth",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      }),
    );
  });

  it("hapusCookieRefresh: menggunakan atribut cookie yang sama", () => {
    const clearCookie = jest.fn();

    hapusCookieRefresh(
      { clearCookie } as unknown as Response,
    );

    expect(clearCookie).toHaveBeenCalledWith(
      NAMA_COOKIE_REFRESH,
      expect.objectContaining({
        httpOnly: true,
        sameSite: "strict",
        path: "/api/v1/auth",
      }),
    );
  });
});
