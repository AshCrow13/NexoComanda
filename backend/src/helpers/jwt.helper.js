"use strict";
import { SignJWT, jwtVerify } from "jose";
import { ACCESS_TOKEN_SECRET } from "../config/configEnv.js";

const secretKey = new TextEncoder().encode(ACCESS_TOKEN_SECRET);

export async function signAccessToken(payload, expiresIn = "3d") {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secretKey);
}

export async function verifyAccessToken(token) {
  const { payload } = await jwtVerify(token, secretKey);
  return payload;
}
