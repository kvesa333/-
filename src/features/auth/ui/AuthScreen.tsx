import React from "react";
import {
  Box,
  Container,
  Card,
  CardContent,
  CardActions,
  Typography,
  TextField,
  Stack,
  Button,
} from "@mui/material";
import { ThemeMode } from "../../../shared/model/types";

interface AuthScreenProps {
  themeMode: ThemeMode;
  authMode: "login" | "register";
  authEmail: string;
  authPassword: string;
  authName: string;
  setAuthEmail: (value: string) => void;
  setAuthPassword: (value: string) => void;
  setAuthName: (value: string) => void;
  setAuthMode: (mode: "login" | "register") => void;
  onLogin: () => void;
  onRegister: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  themeMode,
  authMode,
  authEmail,
  authPassword,
  authName,
  setAuthEmail,
  setAuthPassword,
  setAuthName,
  setAuthMode,
  onLogin,
  onRegister,
}) => {
  const isLogin = authMode === "login";

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          themeMode === "light"
            ? "radial-gradient(circle at top, #e3f2fd 0, #f8f9ff 45%, #f3e5f5 100%)"
            : "radial-gradient(circle at top, #020617 0, #020617 40%, #111827 100%)",
      }}
    >
      <Container maxWidth="sm">
        <Card
          elevation={8}
          sx={{
            borderRadius: 4,
            overflow: "hidden",
            bgcolor:
              themeMode === "light"
                ? "rgba(255,255,255,0.9)"
                : "rgba(15,23,42,0.92)",
            backdropFilter: "blur(16px)",
            boxShadow: "0 18px 45px rgba(15, 23, 42, 0.6)",
            border:
              themeMode === "light"
                ? "1px solid rgba(148, 163, 184, 0.25)"
                : "1px solid rgba(148, 163, 184, 0.45)",
          }}
        >
          <CardContent>
            <Typography variant="h5" align="center" gutterBottom>
              Календарь событий
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              align="center"
              sx={{ mb: 3 }}
            >
              {isLogin
                ? "Войдите в систему, чтобы управлять своими событиями."
                : "Зарегистрируйтесь, чтобы начать пользоваться календарём."}
            </Typography>

            <Stack spacing={2}>
              <TextField
                label="Email"
                type="email"
                fullWidth
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
              />
              {!isLogin && (
                <TextField
                  label="Имя (необязательно)"
                  fullWidth
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                />
              )}
              <TextField
                label="Пароль"
                type="password"
                fullWidth
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
              />
            </Stack>
          </CardContent>
          <CardActions
            sx={{
              px: 3,
              pb: 3,
              display: "flex",
              flexDirection: "column",
              alignItems: "stretch",
              gap: 1,
            }}
          >
            <Button
              variant="contained"
              fullWidth
              onClick={isLogin ? onLogin : onRegister}
              disabled={!authEmail.trim() || !authPassword.trim()}
            >
              {isLogin ? "Войти" : "Зарегистрироваться"}
            </Button>
            <Button
              variant="text"
              size="small"
              onClick={() => setAuthMode(isLogin ? "register" : "login")}
            >
              {isLogin
                ? "Нет аккаунта? Зарегистрироваться"
                : "Уже есть аккаунт? Войти"}
            </Button>
          </CardActions>
        </Card>
      </Container>
    </Box>
  );
};
