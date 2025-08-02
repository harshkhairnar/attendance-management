"use client";
import React, { useState, useEffect } from "react";
import { Box, Button, MenuItem, Select, InputLabel, FormControl, Typography, Paper, TextField } from "@mui/material";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { supabase } from "../../utils/supabaseClient";

export default function ChargesPage() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [selectedStudent, setSelectedStudent] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [presentDays, setPresentDays] = useState(0);
  const [chargePerDay, setChargePerDay] = useState(""); // Editable charge per day

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Fetch students from Supabase
  useEffect(() => {
    const fetchStudents = async () => {
      const { data, error } = await supabase.from("students").select("id, name, roll_no").order("roll_no", { ascending: true });
      if (!error) setStudents(data || []);
    };
    fetchStudents();
  }, []);

  // Fetch attendance for selected student/month/year from Supabase
  useEffect(() => {
    const fetchAttendance = async () => {
      if (!selectedStudent) {
        setPresentDays(0);
        return;
      }
      const monthStr = (selectedMonth + 1).toString().padStart(2, '0');
      const startDate = `${selectedYear}-${monthStr}-01`;
      const endDate = `${selectedYear}-${monthStr}-${new Date(selectedYear, selectedMonth + 1, 0).getDate()}`;
      const { data, error } = await supabase
        .from("attendance")
        .select("date, present")
        .eq("student_id", selectedStudent)
        .gte("date", startDate)
        .lte("date", endDate);
      if (!error && data) {
        const presentCount = data.filter(row => row.present).length;
        setPresentDays(presentCount);
      } else {
        setPresentDays(0);
      }
    };
    fetchAttendance();
  }, [selectedStudent, selectedMonth, selectedYear]);

  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const numericChargePerDay = parseFloat(chargePerDay) || 0;
  const totalCharge = presentDays * numericChargePerDay;

  const handleDownloadBill = () => {
    if (!selectedStudent) return;
    const student = students.find(s => s.id === selectedStudent);
    const doc = new jsPDF();
    // Draw border
    doc.setDrawColor(100);
    doc.setLineWidth(0.5);
    doc.rect(10, 10, 190, 277, 'S');

    // Title
    doc.setFontSize(20);
    doc.setTextColor(40, 40, 120);
    doc.text("Student Charges Bill", 105, 24, { align: "center" });

    // Section: Student Info
    doc.setFontSize(12);
    doc.setTextColor(0,0,0);
    doc.text("Student Information", 14, 38);
    doc.setFontSize(11);
    doc.text(`Name: ${student.name}`, 14, 46);
    doc.text(`Roll No: ${student.rollNo}`, 14, 54);
    doc.text(`Month: ${months[selectedMonth]} ${selectedYear}`, 14, 62);

    // Section: Charges Info
    doc.setFontSize(12);
    doc.text("Charges Summary", 14, 76);
    autoTable(doc, {
      head: [["Description", "Value"]],
      body: [
        ["Charge per Day", `${numericChargePerDay.toLocaleString()} Rs`],
        ["Present Days", `${presentDays} / ${daysInMonth}`],
        ["Attendance Charges", `${numericChargePerDay.toLocaleString()} x ${presentDays} = ${totalCharge.toLocaleString()} Rs`],
      ],
      startY: 82,
      theme: 'grid',
      headStyles: { fillColor: [40, 40, 120], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 11, cellPadding: 3 },
      margin: { left: 14, right: 14 }
    });

    // Total
    doc.setFontSize(13);
    doc.setTextColor(0, 100, 0);
    doc.text(`Total Charge: ${totalCharge.toLocaleString()} Rs` , 14, doc.lastAutoTable.finalY + 14);

    // Footer
    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text("Thank you for your payment!", 105, 285, { align: "center" });

    doc.save(`${student.name}_bill_${months[selectedMonth]}_${selectedYear}.pdf`);
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Calculate Charges</Typography>
      <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
        <FormControl sx={{ minWidth: 120 }}>
          <InputLabel>Student</InputLabel>
          <Select
            value={selectedStudent}
            label="Student"
            onChange={e => setSelectedStudent(e.target.value)}
          >
            {students.map(s => (
              <MenuItem key={s.id} value={s.id}>{s.name} ({s.roll_no})</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 120 }}>
          <InputLabel>Month</InputLabel>
          <Select
            value={selectedMonth}
            label="Month"
            onChange={e => setSelectedMonth(Number(e.target.value))}
          >
            {months.map((m, i) => (
              <MenuItem key={m} value={i}>{m}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 120 }}>
          <InputLabel>Year</InputLabel>
          <Select
            value={selectedYear}
            label="Year"
            onChange={e => setSelectedYear(Number(e.target.value))}
          >
            {[2024, 2025, 2026].map(y => (
              <MenuItem key={y} value={y}>{y}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>
      {selectedStudent && (
        <Paper sx={{ p: 3, mt: 2 }}>
          <Typography>Present Days: {presentDays} / {daysInMonth}</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, my: 2 }}>
            <Typography>Charge per Day:</Typography>
            <TextField
              type="number"
              value={chargePerDay}
              onChange={e => setChargePerDay(Number(e.target.value))}
              size="small"
              sx={{ width: 100 }}
              inputProps={{ min: 0 }}
            />
          </Box>
          <Typography variant="h6" sx={{ mt: 2 }}>Total Charge: {totalCharge}</Typography>
          <Button
            variant="contained"
            sx={{ mt: 2 }}
            onClick={handleDownloadBill}
            disabled={!chargePerDay || presentDays === 0}
          >
            Generate Bill PDF
          </Button>
        </Paper>
      )}
    </Box>
  );
}
