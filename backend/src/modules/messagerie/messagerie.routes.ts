import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/prisma";
import { authenticate } from "../../middlewares/authenticate";
import { HttpError } from "../../utils/httpError";

export const messagerieRoutes = Router();

const idSchema = z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER);
messagerieRoutes.use(authenticate);

messagerieRoutes.get("/utilisateurs", async (req, res, next) => {
  try {
    const recherche = typeof req.query.recherche === "string" ? req.query.recherche.trim() : "";
    const utilisateurs = await prisma.utilisateur.findMany({
      where: {
        id: { not: req.user!.id },
        ...(recherche
          ? { OR: [{ nom: { contains: recherche, mode: "insensitive" } }, { email: { contains: recherche, mode: "insensitive" } }] }
          : {}),
      },
      select: { id: true, nom: true, email: true, role: true },
      orderBy: { nom: "asc" },
      take: 50,
    });
    res.json(utilisateurs);
  } catch (e) {
    next(e);
  }
});

messagerieRoutes.get("/conversations", async (req, res, next) => {
  try {
    const conversations = await prisma.conversation.findMany({
      where: { membres: { some: { utilisateurId: req.user!.id } } },
      include: {
        membres: { include: { utilisateur: { select: { id: true, nom: true, role: true } } } },
        messages: { orderBy: { envoyeLe: "desc" }, take: 1 },
      },
      orderBy: { id: "desc" },
    });
    res.json(conversations);
  } catch (e) {
    next(e);
  }
});

messagerieRoutes.post("/conversations", async (req, res, next) => {
  try {
    const donnees = z.object({ email: z.string().trim().email().optional(), utilisateurId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER).optional() })
      .refine((value) => Boolean(value.email || value.utilisateurId), "Un e-mail ou un identifiant est requis")
      .parse(req.body);
    const autre = donnees.email
      ? await prisma.utilisateur.findUnique({ where: { email: donnees.email.toLowerCase() }, select: { id: true } })
      : await prisma.utilisateur.findUnique({ where: { id: donnees.utilisateurId! }, select: { id: true } });
    if (!autre) throw new HttpError(404, "Utilisateur introuvable");
    if (autre.id === req.user!.id) throw new HttpError(400, "Vous ne pouvez pas ecrire a vous-meme");
    const existante = await prisma.conversation.findFirst({
      where: {
        type: "DIRECT",
        AND: [{ membres: { some: { utilisateurId: req.user!.id } } }, { membres: { some: { utilisateurId: autre.id } } }],
      },
    });
    if (existante) return res.json(existante);
    const conversation = await prisma.conversation.create({
      data: { type: "DIRECT", membres: { create: [{ utilisateurId: req.user!.id }, { utilisateurId: autre.id }] } },
    });
    res.status(201).json(conversation);
  } catch (e) {
    next(e);
  }
});

messagerieRoutes.get("/conversations/:id/messages", async (req, res, next) => {
  try {
    const membre = await prisma.conversationMembre.findUnique({
      where: { conversationId_utilisateurId: { conversationId: idSchema.parse(req.params.id), utilisateurId: req.user!.id } },
    });
    if (!membre) throw new HttpError(403, "Acces refuse");
    const messages = await prisma.message.findMany({
      where: { conversationId: idSchema.parse(req.params.id) },
      include: { auteur: { select: { id: true, nom: true } } },
      orderBy: { envoyeLe: "asc" },
      take: 200,
    });
    res.json(messages);
  } catch (e) {
    next(e);
  }
});

messagerieRoutes.post("/conversations/:id/messages", async (req, res, next) => {
  try {
    const conversationId = idSchema.parse(req.params.id);
    const membre = await prisma.conversationMembre.findUnique({
      where: { conversationId_utilisateurId: { conversationId, utilisateurId: req.user!.id } },
    });
    if (!membre) throw new HttpError(403, "Acces refuse");
    const { contenu } = z.object({ contenu: z.string().trim().min(1).max(2000) }).parse(req.body);
    const message = await prisma.message.create({
      data: { conversationId, auteurId: req.user!.id, contenu },
      include: { auteur: { select: { id: true, nom: true } } },
    });
    const autres = await prisma.conversationMembre.findMany({
      where: { conversationId, utilisateurId: { not: req.user!.id } },
    });
    if (autres.length > 0) {
      await prisma.notification.createMany({
        data: autres.map((m) => ({ utilisateurId: m.utilisateurId, titre: "Nouveau message", contenu: contenu.slice(0, 80) })),
      });
    }
    res.status(201).json(message);
  } catch (e) {
    next(e);
  }
});
