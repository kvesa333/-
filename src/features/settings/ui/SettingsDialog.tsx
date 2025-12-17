import React from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import {
  Language,
  ThemeMode,
} from "../../../shared/model/types";

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  onLanguageChange: (language: Language) => void;
  notificationsEnabled: boolean;
  onNotificationsChange: (enabled: boolean) => void;
  themeMode: ThemeMode;
  onThemeModeChange: (mode: ThemeMode) => void;
  userEmail: string;
  onLogout: () => void;
}

export const SettingsDialog: React.FC<SettingsDialogProps> = ({
  open,
  onClose,
  language,
  onLanguageChange,
  notificationsEnabled,
  onNotificationsChange,
  themeMode,
  onThemeModeChange,
  userEmail,
  onLogout,
}) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Настройки</DialogTitle>
      <DialogContent
        sx={{ display: "flex", flexDirection: "column", gap: 3 }}
      >
        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Тема
          </Typography>
          <FormControlLabel
            control={
              <Switch
                checked={themeMode === "dark"}
                onChange={(e) =>
                  onThemeModeChange(e.target.checked ? "dark" : "light")
                }
              />
            }
            label={themeMode === "dark" ? "Тёмная тема" : "Светлая тема"}
          />
        </Box>

        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Язык интерфейса
          </Typography>
          <TextField
            select
            size="small"
            label="Язык"
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            fullWidth
          >
            <MenuItem value="ru">Русский</MenuItem>
            <MenuItem value="en">English</MenuItem>
            <MenuItem value="es">Español</MenuItem>
            <MenuItem value="fr">Français</MenuItem>
            <MenuItem value="de">Deutsch</MenuItem>
            <MenuItem value="it">Italiano</MenuItem>
            <MenuItem value="pt-br">Português (Brasil)</MenuItem>
            <MenuItem value="zh-cn">中文 (简体)</MenuItem>
            <MenuItem value="ja">日本語</MenuItem>
            <MenuItem value="uk">Українська</MenuItem>
            <MenuItem value="pl">Polski</MenuItem>
            <MenuItem value="tr">Türkçe</MenuItem>
          </TextField>
        </Box>

        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Уведомления
          </Typography>
          <FormControlLabel
            control={
              <Switch
                checked={notificationsEnabled}
                onChange={(e) => onNotificationsChange(e.target.checked)}
              />
            }
            label="Включить напоминания о событиях"
          />
          <Typography
            variant="caption"
            color="text.secondary"
            display="block"
          >
            Браузер может запросить дополнительное разрешение на показ
            уведомлений.
          </Typography>
        </Box>

        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Аккаунт
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Вы вошли как <strong>{userEmail}</strong>.
          </Typography>
          <Button
            sx={{ mt: 1 }}
            color="error"
            onClick={() => {
              onLogout();
              onClose();
            }}
          >
            Выйти из системы
          </Button>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Закрыть</Button>
      </DialogActions>
    </Dialog>
  );
};



