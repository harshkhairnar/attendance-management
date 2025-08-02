"use client";
import React, { useState, useEffect } from "react";
import { Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography, MenuItem, Select, InputLabel, FormControl } from "@mui/material";
import jsPDF from "jspdf";
import "jspdf-autotable";

export default function StudentPDFPage() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [selectedStudent, setSelectedStudent] = useState("");

  useEffect(() => {
    const data = localStorage.getItem("students");
    if (data) setStudents(JSON.parse(data));
    const att = localStorage.getItem("attendance");
    if (att) setAttendance(JSON.parse(att));
  }, []);

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const handleDownloadPDF = () => {
    if (!selectedStudent) return;
    const student = students.find(s => s.id === selectedStudent);
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Student Attendance Report", 14, 16);
    doc.setFontSize(12);
    doc.text(`Name: ${student.name}`, 14, 28);
    doc.text(`Roll No: ${student.rollNo}`, 14, 36);

    let tableData = [];
    let tableColumns = ["Year", "Month", "Present Days"];
    for (let year of [2024, 2025, 2026]) {
      for (let m = 0; m < 12; m++) {
        const key = `${student.id}_${year}_${m}`;
        const days = attendance[key] || [];
        tableData.push([year, months[m], days.length]);
      }
    }
    doc.autoTable({ head: [tableColumns], body: tableData, startY: 44 });
    doc.save(`${student.name}_attendance.pdf`);
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Download Student Attendance PDF</Typography>
      <FormControl sx={{ minWidth: 200, mb: 2 }}>
        <InputLabel>Student</InputLabel>
        <Select
          value={selectedStudent}
          label="Student"
          onChange={e => setSelectedStudent(e.target.value)}
        >
          {students.map(s => (
            <MenuItem key={s.id} value={s.id}>{s.name} ({s.rollNo})</MenuItem>
          ))}
        </Select>
      </FormControl>
      <Button variant="contained" onClick={handleDownloadPDF} disabled={!selectedStudent}>
        Download PDF
      </Button>
    </Box>
  );
}
