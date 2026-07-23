import { NextResponse } from "next/server";
import { describe, expect, it } from "vitest";

import { copyResponseCookies } from "./proxy";

describe("copyResponseCookies", () => {
  it("preserves security and lifetime attributes on redirect cookies", () => {
    const source = NextResponse.next();
    const target = NextResponse.redirect("https://example.com/login");

    source.cookies.set("sb-session", "token", {
      httpOnly: true,
      maxAge: 3600,
      path: "/",
      sameSite: "lax",
      secure: true,
    });
    source.cookies.set("sb-refresh", "refresh-token", {
      expires: new Date("2030-01-01T00:00:00.000Z"),
      httpOnly: true,
      path: "/",
      sameSite: "strict",
      secure: true,
    });

    copyResponseCookies(source, target);

    expect(target.cookies.get("sb-session")).toMatchObject({
      httpOnly: true,
      maxAge: 3600,
      name: "sb-session",
      path: "/",
      sameSite: "lax",
      secure: true,
      value: "token",
    });
    expect(target.cookies.get("sb-refresh")).toMatchObject({
      expires: new Date("2030-01-01T00:00:00.000Z"),
      httpOnly: true,
      name: "sb-refresh",
      path: "/",
      sameSite: "strict",
      secure: true,
      value: "refresh-token",
    });
  });
});
