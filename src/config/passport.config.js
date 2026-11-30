import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as JwtStrategy } from "passport-jwt";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";

import { env } from "./config.js";
import * as usersRepository from "../repositories/users.repository.js";
import { hashPassword, comparePassword } from "../utils/hash.js";

export function configurePassport() {
  configureRegisterStrategy();
  configureLoginStrategy();
  configureCurrentStrategy();

  if (env.GOOGLE_ENABLED) {
    configureGoogleStrategy();
  }
}

function configureRegisterStrategy() {
  passport.use(
    "register",
    new LocalStrategy(
      {
        usernameField: "email",
        passwordField: "password",
        passReqToCallback: true
      },
      async (req, email, password, done) => {
        try {
          const data = req.body;

          if (!data || typeof data !== "object" || Array.isArray(data)) {
            throw createError("El body debe ser un objeto JSON", 400);
          }

          const requiredFields = [
            "first_name",
            "last_name",
            "email",
            "password"
          ];

          const missingFields = requiredFields.filter((field) => {
            const value = data[field];

            return (
              value === undefined ||
              value === null ||
              (typeof value === "string" && value.trim() === "")
            );
          });

          if (missingFields.length > 0) {
            throw createError(
              `Faltan campos obligatorios: ${missingFields.join(", ")}`,
              400
            );
          }

          for (const field of requiredFields) {
            if (typeof data[field] !== "string") {
              throw createError(
                `El campo ${field} debe ser un texto`,
                400
              );
            }
          }

          const firstName = data.first_name.trim();
          const lastName = data.last_name.trim();
          const normalizedEmail = data.email.trim().toLowerCase();
          const plainPassword = data.password;

          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

          if (!emailPattern.test(normalizedEmail)) {
            throw createError(
              "El email tiene un formato inválido",
              400
            );
          }

          if ([...plainPassword].length < 8) {
            throw createError(
              "La contraseña debe tener al menos 8 caracteres",
              400
            );
          }

          if (Buffer.byteLength(plainPassword, "utf8") > 72) {
            throw createError(
              "La contraseña no puede superar los 72 bytes en UTF-8",
              400
            );
          }

          const existingUser =
            await usersRepository.getByEmail(normalizedEmail);

          if (existingUser) {
            throw createError("El email ya está registrado", 409);
          }

          const hashedPassword = await hashPassword(plainPassword);

          let user;

          try {
            user = await usersRepository.create({
              first_name: firstName,
              last_name: lastName,
              email: normalizedEmail,
              password: hashedPassword,
              role: "user"
            });
          } catch (error) {
            if (error.code === 11000) {
              throw createError("El email ya está registrado", 409);
            }

            throw error;
          }

          return done(null, {
            id: user._id.toString(),
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            role: user.role
          });
        } catch (error) {
          return done(error);
        }
      }
    )
  );
}

function configureLoginStrategy() {
  passport.use(
    "login",
    new LocalStrategy(
      {
        usernameField: "email",
        passwordField: "password",
        passReqToCallback: true
      },
      async (req, email, password, done) => {
        try {
          const data = req.body;

          if (!data || typeof data !== "object" || Array.isArray(data)) {
            return invalidCredentials(done);
          }

          if (
            typeof data.email !== "string" ||
            typeof data.password !== "string"
          ) {
            return invalidCredentials(done);
          }

          const normalizedEmail = data.email.trim().toLowerCase();
          const plainPassword = data.password;

          if (
            !normalizedEmail ||
            !plainPassword.trim() ||
            Buffer.byteLength(plainPassword, "utf8") > 72
          ) {
            return invalidCredentials(done);
          }

          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

          if (!emailPattern.test(normalizedEmail)) {
            return invalidCredentials(done);
          }

          const user =
            await usersRepository.getByEmailWithPassword(normalizedEmail);

          if (
            !user ||
            typeof user.password !== "string" ||
            !user.password
          ) {
            return invalidCredentials(done);
          }

          const passwordMatches = await comparePassword(
            plainPassword,
            user.password
          );

          if (!passwordMatches) {
            return invalidCredentials(done);
          }

          return done(null, getAuthUser(user));
        } catch (error) {
          return done(error);
        }
      }
    )
  );
}

function configureCurrentStrategy() {
  passport.use(
    "current",
    new JwtStrategy(
      {
        jwtFromRequest: extractTokenFromCookie,
        secretOrKey: env.JWT_SECRET,
        algorithms: ["HS256"],
        ignoreExpiration: false
      },
      (payload, done) => {
        if (
          !payload ||
          typeof payload !== "object" ||
          typeof payload.id !== "string" ||
          !payload.id ||
          typeof payload.email !== "string" ||
          !payload.email ||
          !["user", "organizer", "admin"].includes(payload.role) ||
          !Number.isInteger(payload.exp)
        ) {
          return done(null, false, {
            message: "No autenticado"
          });
        }

        return done(null, {
          id: payload.id,
          email: payload.email,
          role: payload.role
        });
      }
    )
  );
}

function configureGoogleStrategy() {
  passport.use(
    "google",
    new GoogleStrategy(
      {
        clientID: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        callbackURL: env.GOOGLE_CALLBACK_URL
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          if (
            profile?.provider !== "google" ||
            typeof profile.id !== "string" ||
            !profile.id.trim()
          ) {
            return done(null, false);
          }

          const googleId = profile.id;

          const existingGoogleUser =
            await usersRepository.getByGoogleId(googleId);

          if (existingGoogleUser) {
            return done(null, getAuthUser(existingGoogleUser));
          }

          const verifiedEmail = Array.isArray(profile.emails)
            ? profile.emails.find(
                (entry) =>
                  entry?.verified === true &&
                  typeof entry.value === "string"
              )
            : undefined;

          if (!verifiedEmail) {
            return done(null, false);
          }

          const normalizedEmail =
            verifiedEmail.value.trim().toLowerCase();

          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

          if (!emailPattern.test(normalizedEmail)) {
            return done(null, false);
          }

          const existingEmailUser =
            await usersRepository.getByEmail(normalizedEmail);

          if (existingEmailUser) {
            throw createError(
              "Este email ya tiene una cuenta. Iniciá sesión con su método original.",
              409
            );
          }

          const firstName =
            typeof profile.name?.givenName === "string"
              ? profile.name.givenName.trim()
              : "";

          const lastName =
            typeof profile.name?.familyName === "string"
              ? profile.name.familyName.trim()
              : "";

          let user;

          try {
            user = await usersRepository.create({
              first_name: firstName,
              last_name: lastName,
              email: normalizedEmail,
              googleId,
              role: "user"
            });
          } catch (error) {
            if (error.code !== 11000) {
              throw error;
            }

            // Otra solicitud pudo crear esta cuenta al mismo tiempo.
            const concurrentUser =
              await usersRepository.getByGoogleId(googleId);

            if (concurrentUser) {
              return done(null, getAuthUser(concurrentUser));
            }

            throw createError(
              "Este email ya tiene una cuenta. Iniciá sesión con su método original.",
              409
            );
          }

          return done(null, getAuthUser(user));
        } catch (error) {
          return done(error);
        }
      }
    )
  );
}

function getAuthUser(user) {
  return {
    id: user._id.toString(),
    email: user.email,
    role: user.role
  };
}

function extractTokenFromCookie(req) {
  const token = req?.cookies?.currentUser;

  if (typeof token !== "string" || !token) {
    return null;
  }

  return token;
}

function invalidCredentials(done) {
  return done(null, false, {
    message: "Credenciales inválidas"
  });
}

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;

  return error;
}