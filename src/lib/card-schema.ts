import { z } from "zod";
import { CURRENT_YEAR, FIRST_JOIN_YEAR, MAX_ARTISTS, SIGNS, TIMES } from "./constants";

const side = z.object({
  cityId: z.number().int().positive(),
  age: z.number().int().min(18).max(99),
  sign: z.enum(SIGNS),
  time: z.enum(TIMES).nullable(),
  joined: z.number().int().min(FIRST_JOIN_YEAR).max(CURRENT_YEAR).nullable(),
  joinedMonth: z.number().int().min(1).max(12).nullable(),
});

const text = (max: number) =>
  z.string().trim().max(max).transform((s) => s || null).nullable();

export const cardInput = z.object({
  self: side,
  twin: side,
  connection: text(160),
  giftSong: text(160),
  nickname: text(40),
  contact: text(120),
  publicBoard: z.boolean(),
  nearTwins: z.boolean(),
  over18: z.literal(true),
  viaScreenshot: z.boolean().optional(),
  artists: z.array(z.object({
    id: z.number().int().positive(),
    name: z.string().trim().min(1).max(120),
    picture: z.string().url().max(400).nullable(),
  })).max(MAX_ARTISTS),
});

export type CardInput = z.infer<typeof cardInput>;
