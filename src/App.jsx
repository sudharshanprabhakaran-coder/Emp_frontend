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
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import "./App.css"; // <-- add CSS file below

// const API_BASE = "http://127.0.0.1:8000"; // change if deployed
const API_BASE ="https://emp-backend-kohl.vercel.app"

function App() {
  const [employees, setEmployees] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [form, setForm] = useState({ name: "", department: "", salary: "", joining_date: "" });
  const [editingId, setEditingId] = useState(null);

  const computeMetrics = (employees) => {
    const total_employees = employees.length;
    const by_department = {};
    const avg_salary_by_department = {};
    const salary_sum = {};
    const monthly_joins = {};

    employees.forEach(emp => {
      by_department[emp.department] = (by_department[emp.department] || 0) + 1;
      salary_sum[emp.department] = (salary_sum[emp.department] || 0) + Number(emp.salary);
      const month = emp.joining_date.slice(0, 7);
      monthly_joins[month] = (monthly_joins[month] || 0) + 1;
    });

    for (let dept in salary_sum) {
      avg_salary_by_department[dept] = salary_sum[dept] / by_department[dept];
    }

    return { total_employees, by_department, avg_salary_by_department, monthly_joins };
  };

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

  const addOrUpdateEmployee = async () => {
    try {
      if (editingId) {
        await axios.put(`${API_BASE}/employees/${editingId}`, form);
        setEditingId(null);
      } else {
        await axios.post(`${API_BASE}/employees`, form);
      }
      setForm({ name: "", department: "", salary: "", joining_date: "" });
      fetchEmployees();
    } catch (err) {
      console.error("Error saving employee:", err);
    }
  };

  const deleteEmployee = async (id) => {
    try {
      await axios.delete(`${API_BASE}/employees/${id}`);
      fetchEmployees();
    } catch (err) {
      console.error("Error deleting employee:", err);
    }
  };

  const startEdit = (emp) => {
    setForm({
      name: emp.name,
      department: emp.department,
      salary: emp.salary,
      joining_date: emp.joining_date
    });
    setEditingId(emp.id);
  };

  const cancelEdit = () => {
    setForm({ name: "", department: "", salary: "", joining_date: "" });
    setEditingId(null);
  };

  const barData = Object.entries(metrics.by_department || {}).map(([k, v]) => ({ department: k, count: v }));
  const pieData = Object.entries(metrics.avg_salary_by_department || {}).map(([k, v]) => ({ name: k, value: v }));
  const lineData = Object.entries(metrics.monthly_joins || {}).map(([k, v]) => ({ month: k, count: v }));

  return (
    <div className="app-container">
      <h1 className="app-title">Employee Management System</h1>

      {/* Form */}
      <div className="form-card">
        <h2>{editingId ? "Update Employee" : "Add Employee"}</h2>
        <div className="form-grid">
          <input placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input placeholder="Department" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} />
          <input placeholder="Salary" type="number" value={form.salary} onChange={e => setForm({ ...form, salary: e.target.value })} />
          <input type="date" value={form.joining_date} onChange={e => setForm({ ...form, joining_date: e.target.value })} />
        </div>
        <div className="form-actions">
          <button className="btn primary" onClick={addOrUpdateEmployee}>
            {editingId ? "Save Changes" : "Add Employee"}
          </button>
          {editingId && <button className="btn secondary" onClick={cancelEdit}>Cancel</button>}
        </div>
      </div>

      {/* Employee Table */}
      <div className="table-card">
        <h2>Employee List</h2>
        <table>
          <thead>
            <tr>
              <th>ID</th><th>Name</th><th>Department</th><th>Salary</th><th>Joining Date</th><th>Actions</th>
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
                <td>
                  <button className="btn edit" onClick={() => startEdit(emp)}>Edit</button>
                  <button className="btn delete" onClick={() => deleteEmployee(emp.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Dashboard */}
      <div className="dashboard">
        <h2>Dashboard</h2>
        <h3>Total Employees: {metrics.total_employees || 0}</h3>

        {/* Top charts (side-by-side on desktop) */}
        <div className="charts-grid-two">
          <div className="chart-card">
            <h4>Employees by Department</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <XAxis dataKey="department" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" />//#4F46E5
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h4>Average Salary by Department</h4>
            <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={120}
                    label
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={["#6366F1", "#10B981", "#F59E0B", "#EF4444", "#3B82F6"][index % 5]} 
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Line chart full width below */}
        <div className="chart-card line-chart">
          <h4>Monthly Joins</h4>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={lineData}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#F59E0B" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}

export default App;
