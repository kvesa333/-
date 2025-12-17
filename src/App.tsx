import React, { useState, useEffect, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import ruLocale from "@fullcalendar/core/locales/ru";

import {
  Container,
  Typography,
  Box,
  Button,
  ButtonGroup,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  DialogContentText,
} from "@mui/material";

interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end?: string;
}

function App() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [currentView, setCurrentView] = useState<
    "dayGridMonth" | "timeGridWeek" | "timeGridDay"
  >("dayGridMonth");
  const [currentTitle, setCurrentTitle] = useState<string>("");
  const [backgroundUrl, setBackgroundUrl] = useState<string>("");

  // Для создания/редактирования события
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [eventTitle, setEventTitle] = useState("");
  const [selectedRange, setSelectedRange] = useState<{
    start: string;
    end?: string;
  } | null>(null);
  const [editingEventId, setEditingEventId] = useState<string | null>(null); // null = создание, иначе = редактирование

  // Для удаления
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<CalendarEvent | null>(
    null
  );

  const calendarRef = useRef<FullCalendar>(null);

  // Загрузка из localStorage
  useEffect(() => {
    const saved = localStorage.getItem("calendarEvents");
    if (saved) {
      setEvents(JSON.parse(saved));
    }
  }, []);

  // Сохранение в localStorage
  useEffect(() => {
    localStorage.setItem("calendarEvents", JSON.stringify(events));
  }, [events]);

  // Обновление заголовка и фона
  const handleDatesSet = (dateInfo: any) => {
    setCurrentTitle(dateInfo.view.title);

    const currentMonth = dateInfo.view.getCurrentData().currentDate.getMonth();
    let url = "";
    if (currentMonth === 11 || currentMonth <= 1) {
      url =
        "https://images.pexels.com/photos/259620/pexels-photo-259620.jpeg?cs=srgb&dl=pexels-pixabay-259620.jpg&fm=jpg";
    } else if (currentMonth >= 2 && currentMonth <= 4) {
      url =
        "https://media.istockphoto.com/id/487525939/photo/texas-bluebonnet-field-at-sunrise.jpg?s=612x612&w=0&k=20&c=7TVuNZ-1iUohzT0hbYuysa4N6CSG8zsJj4BIW-CoQok=";
    } else if (currentMonth >= 5 && currentMonth <= 7) {
      url =
        "https://thumbs.dreamstime.com/b/landscape-beautiful-lake-tree-foreground-summer-lake-sunny-day-landscape-beautiful-lake-tree-395958529.jpg";
    } else {
      url =
        "https://media.istockphoto.com/id/2166773378/photo/autumn-on-lake-gosau-in-salzkammergut-austria.jpg?s=612x612&w=0&k=20&c=MLZqujxxqGP2wjQaT6zVHhnEgiHQefzLiee5Hudaqx0=";
    }
    setBackgroundUrl(url);
  };

  // Открытие диалога создания
  const handleDateSelect = (selectInfo: any) => {
    setSelectedRange({
      start: selectInfo.startStr,
      end: selectInfo.endStr || undefined,
    });
    setEventTitle("");
    setEditingEventId(null);
    setEditDialogOpen(true);
    selectInfo.view.calendar.unselect();
  };

  // Клик по событию — открытие редактирования
  const handleEventClick = (clickInfo: any) => {
    const event = events.find((e) => e.id === clickInfo.event.id);
    if (event) {
      setEventTitle(event.title);
      setEditingEventId(event.id);
      setSelectedRange({ start: event.start, end: event.end });
      setEditDialogOpen(true);
    }
  };

  // Сохранение (создание или обновление)
  const handleSaveEvent = () => {
    if (!eventTitle.trim() || !selectedRange) return;

    if (editingEventId === null) {
      // Создание нового
      const newEvent: CalendarEvent = {
        id: String(Date.now()),
        title: eventTitle.trim(),
        start: selectedRange.start,
        end: selectedRange.end,
      };
      setEvents((prev) => [...prev, newEvent]);
    } else {
      // Редактирование существующего
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === editingEventId ? { ...ev, title: eventTitle.trim() } : ev
        )
      );
    }

    setEditDialogOpen(false);
    setEventTitle("");
    setSelectedRange(null);
    setEditingEventId(null);
  };

  // Отмена редактирования/создания
  const handleEditCancel = () => {
    setEditDialogOpen(false);
    setEventTitle("");
    setSelectedRange(null);
    setEditingEventId(null);
  };

  // Удаление — открытие подтверждения
  const handleDeleteClick = () => {
    if (editingEventId) {
      const event = events.find((e) => e.id === editingEventId);
      if (event) {
        setEventToDelete(event);
        setDeleteDialogOpen(true);
        setEditDialogOpen(false); // Закрываем редактирование
      }
    }
  };

  // Подтверждение удаления
  const handleDeleteConfirm = () => {
    if (eventToDelete) {
      setEvents((prev) => prev.filter((ev) => ev.id !== eventToDelete.id));
    }
    setDeleteDialogOpen(false);
    setEventToDelete(null);
  };

  // Отмена удаления
  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setEventToDelete(null);
  };

  // Drag/resize — изменение дат
  const handleEventChange = (changeInfo: any) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === changeInfo.event.id
          ? {
              ...ev,
              start: changeInfo.event.startStr,
              end: changeInfo.event.endStr || undefined,
            }
          : ev
      )
    );
  };

  const goToPrev = () => calendarRef.current?.getApi().prev();
  const goToNext = () => calendarRef.current?.getApi().next();
  const goToToday = () => calendarRef.current?.getApi().today();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundImage: `url(${backgroundUrl})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
        position: "relative",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(255, 255, 255, 0.75)",
          backdropFilter: "blur(2px)",
        }}
      />

      <Container maxWidth="lg" sx={{ py: 4, position: "relative", zIndex: 1 }}>
        <Typography variant="h4" align="center" gutterBottom fontWeight="bold">
          Календарь событий
        </Typography>

        <Typography
          variant="h3"
          align="center"
          gutterBottom
          sx={{ my: 4, fontWeight: 500, color: "primary.main" }}
        >
          {currentTitle}
        </Typography>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={3}
          justifyContent="center"
          alignItems="center"
          sx={{ mb: 4 }}
        >
          <ButtonGroup variant="contained" color="primary">
            <Button onClick={goToPrev}>← Назад</Button>
            <Button onClick={goToToday}>Сегодня</Button>
            <Button onClick={goToNext}>Вперёд →</Button>
          </ButtonGroup>

          <ButtonGroup variant="outlined" color="secondary">
            <Button
              variant={
                currentView === "dayGridMonth" ? "contained" : "outlined"
              }
              onClick={() => setCurrentView("dayGridMonth")}
            >
              Месяц
            </Button>
            <Button
              variant={
                currentView === "timeGridWeek" ? "contained" : "outlined"
              }
              onClick={() => setCurrentView("timeGridWeek")}
            >
              Неделя
            </Button>
            <Button
              variant={currentView === "timeGridDay" ? "contained" : "outlined"}
              onClick={() => setCurrentView("timeGridDay")}
            >
              День
            </Button>
          </ButtonGroup>
        </Stack>

        <Box
          sx={{
            bgcolor: "background.paper",
            borderRadius: 2,
            overflow: "hidden",
            boxShadow: 6,
          }}
        >
          <FullCalendar
            key={currentView}
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView={currentView}
            headerToolbar={false}
            locales={[ruLocale]}
            locale="ru"
            events={events}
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
      </Container>

      {/* Диалог создания / редактирования события */}
      <Dialog open={editDialogOpen} onClose={handleEditCancel}>
        <DialogTitle>
          {editingEventId === null ? "Новое событие" : "Редактировать событие"}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Название события"
            fullWidth
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSaveEvent()}
          />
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
            disabled={!eventTitle.trim()}
          >
            {editingEventId === null ? "Создать" : "Сохранить"}
          </Button>
        </DialogActions>
      </Dialog>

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
