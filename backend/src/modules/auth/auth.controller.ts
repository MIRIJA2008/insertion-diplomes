import { RequestHandler } from "express";
import { loginSchema } from "./auth.schemas";
import { env } from "../../config/env";
import { confirmerEmail, getProfile, login } from "./auth.service";

export const loginHandler: RequestHandler = async (req, res, next) => {
  try {
    const { email, motDePasse } = loginSchema.parse(req.body);
    res.json(await login(email, motDePasse));
  } catch (e) {
    next(e);
  }
};

export const meHandler: RequestHandler = async (req, res, next) => {
  try {
    res.json(await getProfile(req.user!.id));
  } catch (e) {
    next(e);
  }
};

export const confirmerEmailHandler: RequestHandler = async (req, res, next) => {
  try {
    const token = typeof req.query.token === "string" ? req.query.token : "";
    if (!token) return res.status(400).json({ error: "Jeton de confirmation manquant" });
    await confirmerEmail(token);
    res.redirect(`${env.FRONTEND_URL.replace(/\/$/, "")}/login?emailConfirmed=1`);
  } catch (e) {
    next(e);
  }
};
