// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import { BarChart, Bar, PieChart, Pie, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from "recharts";

// const API_BASE = "http://127.0.0.1:8000"; // replace with deployed backend URL

// function App() {
//   const [employees, setEmployees] = useState([]);
//   const [metrics, setMetrics] = useState({});
//   const [form, setForm] = useState({ name:"", department:"", salary:"", joining_date:"" });

//   const fetchEmployees = async () => {
//     const res = await axios.get(`${API_BASE}/employees`);
//     setEmployees(res.data);
//   };

//   const fetchMetrics = async () => {
//     const res = await axios.get(`${API_BASE}/employees/metrics`);
//     setMetrics(res.data);
//   };

//   useEffect(() => { fetchEmployees(); fetchMetrics(); }, []);

//   const addEmployee = async () => {
//     await axios.post(`${API_BASE}/employees`, form);
//     setForm({ name:"", department:"", salary:"", joining_date:"" });
//     fetchEmployees(); fetchMetrics();
//   };

//   const deleteEmployee = async (id) => {
//     await axios.delete(`${API_BASE}/employees/${id}`);
//     fetchEmployees(); fetchMetrics();
//   };

//   return (
//     <div style={{ padding:"20px" }}>
//       <h1>Employee Management System</h1>

//       <div>
//         <input placeholder="Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})}/>
//         <input placeholder="Department" value={form.department} onChange={e=>setForm({...form, department:e.target.value})}/>
//         <input placeholder="Salary" value={form.salary} onChange={e=>setForm({...form, salary:e.target.value})}/>
//         <input type="date" value={form.joining_date} onChange={e=>setForm({...form, joining_date:e.target.value})}/>
//         <button onClick={addEmployee}>Add Employee</button>
//       </div>

//       <h2>Employee List</h2>
//       <table border="1" cellPadding="5">
//         <thead><tr><th>ID</th><th>Name</th><th>Department</th><th>Salary</th><th>Joining Date</th><th>Action</th></tr></thead>
//         <tbody>
//           {employees.map(emp => (
//             <tr key={emp.id}>
//               <td>{emp.id}</td>
//               <td>{emp.name}</td>
//               <td>{emp.department}</td>
//               <td>{emp.salary}</td>
//               <td>{emp.joining_date}</td>
//               <td><button onClick={()=>deleteEmployee(emp.id)}>Delete</button></td>
//             </tr>
//           ))}
//         </tbody>
//       </table>

//       <h2>Dashboard</h2>

//       <h3>Total Employees: {metrics.total_employees}</h3>

//       <BarChart width={500} height={300} data={Object.entries(metrics.by_department || {}).map(([k,v])=>({department:k,count:v}))}>
//         <XAxis dataKey="department" />
//         <YAxis />
//         <Tooltip />
//         <Legend />
//         <Bar dataKey="count" fill="#8884d8" />
//       </BarChart>

//       <PieChart width={400} height={300}>
//         <Pie data={Object.entries(metrics.avg_salary_by_department || {}).map(([k,v])=>({name:k,value:v}))} dataKey="value" nameKey="name" fill="#82ca9d" label/>
//       </PieChart>

//       <LineChart width={500} height={300} data={Object.entries(metrics.monthly_joins || {}).map(([k,v])=>({month:k,count:v}))}>
//         <XAxis dataKey="month"/>
//         <YAxis/>
//         <Tooltip/>
//         <Legend/>
//         <Line type="monotone" dataKey="count" stroke="#ff7300"/>
//       </LineChart>

//     </div>
//   );
// }

// export default App;


import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

const API_BASE = "http://127.0.0.1:8000"; // replace with your backend URL

function App() {
  const [employees, setEmployees] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [form, setForm] = useState({ name: "", department: "", salary: "", joining_date: "" });

  // Compute metrics from employee list
  const computeMetrics = (employees) => {
    const total_employees = employees.length;
    const by_department = {};
    const avg_salary_by_department = {};
    const salary_sum = {};
    const monthly_joins = {};

    employees.forEach(emp => {
      // Count per department
      by_department[emp.department] = (by_department[emp.department] || 0) + 1;

      // Salary sum for average
      salary_sum[emp.department] = (salary_sum[emp.department] || 0) + Number(emp.salary);

      // Monthly joins
      const month = emp.joining_date.slice(0, 7); // YYYY-MM
      monthly_joins[month] = (monthly_joins[month] || 0) + 1;
    });

    // Average salary
    for (let dept in salary_sum) {
      avg_salary_by_department[dept] = salary_sum[dept] / by_department[dept];
    }

    return { total_employees, by_department, avg_salary_by_department, monthly_joins };
  };

  // Fetch employees from backend
  const fetchEmployees = async () => {
    try {
      const res = await axios.get(`${API_BASE}/employees`);
      setEmployees(res.data);
      setMetrics(computeMetrics(res.data));
    } catch (err) {
      console.error("Error fetching employees:", err);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Add a new employee
  const addEmployee = async () => {
    try {
      await axios.post(`${API_BASE}/employees`, form);
      setForm({ name: "", department: "", salary: "", joining_date: "" });
      fetchEmployees();
    } catch (err) {
      console.error("Error adding employee:", err);
    }
  };

  // Delete an employee
  const deleteEmployee = async (id) => {
    try {
      await axios.delete(`${API_BASE}/employees/${id}`);
      fetchEmployees();
    } catch (err) {
      console.error("Error deleting employee:", err);
    }
  };

  // Prepare data for charts
  const barData = Object.entries(metrics.by_department || {}).map(([k, v]) => ({ department: k, count: v }));
  const pieData = Object.entries(metrics.avg_salary_by_department || {}).map(([k, v]) => ({ name: k, value: v }));
  const lineData = Object.entries(metrics.monthly_joins || {}).map(([k, v]) => ({ month: k, count: v }));

  return (
    <div style={{ padding: "20px" }}>
      <h1>Employee Management System</h1>

      {/* Form to add employee */}
      <div style={{ marginBottom: "20px" }}>
        <input
          placeholder="Name"
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
        />
        <input
          placeholder="Department"
          value={form.department}
          onChange={e => setForm({ ...form, department: e.target.value })}
        />
        <input
          placeholder="Salary"
          type="number"
          value={form.salary}
          onChange={e => setForm({ ...form, salary: e.target.value })}
        />
        <input
          type="date"
          value={form.joining_date}
          onChange={e => setForm({ ...form, joining_date: e.target.value })}
        />
        <button onClick={addEmployee}>Add Employee</button>
      </div>

      {/* Employee List */}
      <h2>Employee List</h2>
      <table border="1" cellPadding="5" style={{ marginBottom: "20px", width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>ID</th><th>Name</th><th>Department</th><th>Salary</th><th>Joining Date</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {employees.map(emp => (
            <tr key={emp.id}>
              <td>{emp.id}</td>
              <td>{emp.name}</td>
              <td>{emp.department}</td>
              <td>{emp.salary}</td>
              <td>{emp.joining_date}</td>
              <td><button onClick={() => deleteEmployee(emp.id)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Dashboard */}
      <h2>Dashboard</h2>
      <h3>Total Employees: {metrics.total_employees}</h3>

      <h4>Employees by Department</h4>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={barData}>
          <XAxis dataKey="department" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="count" fill="#8884d8" />
        </BarChart>
      </ResponsiveContainer>

      <h4>Average Salary by Department</h4>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie data={pieData} dataKey="value" nameKey="name" fill="#82ca9d" label />
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>

      <h4>Monthly Joins</h4>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={lineData}>
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="count" stroke="#ff7300" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default App;

