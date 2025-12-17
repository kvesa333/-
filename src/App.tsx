import React, { useState, useEffect, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import ruLocale from "@fullcalendar/core/locales/ru";
import esLocale from "@fullcalendar/core/locales/es";
import frLocale from "@fullcalendar/core/locales/fr";
import deLocale from "@fullcalendar/core/locales/de";
import itLocale from "@fullcalendar/core/locales/it";
import ptBrLocale from "@fullcalendar/core/locales/pt-br";
import zhCnLocale from "@fullcalendar/core/locales/zh-cn";
import jaLocale from "@fullcalendar/core/locales/ja";
import ukLocale from "@fullcalendar/core/locales/uk";
import plLocale from "@fullcalendar/core/locales/pl";
import trLocale from "@fullcalendar/core/locales/tr";
import {
  Container,
  Typography,
  Box,
  Button,
  ButtonGroup,
  Stack,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  DialogContentText,
  Chip,
  Paper,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Divider,
  MenuItem,
  Switch,
  Tooltip,
} from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";
import {
  CalendarEvent,
  Category,
  Language,
  Reminder,
  ThemeMode,
  CATEGORY_OPTIONS,
  REMINDER_OPTIONS,
  SUPPORTED_LANGUAGES,
  formatMonthTitle,
  getCategoryColor,
} from "./shared/model/types";
import { AuthScreen } from "./features/auth/ui/AuthScreen";
import { SettingsDialog } from "./features/settings/ui/SettingsDialog";
import {
  ArrowBack,
  ArrowBackOutlined,
  CalendarViewMonthOutlined,
  ChevronLeftOutlined,
  ChevronRightOutlined,
  ViewDayOutlined,
  ViewWeekOutlined,
} from "@mui/icons-material";

interface User {
  id: string;
  email: string;
  name?: string;
  // В демо-проекте пароль хранится в localStorage в открытом виде.
  // В реальном приложении нужен backend и безопасное хранение пароля.
  password: string;
}

function App() {
  // --- Аутентификация ---
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");

  // --- Настройки ---
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [language, setLanguage] = useState<Language>("ru");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");

  // Состояния данных
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [currentView, setCurrentView] = useState<
    "dayGridMonth" | "timeGridWeek" | "timeGridDay"
  >("dayGridMonth");
  const [currentTitle, setCurrentTitle] = useState<string>("");
  const [backgroundUrl, setBackgroundUrl] = useState<string>("");

  // Диалог создания/редактирования
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [eventTitle, setEventTitle] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventCategory, setEventCategory] = useState<Category>("work");
  const [eventReminders, setEventReminders] = useState<Reminder[]>([]);
  const [selectedRange, setSelectedRange] = useState<{
    start: string;
    end?: string;
  } | null>(null);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);

  // Диалог удаления
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<CalendarEvent | null>(
    null
  );

  // Поиск и фильтры
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategories, setActiveCategories] = useState<Category[]>([
    "work",
    "personal",
    "rest",
  ]);
  const [filterStartDate, setFilterStartDate] = useState<string>(""); // YYYY-MM-DD
  const [filterEndDate, setFilterEndDate] = useState<string>(""); // YYYY-MM-DD

  // Напоминания таймеры
  const timersRef = useRef<Record<string, number[]>>({}); // eventId -> timeouts

  const calendarRef = useRef<FullCalendar>(null);

  // Загрузка из localStorage
  useEffect(() => {
    // Пользователь
    try {
      const storedUser = localStorage.getItem("currentUser");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch {
      // ignore
    }

    // Настройки
    try {
      const storedLanguage = localStorage.getItem(
        "calendarLanguage"
      ) as Language | null;
      const storedNotifications = localStorage.getItem(
        "calendarNotificationsEnabled"
      );
      const storedTheme = localStorage.getItem(
        "calendarThemeMode"
      ) as ThemeMode | null;
      if (storedLanguage && SUPPORTED_LANGUAGES.includes(storedLanguage)) {
        setLanguage(storedLanguage);
      }
      if (storedNotifications !== null) {
        setNotificationsEnabled(storedNotifications === "true");
      }
      if (storedTheme === "light" || storedTheme === "dark") {
        setThemeMode(storedTheme);
      }
    } catch {
      // ignore
    }

    const saved = localStorage.getItem("calendarEvents");
    if (saved) {
      setEvents(JSON.parse(saved));
    }
  }, []);

  // Сохранение в localStorage
  useEffect(() => {
    localStorage.setItem("calendarEvents", JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    if (user) {
      localStorage.setItem("currentUser", JSON.stringify(user));
    } else {
      localStorage.removeItem("currentUser");
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem("calendarLanguage", language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem(
      "calendarNotificationsEnabled",
      String(notificationsEnabled)
    );
  }, [notificationsEnabled]);

  useEffect(() => {
    localStorage.setItem("calendarThemeMode", themeMode);
  }, [themeMode]);

  // --- Обработчики аутентификации ---
  const handleRegister = () => {
    if (!authEmail.trim() || !authPassword.trim()) return;
    const email = authEmail.trim().toLowerCase();
    const name = authName.trim() || authEmail.trim();
    try {
      const raw = localStorage.getItem("calendarUsers");
      const users: User[] = raw ? JSON.parse(raw) : [];
      if (users.some((u) => u.email === email)) {
        alert("Пользователь с таким email уже существует");
        return;
      }
      const newUser: User = {
        id: String(Date.now()),
        email,
        name,
        password: authPassword,
      };
      const updated = [...users, newUser];
      localStorage.setItem("calendarUsers", JSON.stringify(updated));
      setUser(newUser);
    } catch {
      alert("Ошибка при регистрации");
    }
  };

  const handleLogin = () => {
    if (!authEmail.trim() || !authPassword.trim()) return;
    const email = authEmail.trim().toLowerCase();
    try {
      const raw = localStorage.getItem("calendarUsers");
      const users: User[] = raw ? JSON.parse(raw) : [];
      const found = users.find(
        (u) => u.email === email && u.password === authPassword
      );
      if (!found) {
        alert("Неверный email или пароль");
        return;
      }
      setUser(found);
    } catch {
      alert("Ошибка при входе");
    }
  };

  const handleLogout = () => {
    setUser(null);
  };

  // Установить заголовок и фон при смене дат
  const handleDatesSet = (dateInfo: any) => {
    const start = dateInfo.view.currentStart as Date;
    setCurrentTitle(formatMonthTitle(start, language));

    const m = start.getMonth(); // 0-11
    let url = "";
    if (m === 11 || m <= 1) {
      url =
        "https://images.pexels.com/photos/259620/pexels-photo-259620.jpeg?auto=compress&cs=tinysrgb&w=1200";
    } else if (m >= 2 && m <= 4) {
      url =
        "https://images.pexels.com/photos/1212600/pexels-photo-1212600.jpeg?auto=compress&cs=tinysrgb&w=1200";
    } else if (m >= 5 && m <= 7) {
      url =
        "https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?auto=compress&cs=tinysrgb&w=1200";
    } else {
      url =
        "https://images.pexels.com/photos/1702238/pexels-photo-1702238.jpeg?auto=compress&cs=tinysrgb&w=1200";
    }
    setBackgroundUrl(url);
  };

  // ВАЖНО: эта функция нужна календарю для выбора диапазона
  const handleDateSelect = (selectInfo: any) => {
    setSelectedRange({
      start: selectInfo.startStr,
      end: selectInfo.endStr || undefined,
    });
    setEventTitle("");
    setEventDescription("");
    setEventCategory("work");
    setEventReminders([]);
    setEditingEventId(null);
    setEditDialogOpen(true);
    selectInfo.view.calendar.unselect();
  };

  const handleEventClick = (clickInfo: any) => {
    const event = events.find((e) => e.id === clickInfo.event.id);
    if (event) {
      setEventTitle(event.title);
      setEventDescription(event.description || "");
      setEventCategory(event.category || "work");
      setEventReminders(event.reminders || []);
      setEditingEventId(event.id);
      setSelectedRange({ start: event.start, end: event.end });
      setEditDialogOpen(true);
    }
  };

  const ensureEndAfterStart = (startISO: string, endISO?: string) => {
    const start = new Date(startISO).getTime();
    if (!endISO) return new Date(start + 60 * 60 * 1000).toISOString(); // +1 час
    const end = new Date(endISO).getTime();
    if (end <= start) return new Date(start + 60 * 60 * 1000).toISOString(); // +1 час
    return endISO;
  };

  const handleSaveEvent = async () => {
    if (!eventTitle.trim() || !selectedRange) return;

    const startISO = selectedRange.start;
    const endISO = ensureEndAfterStart(selectedRange.start, selectedRange.end);

    const base: CalendarEvent = {
      id: editingEventId ?? String(Date.now()),
      title: eventTitle.trim(),
      description: eventDescription.trim(),
      start: startISO,
      end: endISO,
      category: eventCategory,
      color: getCategoryColor(eventCategory),
      reminders: eventReminders,
    };

    if (editingEventId === null) {
      setEvents((prev) => [...prev, base]);
    } else {
      setEvents((prev) =>
        prev.map((ev) => (ev.id === editingEventId ? base : ev))
      );
    }

    // Попросим разрешение на уведомления, если включены напоминания
    if (
      notificationsEnabled &&
      eventReminders.length > 0 &&
      "Notification" in window
    ) {
      try {
        if (Notification.permission === "default") {
          await Notification.requestPermission();
        }
      } catch {}
    }

    setEditDialogOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setEventTitle("");
    setEventDescription("");
    setSelectedRange(null);
    setEditingEventId(null);
    setEventCategory("work");
    setEventReminders([]);
  };

  const handleEditCancel = () => {
    setEditDialogOpen(false);
    resetForm();
  };

  const handleDeleteClick = () => {
    if (editingEventId) {
      const event = events.find((e) => e.id === editingEventId);
      if (event) {
        setEventToDelete(event);
        setDeleteDialogOpen(true);
        setEditDialogOpen(false);
      }
    }
  };

  const handleDeleteConfirm = () => {
    if (eventToDelete) {
      setEvents((prev) => prev.filter((ev) => ev.id !== eventToDelete.id));
      clearEventTimers(eventToDelete.id);
    }
    setDeleteDialogOpen(false);
    setEventToDelete(null);
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setEventToDelete(null);
  };

  const handleEventChange = (changeInfo: any) => {
    const id = changeInfo.event.id;
    const startStr = changeInfo.event.startStr;
    const endStr = changeInfo.event.endStr || undefined;

    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === id
          ? {
              ...ev,
              start: startStr,
              end: endStr,
            }
          : ev
      )
    );
  };

  // Навигация
  const goToPrev = () => calendarRef.current?.getApi().prev();
  const goToNext = () => calendarRef.current?.getApi().next();
  const goToToday = () => calendarRef.current?.getApi().today();

  // Напоминания: очистка и планирование
  const clearEventTimers = (eventId: string) => {
    const timers = timersRef.current[eventId];
    if (timers && timers.length) {
      timers.forEach((t) => clearTimeout(t));
    }
    delete timersRef.current[eventId];
  };

  const scheduleEventReminders = (ev: CalendarEvent) => {
    if (!notificationsEnabled) return;
    clearEventTimers(ev.id);
    if (!ev.reminders || ev.reminders.length === 0) return;

    const startTime = new Date(ev.start).getTime();
    const now = Date.now();

    const timeouts: number[] = [];
    ev.reminders.forEach((r) => {
      const msBefore = REMINDER_OPTIONS.find((o) => o.value === r)?.ms || 0;
      const triggerAt = startTime - msBefore;
      const delay = triggerAt - now;
      if (delay > 0) {
        const tid = window.setTimeout(() => {
          if (
            "Notification" in window &&
            Notification.permission === "granted"
          ) {
            new Notification("Напоминание о событии", {
              body: `${ev.title} — ${new Date(ev.start).toLocaleString(
                "ru-RU"
              )}`,
            });
          } else {
            // fallback: можно заменить на Snackbar/alert
            console.log(
              "Напоминание:",
              ev.title,
              new Date(ev.start).toLocaleString("ru-RU")
            );
          }
        }, delay);
        timeouts.push(tid);
      }
    });

    if (timeouts.length) {
      timersRef.current[ev.id] = timeouts;
    }
  };

  // Перепланировать таймеры при изменении списка событий
  useEffect(() => {
    // очистим все
    Object.keys(timersRef.current).forEach((id) => clearEventTimers(id));
    // запланируем заново только будущие
    events.forEach((ev) => {
      if (new Date(ev.start).getTime() > Date.now()) {
        scheduleEventReminders(ev);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, notificationsEnabled]);

  // Фильтрация и поиск
  const filteredEvents = events.filter((ev) => {
    // Поиск по названию
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      if (!ev.title.toLowerCase().includes(q)) return false;
    }
    // Фильтр по категории
    if (activeCategories.length && !activeCategories.includes(ev.category))
      return false;

    // Фильтр по дате
    if (filterStartDate) {
      const startFilterTs = new Date(filterStartDate + "T00:00:00").getTime();
      const evStartTs = new Date(ev.start).getTime();
      if (evStartTs < startFilterTs) return false;
    }
    if (filterEndDate) {
      const endFilterTs = new Date(filterEndDate + "T23:59:59").getTime();
      const evStartTs = new Date(ev.start).getTime();
      if (evStartTs > endFilterTs) return false;
    }

    return true;
  });

  // UI выбора категорий
  const toggleCategory = (cat: Category) => {
    setActiveCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  // UI выбора напоминаний
  const toggleReminder = (rem: Reminder) => {
    setEventReminders((prev) =>
      prev.includes(rem) ? prev.filter((r) => r !== rem) : [...prev, rem]
    );
  };

  // Преобразовать события для FullCalendar
  const fcEvents = filteredEvents.map((e) => ({
    ...e,
    backgroundColor: e.color || getCategoryColor(e.category),
    borderColor: e.color || getCategoryColor(e.category),
  }));

  // --- Экран аутентификации ---
  if (!user) {
    return (
      <AuthScreen
        themeMode={themeMode}
        authMode={authMode}
        authEmail={authEmail}
        authPassword={authPassword}
        authName={authName}
        setAuthEmail={setAuthEmail}
        setAuthPassword={setAuthPassword}
        setAuthName={setAuthName}
        setAuthMode={setAuthMode}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    );
  }

  // --- Основной экран календаря ---
  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundImage:
          themeMode === "light"
            ? "linear-gradient(135deg, #e0f2fe 0%, #f5e9ff 35%, #ffe4f0 70%, #fff7ed 100%)"
            : "linear-gradient(135deg, #020617 0%, #020617 40%, #0b1120 80%, #020617 100%)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
        position: "relative",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundColor:
            themeMode === "light"
              ? "rgba(248, 250, 252, 0.78)"
              : "rgba(15, 23, 42, 0.85)",
          backdropFilter: "blur(10px)",
        }}
      />
      <Container
        maxWidth="lg"
        sx={{
          py: 4,
          position: "relative",
          zIndex: 1,
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ mb: 1 }}
        >
          <Box>
            <Typography variant="body2" color="text.secondary">
              {user.name || user.email}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center">
            <Button size="small" onClick={handleLogout}>
              Выйти
            </Button>
            <IconButton
              color="primary"
              onClick={() => setSettingsOpen(true)}
              aria-label="Настройки"
            >
              <SettingsIcon />
            </IconButton>
          </Stack>
        </Stack>

        {/* Панель управления: навигация и переключение вида */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={3}
          gap={2}
        >
          <ButtonGroup size="small" variant="outlined" disableElevation>
            <Tooltip title="Назад">
              <Button onClick={goToPrev}>
                <ChevronLeftOutlined fontSize="small" />
              </Button>
            </Tooltip>
            <Button onClick={goToToday}>Сегодня</Button>
            <Tooltip title="Вперёд">
              <Button onClick={goToNext}>
                <ChevronRightOutlined fontSize="small" />
              </Button>
            </Tooltip>
          </ButtonGroup>
          <Box
            width={1}
            borderRadius={4}
            sx={{
              backgroundImage: `url(${backgroundUrl})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <Box
              borderRadius={4}
              sx={{
                minHeight: "100px",
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
                height: "100%",
                backdropFilter: "blur(5px)",
              }}
            >
              <Typography
                variant="h6"
                align="center"
                gutterBottom
                sx={{
                  mb: 0,
                  px: 1,
                  minWidth: "200px",
                  textTransform: "capitalize",
                  borderRadius: "8px 8px 0 0",
                  bgcolor:
                    themeMode === "light"
                      ? "rgba(248, 246, 251, 1)"
                      : "rgba(15, 23, 42, 0.85)",
                }}
              >
                {currentTitle}
              </Typography>
            </Box>
          </Box>

          <ButtonGroup disableElevation size="small" variant="outlined">
            <Tooltip title="Месяц">
              <Button
                variant={
                  currentView === "dayGridMonth" ? "contained" : "outlined"
                }
                onClick={() => setCurrentView("dayGridMonth")}
              >
                <CalendarViewMonthOutlined fontSize="small" />
              </Button>
            </Tooltip>
            <Tooltip title="Неделя">
              <Button
                variant={
                  currentView === "timeGridWeek" ? "contained" : "outlined"
                }
                onClick={() => setCurrentView("timeGridWeek")}
              >
                <ViewWeekOutlined fontSize="small" />
              </Button>
            </Tooltip>
            <Tooltip title="День">
              <Button
                variant={
                  currentView === "timeGridDay" ? "contained" : "outlined"
                }
                onClick={() => setCurrentView("timeGridDay")}
              >
                <ViewDayOutlined fontSize="small" />
              </Button>
            </Tooltip>
          </ButtonGroup>
        </Box>

        {/* Поиск и фильтры */}
        <Paper
          sx={{
            p: 2.5,
            mb: 3,
            borderRadius: 3,
            bgcolor:
              themeMode === "light"
                ? "rgba(255,255,255,0.9)"
                : "rgba(15,23,42,0.9)",
            boxShadow:
              themeMode === "light"
                ? "0 14px 35px rgba(15, 23, 42, 0.12)"
                : "0 18px 40px rgba(15, 23, 42, 0.7)",
          }}
        >
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            alignItems="center"
          >
            <TextField
              label="Поиск по названию"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              size="small"
              fullWidth
            />
            <TextField
              label="С даты"
              type="date"
              value={filterStartDate}
              onChange={(e) => setFilterStartDate(e.target.value)}
              size="small"
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="По дату"
              type="date"
              value={filterEndDate}
              onChange={(e) => setFilterEndDate(e.target.value)}
              size="small"
              InputLabelProps={{ shrink: true }}
            />
          </Stack>
          <Divider sx={{ my: 2 }} />
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {CATEGORY_OPTIONS.map((c) => {
              const active = activeCategories.includes(c.value);
              return (
                <Chip
                  key={c.value}
                  label={c.label}
                  onClick={() => toggleCategory(c.value)}
                  variant={active ? "filled" : "outlined"}
                  sx={{
                    backgroundColor: active ? c.color : "transparent",
                    color: active ? "#fff" : "inherit",
                  }}
                />
              );
            })}
          </Stack>
        </Paper>

        {/* Календарь */}
        <Box
          sx={{
            bgcolor:
              themeMode === "light"
                ? "rgba(255,255,255,0.95)"
                : "rgba(15,23,42,0.96)",
            borderRadius: 3,
            overflow: "hidden",
            boxShadow:
              themeMode === "light"
                ? "0 20px 55px rgba(15, 23, 42, 0.16)"
                : "0 24px 60px rgba(15, 23, 42, 0.85)",
            border:
              themeMode === "light"
                ? "1px solid rgba(148, 163, 184, 0.25)"
                : "1px solid rgba(148, 163, 184, 0.55)",
          }}
        >
          <FullCalendar
            key={currentView}
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView={currentView}
            headerToolbar={false}
            locales={[
              ruLocale,
              esLocale,
              frLocale,
              deLocale,
              itLocale,
              ptBrLocale,
              zhCnLocale,
              jaLocale,
              ukLocale,
              plLocale,
              trLocale,
            ]}
            locale={language}
            events={fcEvents}
            editable={true}
            selectable={true}
            selectMirror={true}
            dayMaxEvents={true}
            weekends={true}
            height="auto"
            select={handleDateSelect}
            eventClick={handleEventClick}
            eventChange={handleEventChange}
            datesSet={handleDatesSet}
          />
        </Box>

        {/* Статистика */}
        <Paper
          sx={{
            mt: 3,
            p: 2,
            textAlign: "center",
            borderRadius: 3,
            bgcolor:
              themeMode === "light"
                ? "rgba(255,255,255,0.9)"
                : "rgba(15,23,42,0.9)",
            boxShadow:
              themeMode === "light"
                ? "0 10px 25px rgba(15, 23, 42, 0.10)"
                : "0 16px 35px rgba(15, 23, 42, 0.8)",
          }}
        >
          <Typography variant="body2" color="textSecondary">
            Всего событий: <strong>{events.length}</strong>. Показано:{" "}
            <strong>{filteredEvents.length}</strong>.
          </Typography>
        </Paper>
      </Container>

      {/* Диалог создания / редактирования */}
      <Dialog
        open={editDialogOpen}
        onClose={handleEditCancel}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {editingEventId === null ? "Новое событие" : "Редактировать событие"}
        </DialogTitle>
        <DialogContent
          sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}
        >
          <TextField
            autoFocus
            label="Название события"
            fullWidth
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSaveEvent()}
          />
          <TextField
            label="Описание"
            fullWidth
            multiline
            rows={3}
            value={eventDescription}
            onChange={(e) => setEventDescription(e.target.value)}
          />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="Начало"
              type="datetime-local"
              value={
                selectedRange?.start ? selectedRange.start.slice(0, 16) : ""
              }
              onChange={(e) =>
                setSelectedRange((prev) => ({
                  start: new Date(e.target.value).toISOString(),
                  end: prev?.end,
                }))
              }
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <TextField
              label="Окончание"
              type="datetime-local"
              value={selectedRange?.end ? selectedRange.end.slice(0, 16) : ""}
              onChange={(e) =>
                setSelectedRange((prev) => ({
                  start: prev?.start || new Date().toISOString(),
                  end: new Date(e.target.value).toISOString(),
                }))
              }
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
          </Stack>

          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Категория
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {CATEGORY_OPTIONS.map((c) => (
                <Chip
                  key={c.value}
                  label={c.label}
                  onClick={() => setEventCategory(c.value)}
                  variant={eventCategory === c.value ? "filled" : "outlined"}
                  sx={{
                    backgroundColor:
                      eventCategory === c.value ? c.color : "transparent",
                    color: eventCategory === c.value ? "#fff" : "inherit",
                  }}
                />
              ))}
            </Stack>
          </Box>

          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Уведомления
            </Typography>
            <FormGroup row>
              {REMINDER_OPTIONS.map((r) => (
                <FormControlLabel
                  key={r.value}
                  control={
                    <Checkbox
                      checked={eventReminders.includes(r.value)}
                      onChange={() => toggleReminder(r.value)}
                    />
                  }
                  label={r.label}
                />
              ))}
            </FormGroup>
            <Typography variant="caption" color="text.secondary">
              Уведомления работают в активной вкладке. Для фоновых уведомлений
              потребуется Service Worker.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          {editingEventId !== null && (
            <Button onClick={handleDeleteClick} color="error">
              Удалить
            </Button>
          )}
          <Box sx={{ flex: "1 1 auto" }} />
          <Button onClick={handleEditCancel}>Отмена</Button>
          <Button
            onClick={handleSaveEvent}
            variant="contained"
            disabled={!eventTitle.trim() || !selectedRange?.start}
          >
            {editingEventId === null ? "Создать" : "Сохранить"}
          </Button>
        </DialogActions>
      </Dialog>

      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        language={language}
        onLanguageChange={setLanguage}
        notificationsEnabled={notificationsEnabled}
        onNotificationsChange={setNotificationsEnabled}
        themeMode={themeMode}
        onThemeModeChange={setThemeMode}
        userEmail={user.email}
        onLogout={handleLogout}
      />

      {/* Диалог подтверждения удаления */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel}>
        <DialogTitle>Удалить событие?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Вы уверены, что хотите удалить событие "
            <strong>{eventToDelete?.title}</strong>"?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>Отмена</Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
          >
            Удалить
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default App;
