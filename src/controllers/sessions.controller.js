import { env } from "../config/config.js";
import { generateToken } from "../utils/jwt.js";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: env.NODE_ENV === "production",
  path: "/"
};

export function getSessionStatus(req, res) {
  return res.status(200).json({
    status: "success",
    message: "Recurso de sesiones disponible."
  });
}

export function register(req, res) {
  const { id, first_name, last_name, email, role } = req.user;

  return res.status(201).json({
    status: "success",
    payload: {
      id,
      first_name,
      last_name,
      email,
      role
    }
  });
}

export function login(req, res) {
  try {
    const token = generateToken(req.user);

    res.cookie("currentUser", token, {
      ...cookieOptions,
      maxAge: 3600000
    });

    return res.status(200).json({
      status: "success",
      message: "Login correcto"
    });
  } catch (error) {
    console.error("No se pudo iniciar sesión", error.message);

    return res.status(500).json({
      status: "error",
      message: "No se pudo iniciar sesión"
    });
  }
}

export function current(req, res) {
  const { id, email, role } = req.user;

  return res.status(200).json({
    status: "success",
    payload: {
      id,
      email,
      role
    }
  });
}

export function logout(req, res) {
  res.clearCookie("currentUser", cookieOptions);

  return res.status(200).json({
    status: "success",
    message: "Sesión cerrada"
  });
}