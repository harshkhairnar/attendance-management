"use client";
import React, { useState, useEffect } from "react";
import { Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography, IconButton, TextField } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { supabase } from "../../utils/supabaseClient";

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export default function AttendancePage() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    today.setHours(0,0,0,0);
    return today;
  });

  // Fetch students from Supabase
  useEffect(() => {
    const fetchStudents = async () => {
      const { data, error } = await supabase.from("students").select("id, name, roll_no").order("roll_no", { ascending: true });
      if (!error) setStudents(data || []);
    };
    fetchStudents();
  }, []);

  // Fetch attendance for selected date from Supabase
  useEffect(() => {
    const fetchAttendance = async () => {
      const { data, error } = await supabase
        .from("attendance")
        .select("id, student_id, present, date")
        .eq("date", selectedDate.toISOString().slice(0, 10));
      if (!error) {
        // Map: { student_id: present }
        const attMap = {};
        (data || []).forEach(row => {
          attMap[row.student_id] = row.present;
        });
        setAttendance(attMap);
      }
    };
    fetchAttendance();
  }, [selectedDate, students]);

  const handleMarkAttendance = async (studentId, present) => {
    const dateStr = selectedDate.toISOString().slice(0, 10);
    // Upsert attendance for this student/date
    const { error } = await supabase.from("attendance").upsert([
      { student_id: studentId, date: dateStr, present }
    ], { onConflict: ["student_id", "date"] });
    if (!error) {
      setAttendance({ ...attendance, [studentId]: present });
    }
  };

  const goToPrevDay = () => {
    setSelectedDate(prev => {
      const d = new Date(prev);
      d.setDate(d.getDate() - 1);
      return d;
    });
  };
  const goToNextDay = () => {
    setSelectedDate(prev => {
      const d = new Date(prev);
      d.setDate(d.getDate() + 1);
      return d;
    });
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Mark Attendance</Typography>
      <Box className="attendance-date-controls">
        <IconButton onClick={goToPrevDay}><ArrowBackIcon /></IconButton>
        <TextField
          type="date"
          value={selectedDate.toISOString().slice(0,10)}
          onChange={e => setSelectedDate(new Date(e.target.value))}
          size="small"
        />
        <IconButton onClick={goToNextDay}><ArrowForwardIcon /></IconButton>
      </Box>
      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Table className="attendance-table">
          <TableHead>
            <TableRow>
              <TableCell>Student Name</TableCell>
              <TableCell>Roll No</TableCell>
              <TableCell>Present</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {students.map(student => {
              const present = !!attendance[student.id];
              return (
                <TableRow key={student.id}>
                  <TableCell>{student.name}</TableCell>
                  <TableCell>{student.roll_no}</TableCell>
                  <TableCell>
                    <Button
                      variant={present ? "contained" : "outlined"}
                      color={present ? "primary" : "inherit"}
                      onClick={() => handleMarkAttendance(student.id, !present)}
                    >
                      {present ? "Present" : "Absent"}
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
