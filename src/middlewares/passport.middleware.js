import passport from "passport";

const strategyResponses = {
  register: {
    failureStatus: 400,
    failureMessage: "Faltan campos obligatorios",
    errorMessage: "No se pudo registrar el usuario"
  },
  login: {
    failureStatus: 401,
    failureMessage: "Credenciales inválidas",
    errorMessage: "No se pudo iniciar sesión"
  },
  current: {
    failureStatus: 401,
    failureMessage: "No autenticado",
    errorMessage: "No se pudo verificar la autenticación"
  }
};

export function authenticate(strategyName) {
  const responses = strategyResponses[strategyName];

  if (!responses) {
    throw new Error(
      `No hay respuestas configuradas para la estrategia: ${strategyName}`
    );
  }

  return (req, res, next) => {
    return passport.authenticate(
      strategyName,
      { session: false },
      (error, user, info) => {
        if (error) {
          if ([400, 401, 409].includes(error.statusCode)) {
            return res.status(error.statusCode).json({
              status: "error",
              message: error.message
            });
          }

          console.error(responses.errorMessage, error.message);

          return res.status(500).json({
            status: "error",
            message: responses.errorMessage
          });
        }

        if (!user) {
          return res.status(responses.failureStatus).json({
            status: "error",
            message: responses.failureMessage
          });
        }

        req.user = user;

        return next();
      }
    )(req, res, next);
  };
}