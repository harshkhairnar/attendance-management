"use client";
import React, { useState, useEffect } from "react";
import { Box, Button, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography } from "@mui/material";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { supabase } from "../../utils/supabaseClient";

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");
  const [rollNo, setRollNo] = useState("");


  // Load students from Supabase
  useEffect(() => {
    const fetchStudents = async () => {
      const { data, error } = await supabase.from("students").select("id, name, roll_no").order("roll_no", { ascending: true });
      if (!error) setStudents(data || []);
    };
    fetchStudents();
  }, []);

  const handleAddStudent = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    // Find the highest roll number
    let maxRoll = 0;
    students.forEach(s => {
      const num = parseInt(s.roll_no, 10);
      if (!isNaN(num) && num > maxRoll) maxRoll = num;
    });
    const newRollNo = (maxRoll + 1).toString();
    const { data, error } = await supabase.from("students").insert([{ name, roll_no: newRollNo }]).select();
    if (!error && data && data.length > 0) {
      setStudents([...students, data[0]]);
    }
    setName("");
    setRollNo("");
  };

  // Delete student and their attendance
  async function handleDeleteStudent(studentId) {
    // Remove student from Supabase
    const { error } = await supabase.from("students").delete().eq("id", studentId);
    if (!error) {
      setStudents(students.filter(s => s.id !== studentId));
    }
    // (Optional) Remove attendance for this student from Supabase if you implement attendance there
  }

  // PDF download handler for a single student
  const handleDownloadPDF = async (student) => {
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    // Fetch all attendance for this student from Supabase
    const { data: attRows, error } = await supabase
      .from("attendance")
      .select("date, present")
      .eq("student_id", student.id);
    // Map: { year: { month: presentDaysCount } }
    const presentMap = {};
    if (!error && attRows) {
      attRows.forEach(row => {
        if (row.present && row.date) {
          const d = new Date(row.date);
          const year = d.getFullYear();
          const month = d.getMonth();
          if (!presentMap[year]) presentMap[year] = {};
          if (!presentMap[year][month]) presentMap[year][month] = 0;
          presentMap[year][month]++;
        }
      });
    }
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Student Attendance Report", 14, 16);
    doc.setFontSize(12);
    doc.text(`Name: ${student.name}`, 14, 28);
    doc.text(`Roll No: ${student.roll_no}`, 14, 36);
    let tableData = [];
    let tableColumns = ["Year", "Month", "Present Days"];
    for (let year of [2024, 2025, 2026]) {
      for (let m = 0; m < 12; m++) {
        const presentCount = presentMap[year]?.[m] || 0;
        tableData.push([year, months[m], presentCount]);
      }
    }
    autoTable(doc, {
      head: [tableColumns],
      body: tableData,
      startY: 44,
      didParseCell: function (data) {
        // Color the 'Present Days' column: green if >0, else red
        if (data.section === 'body' && data.column.index === 2) {
          const val = Number(data.cell.raw);
          if (val > 0) {
            data.cell.styles.textColor = [0, 128, 0]; // green
          } else {
            data.cell.styles.textColor = [255, 0, 0]; // red
          }
          data.cell.styles.fontStyle = 'bold';
        }
      }
    });
    doc.save(`${student.name}_attendance.pdf`);
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Add Student</Typography>
      <Box component="form" onSubmit={handleAddStudent} sx={{ display: "flex", gap: 2, mb: 3 }}>
        <TextField label="Name" value={name} onChange={e => setName(e.target.value)} required />
        <TextField label="Roll No (auto)" value={(() => {
          let maxRoll = 0;
          students.forEach(s => {
            const num = parseInt(s.roll_no, 10);
            if (!isNaN(num) && num > maxRoll) maxRoll = num;
          });
          return name.trim() ? (maxRoll + 1).toString() : "";
        })()} disabled />
        <Button type="submit" variant="contained">Add</Button>
      </Box>
      <Typography variant="h6" gutterBottom>Student List</Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Roll No</TableCell>
              <TableCell>PDF</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.id}>
                <TableCell>{student.name}</TableCell>
                <TableCell>{student.roll_no}</TableCell>
                <TableCell style={{ display: 'flex', gap: 8 }}>
                  <Button variant="outlined" size="small" onClick={() => handleDownloadPDF(student)}>
                    Download PDF
                  </Button>
                  <Button variant="outlined" color="error" size="small" onClick={() => handleDeleteStudent(student.id)}>
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
